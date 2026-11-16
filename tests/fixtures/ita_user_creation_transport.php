<?php
/** Synthetic transport shared by account creation tests; never connects to DB. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
class ItaDb
{
    public array $native=[],$writes=[],$permissions=[],$audits=[];
    public bool $auditFail=false,$commitFail=false,$activationFail=false,$duplicate=false,$extraRequired=false,$stale=false,$badScope=false,$revokeAfterAudit=false;
    public bool $began=false,$committed=false,$rolled=false;
    public ?string $assignedRole=null;
    public string $currentRole='admin_it';
    private function binds(string $sql,string $types,array $params): void { if (substr_count($sql,'?')!==count($params)||strlen($types)!==count($params))throw new RuntimeException('Invalid bind contract: '.$sql); }
    public function fetchAll(string $sql,string $types='',array $params=[]): array
    {
        $this->binds($sql,$types,$params);
        if ($sql==='SHOW COLUMNS FROM dc_users') {
            $cols=[];foreach (['id','store_id','username','fullname','email','password','password_hash','type','status'] as $key) {
                $cols[]=['Field'=>$key,'Type'=>in_array($key,['id','store_id','status'],true)?'int(11)':($key==='password'?'varchar(32)':'varchar(255)'),
                    'Null'=>'NO','Default'=>null,'Extra'=>$key==='id'?'auto_increment':''];
            }
            if ($this->extraRequired)$cols[]=['Field'=>'unreviewed_required','Type'=>'varchar(20)','Null'=>'NO','Default'=>null,'Extra'=>''];
            return $cols;
        }
        if (str_starts_with($sql,'SELECT user_id,enabled,auth_revision'))return [['user_id'=>111,'enabled'=>1,'auth_revision'=>2]];
        if (str_starts_with($sql,'SELECT s.department_id'))return [];
        if (str_starts_with($sql,'SELECT permission_key')) { if (!ItaPermissions::enabled())throw new RuntimeException('Role mode must work without capability table');$keys=ItaPermissions::KEYS;sort($keys);return array_map(fn($k)=>['permission_key'=>$k],$keys); }
        if (str_starts_with($sql,'SELECT id FROM dc_users'))return $this->duplicate?[['id'=>8]]:[];
        if (str_starts_with($sql,'SELECT id FROM ita_departments'))return $this->badScope?[]:[['id'=>10]];
        throw new RuntimeException('Unexpected read: '.$sql);
    }
    public function fetchOne(string $sql,string $types='',array $params=[]): ?array
    {
        $this->binds($sql,$types,$params);
        if (str_starts_with($sql,'SELECT u.id,u.username,u.fullname,r.role'))return ($this->revokeAfterAudit&&$this->audits)?null:['id'=>111,'username'=>'MOCK-admin','fullname'=>'MOCK Admin','role'=>$this->currentRole,'auth_revision'=>$this->stale?3:2];
        if ($sql==='SELECT LAST_INSERT_ID() id')return ['id'=>800];
        if (str_starts_with($sql,'SELECT id,status FROM dc_users'))return isset($this->native[800])?['id'=>800,'status'=>$this->native[800]['status']]:null;
        throw new RuntimeException('Unexpected readOne: '.$sql);
    }
    public function execute(string $sql,string $types='',array $params=[]): int
    {
        $this->binds($sql,$types,$params);$this->writes[]=$sql;
        if (str_starts_with($sql,'INSERT INTO dc_users')) { preg_match('/\(([^)]+)\)/',$sql,$m);$keys=explode('`,`',trim($m[1],'`'));$this->native[800]=array_combine($keys,$params);return 1; }
        if (str_starts_with($sql,'INSERT INTO ita_user_permissions')) { if (!ItaPermissions::enabled())throw new RuntimeException('Unexpected detailed grant write');$this->permissions[]=$params[2];return 1; }
        if (str_starts_with($sql,'INSERT INTO ita_user_roles')) { $this->assignedRole=str_contains($sql,"'support_technician'")?'support_technician':$params[2];return 1; }
        if (str_starts_with($sql,'INSERT INTO ita_user_scopes'))return 1;
        if (str_starts_with($sql,'INSERT INTO ita_audit_logs')) { if($this->auditFail)throw new RuntimeException('Synthetic audit fault');$this->audits[]=$params;return 1; }
        if (str_starts_with($sql,'UPDATE dc_users SET status=1')) { if(!$this->activationFail)$this->native[800]['status']=1;return 1; }
        if (str_starts_with($sql,'UPDATE dc_users SET status=0')) { $this->native[800]['status']=0;return 1; }
        throw new RuntimeException('Unexpected write: '.$sql);
    }
    public function beginTransaction(): void { $this->began=true; }
    public function commit(): void { if($this->commitFail)throw new RuntimeException('Synthetic commit fault');$this->committed=true; }
    public function rollBack(): void { $this->rolled=true;$this->permissions=[];$this->audits=[]; }
}
