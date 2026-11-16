<?php
require_once __DIR__.'/itauserdeletionpmlinks.class.php';
require_once __DIR__.'/itadeletionvisibility.class.php';
/** Permanent account removal. Shared MyISAM accounts cannot be rolled back. */
class ItaUserDeletionService
{
    private const ACCESS = ['ita_user_roles','ita_user_scopes','ita_user_permissions'];

    private ItaUserDeletionPmLinks $pm;

    public function __construct(private ItaDb $db, private ItaUserObjectInfo $actor, private array $config)
    {
        $this->pm=new ItaUserDeletionPmLinks($db,$actor);
    }

    public function preview(int $id): array
    {
        $this->authorize();ItaDeletionVisibility::requireComplete($this->db);
        $snapshot=$this->snapshot($id);
        $this->dependencies($id);
        return ['id'=>$id,'username'=>$snapshot['native']['username'],'version'=>$this->version($snapshot)];
    }

    public function delete(array $input, string $address): void
    {
        $this->authorize();ItaDeletionVisibility::requireComplete($this->db);$lock=$this->pm->acquire();
        try { $this->deleteLocked($input,$address); }
        finally {
            try { $this->pm->release($lock); } catch (Throwable) { /* Connection closure releases advisory locks; preserve confirmed mutation result. */ }
        }
    }

    private function deleteLocked(array $input,string $address): void
    {
        $this->authorize();$id=ItaInput::positiveInt($input['user_id'] ?? null);
        $credential=$this->reauthenticate($input['actor_password'] ?? null,$address);
        $initial=$this->snapshot($id);$this->validateConfirmation($initial,$input);$this->dependencies($id);
        // A durable intent survives rollback if the legacy MyISAM DELETE cannot be undone.
        if ($initial['native_engine']==='MYISAM') {
            $this->db->beginTransaction();
            try {
                (new ItaAuditService($this->db,$this->actor))->record('user.delete_attempt','user',$id,
                    ['before'=>['name'=>$initial['native']['username']],'after'=>['note'=>'Yêu cầu xóa vĩnh viễn; chưa xác nhận kết quả.']]);
                $this->db->commit();
            } catch (Throwable $error) { $this->db->rollBack();throw $error; }
        }
        $attempted=false;$this->db->beginTransaction();
        try {
            // Serialize ITA grant writers and reject stale administrators before any deletion.
            $this->db->fetchAll('SELECT user_id,enabled,auth_revision FROM ita_user_roles WHERE store_id=? ORDER BY user_id FOR UPDATE','i',[$this->actor->storeId]);
            $this->authorize();$snapshot=$this->snapshot($id,true);
            $this->validateConfirmation($snapshot,$input);
            $native=$snapshot['native'];
            $references=$this->dependencies($id);
            if ($credential!==$this->actorCredential()) { throw new ItaHttpError(403,'Mật khẩu quản trị đã thay đổi. Hãy đăng nhập lại.'); }
            // The audit and access rows commit together. Native MyISAM failure is reported as uncertain.
            (new ItaAuditService($this->db,$this->actor))->record('user.delete','user',$id,
                ['before'=>['name'=>$native['username']],'after'=>['note'=>'Xóa vĩnh viễn tài khoản; giữ lịch sử nghiệp vụ.']]);
            foreach ($snapshot['tables'] as $table) {
                $this->db->execute("DELETE FROM `$table` WHERE store_id=? AND user_id=?",'ii',[$this->actor->storeId,$id]);
            }
            foreach ($this->pm->cleanupTables() as $table) {
                $this->db->execute("DELETE FROM `$table` WHERE store_id=? AND user_id=?",'ii',[$this->actor->storeId,$id]);
            }
            $sql="DELETE FROM dc_users WHERE store_id=? AND id=? AND type=1 AND status=? AND BINARY username=BINARY ? AND BINARY COALESCE(password,'')=BINARY ? AND BINARY COALESCE(password_hash,'')=BINARY ?";
            $params=[$this->actor->storeId,$id,(int)$native['status'],$native['username'],$native['password'],$native['password_hash']];$types='iiisss';
            foreach ($references as $reference) {
                [$table,$column,$store,$condition]=$reference;
                $sql.=" AND NOT EXISTS (SELECT 1 FROM `$table` WHERE `$column`=?".($store?' AND store_id=?':'').$condition.')';
                $types.='i'.($store?'i':'');$params[]=$id;if ($store) { $params[]=$this->actor->storeId; }
            }
            ItaDeletionVisibility::requireComplete($this->db);
            $attempted=true;
            if ($this->db->execute($sql,$types,$params)!==1) {
                $attempted=false;throw new ItaHttpError(409,'Tài khoản hoặc liên kết đã thay đổi. Chưa xóa; hãy tải lại danh sách.');
            }
            $this->db->commit();
        } catch (Throwable $error) {
            try { $this->db->rollBack(); } catch (Throwable) { /* Preserve the uncertain result. */ }
            if ($attempted) { throw new ItaHttpError(503,'Kết quả xóa tài khoản #'.$id.' chưa rõ. Không thử lại; hãy kiểm tra DB và nhật ký với quản trị.'); }
            throw $error;
        }
    }

    private function authorize(): void
    {
        if ($this->actor->role!=='admin_it') { throw new ItaHttpError(403,'Chỉ Admin IT được xóa vĩnh viễn tài khoản.'); }
        $this->actor->requireCapability('access.manage');$this->actor->requireCapability('scope.store');
        $current=(new ItaUserObjects($this->db))->current($this->actor->storeId,$this->actor->id);
        if (!$current || $current->role!=='admin_it' || $current->revision!==$this->actor->revision
            || !$current->can('access.manage') || !$current->can('scope.store') || $current->permissions!==$this->actor->permissions) {
            throw new ItaHttpError(403,'Quyền Admin IT đã thay đổi. Hãy đăng nhập lại.');
        }
    }

    private function snapshot(int $id,bool $locked=false): array
    {
        if ($id===$this->actor->id) { throw new ItaHttpError(409,'Không thể xóa tài khoản đang đăng nhập; luôn phải giữ một Admin IT hoạt động.'); }
        $native=$this->db->fetchOne('SELECT id,username,status,type,password,password_hash FROM dc_users WHERE store_id=? AND id=?','ii',[$this->actor->storeId,$id]);
        if (!$native) { throw new ItaHttpError(404,'Tài khoản không tồn tại hoặc đã bị xóa.'); }
        if ((int)$native['type']!==1) { throw new ItaHttpError(403,'Tài khoản quản trị nền được bảo vệ, không thể xóa tại đây.'); }
        foreach (['username','password','password_hash'] as $field) { $native[$field]=(string)($native[$field] ?? ''); }
        $metadata=$this->db->fetchAll("SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('dc_users','ita_user_roles','ita_user_scopes','ita_user_permissions','ita_audit_logs') ORDER BY TABLE_NAME");
        $engines=array_column($metadata,'ENGINE','TABLE_NAME');
        if (!in_array(strtoupper($engines['dc_users'] ?? ''),['INNODB','MYISAM'],true)) { throw new ItaHttpError(503,'Chưa hỗ trợ engine bảng tài khoản hiện tại.'); }
        if (strtoupper($engines['ita_audit_logs'] ?? '')!=='INNODB') { throw new ItaHttpError(503,'Cần nhật ký InnoDB để bảo vệ thao tác xóa tài khoản.'); }
        $tables=[];$access=[];
        foreach (self::ACCESS as $table) {
            if (!isset($engines[$table]) && $table==='ita_user_permissions' && !$this->actor->capabilitiesEnabled) { continue; }
            if (strtoupper($engines[$table] ?? '')!=='INNODB') { throw new ItaHttpError(503,'Cần kiểm tra cấu trúc bảng quyền trước khi xóa tài khoản.'); }
            $order=['ita_user_roles'=>'user_id','ita_user_scopes'=>'department_id','ita_user_permissions'=>'permission_key'][$table];
            $tables[]=$table;$access[$table]=$this->db->fetchAll("SELECT * FROM `$table` WHERE store_id=? AND user_id=? ORDER BY `$order`",'ii',[$this->actor->storeId,$id]);
        }
        return ['native'=>$native,'native_engine'=>strtoupper($engines['dc_users']),'tables'=>$tables,'access'=>$access,'pm'=>$this->pm->snapshot($id,$locked)];
    }

    /** Block unknown account references, including actual foreign keys; never cascade business data. */
    private function dependencies(int $id): array
    {
        $columns=$this->db->fetchAll("SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION");
        $stores=[];$references=[];$owned=[...self::ACCESS,...$this->pm->cleanupTables()];
        foreach ($columns as $column) { if ($column['COLUMN_NAME']==='store_id') { $stores[$column['TABLE_NAME']]=true; } }
        foreach ($columns as $column) {
            $name=$column['COLUMN_NAME'];$table=$column['TABLE_NAME'];
            if ($table==='dc_users' || $table==='ita_audit_logs' || in_array($table,$owned,true)) { continue; }
            if (preg_match('/(?:_by$|(?:^|_)(?:user_id|userid|assigned_to|technician_id)$)/iD',$name)
                || in_array($table.'.'.$name,['dc_estores.owner_id','dc_pm_projects.manager_id','dc_pm_tasks.assignee_id'],true)) {
                $references[$table.'.'.$name]=[$table,$name,isset($stores[$table]),$this->pm->historyCondition($table,$name)];
            }
        }
        $foreign=$this->db->fetchAll("SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME='dc_users' AND REFERENCED_COLUMN_NAME='id'");
        foreach ($foreign as $column) {
            $table=$column['TABLE_NAME'];$name=$column['COLUMN_NAME'];
            if (in_array($table,$owned,true)) {
                if ($this->db->fetchOne("SELECT 1 linked FROM `$table` WHERE user_id=? AND store_id<>? LIMIT 1",'ii',[$id,$this->actor->storeId])) {
                    throw new ItaHttpError(409,'Tài khoản còn quyền liên kết ngoài đơn vị. Cần kiểm tra trước khi xóa.');
                }
            } else {
                // A real FK can cascade across stores; never scope it away or relax it as history.
                $references[$table.'.'.$name]=[$table,$name,false,''];
            }
        }
        foreach ($references as [$table,$name,$store,$condition]) {
            if (!preg_match('/^[A-Za-z0-9_]+$/D',$table) || !preg_match('/^[A-Za-z0-9_]+$/D',$name) || $table==='dc_users') {
                throw new ItaHttpError(503,'Liên kết tài khoản cần được quản trị kiểm tra riêng.');
            }
            $row=$this->db->fetchOne("SELECT 1 linked FROM `$table` WHERE `$name`=?".($store?' AND store_id=?':'').$condition.' LIMIT 1',$store?'ii':'i',$store?[$id,$this->actor->storeId]:[$id]);
            if ($row) { throw new ItaHttpError(409,'Tài khoản còn liên kết dữ liệu tại '.$table.'. Hãy xử lý liên kết trước; lịch sử không bị xóa theo.'); }
        }
        return array_values($references);
    }

    private function version(array $snapshot): string
    {
        $key=$this->config['auth_key'] ?? '';
        if (!is_string($key) || strlen($key)<32) { throw new ItaHttpError(503,'Cấu hình bảo vệ xác nhận chưa sẵn sàng.'); }
        return hash_hmac('sha256',json_encode($snapshot,JSON_THROW_ON_ERROR),$key);
    }

    private function validateConfirmation(array $snapshot,array $input): void
    {
        if (!hash_equals($this->version($snapshot),ItaInput::text($input['version'] ?? '',64))) {
            throw new ItaHttpError(409,'Tài khoản đã thay đổi. Hãy mở lại xác nhận xóa.');
        }
        if (!is_string($input['username'] ?? null) || !hash_equals($snapshot['native']['username'],$input['username'])) {
            throw new ItaHttpError(422,'Nhập chính xác tên đăng nhập của tài khoản cần xóa.');
        }
    }

    private function reauthenticate(mixed $password, string $address): array
    {
        if (!is_string($password) || $password==='' || strlen($password)>1024 || str_contains($password,"\0")) { throw new ItaHttpError(422,'Nhập mật khẩu Admin IT để xác nhận.'); }
        $limiter=new ItaLoginLimiter($this->db,$this->actor->storeId,$this->config['auth_key']);
        $identity='account-delete:'.$this->actor->id;$limiter->reserve($identity,'account-delete:'.$address);
        $credential=$this->actorCredential();
        if (!ItaLicenseReveal::verify($credential,$password)) { throw new ItaHttpError(401,'Mật khẩu quản trị xác nhận không đúng.'); }
        $limiter->clearIdentity($identity);return $credential;
    }

    private function actorCredential(): array
    {
        $row=$this->db->fetchOne('SELECT password,password_hash FROM dc_users WHERE store_id=? AND id=? AND status=1','ii',[$this->actor->storeId,$this->actor->id]);
        if (!$row) { throw new ItaHttpError(403,'Admin IT không còn hoạt động.'); }
        return $row;
    }
}
