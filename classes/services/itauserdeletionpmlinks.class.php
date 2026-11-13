<?php
/** Narrow cleanup policy for PM employee grants; import and business history is never deleted. */
class ItaUserDeletionPmLinks
{
    private ?array $engines=null;

    public function __construct(private ItaDb $db,private ItaUserObjectInfo $actor) {}

    private function engines(): array
    {
        if ($this->engines===null) {
            $rows=$this->db->fetchAll("SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('dc_pm_user_roles','dc_pm_roles','dc_pm_import_results','dc_pm_import_logs') ORDER BY TABLE_NAME");
            $this->engines=array_column($rows,'ENGINE','TABLE_NAME');
        }
        return $this->engines;
    }

    public function cleanupTables(): array
    {
        return isset($this->engines()['dc_pm_user_roles'])?['dc_pm_user_roles']:[];
    }

    public function snapshot(int $id,bool $locked=false): array
    {
        $engines=$this->engines();$suffix=$locked?' FOR UPDATE':'';$roles=[];$imports=[];
        if (isset($engines['dc_pm_user_roles'])) {
            $this->requireTables(['dc_pm_user_roles','dc_pm_roles']);
            if ($this->db->fetchOne('SELECT 1 linked FROM dc_pm_user_roles WHERE user_id=? AND store_id<>? LIMIT 1','ii',[$id,$this->actor->storeId])) {
                throw new ItaHttpError(409,'Tài khoản còn quyền PM ở đơn vị khác. Cần kiểm tra trước khi xóa.');
            }
            $roles=$this->db->fetchAll('SELECT ur.id,ur.role_id,ur.is_primary,r.code,r.status FROM dc_pm_user_roles ur LEFT JOIN dc_pm_roles r ON r.store_id=ur.store_id AND r.id=ur.role_id WHERE ur.store_id=? AND ur.user_id=? ORDER BY ur.id'.$suffix,'ii',[$this->actor->storeId,$id]);
            foreach ($roles as $role) {
                if (($role['code'] ?? null)!=='EMPLOYEE' || (int)($role['status'] ?? 0)!==1) {
                    throw new ItaHttpError(409,'Tài khoản có vai trò quản trị/đặc biệt PM được bảo vệ. Không thể xóa tại đây.');
                }
            }
        }
        if (isset($engines['dc_pm_import_results'])) {
            $this->requireTables(['dc_pm_import_results','dc_pm_import_logs']);
            $imports=$this->db->fetchAll('SELECT r.id,r.import_id,r.source_row,r.status,b.status batch_status FROM dc_pm_import_results r LEFT JOIN dc_pm_import_logs b ON b.store_id=r.store_id AND b.id=r.import_id WHERE r.store_id=? AND r.user_id=? ORDER BY r.id'.$suffix,'ii',[$this->actor->storeId,$id]);
            foreach ($imports as $row) {
                if (!in_array($row['status'] ?? null,['applied','skipped_duplicate'],true) || ($row['batch_status'] ?? null)!=='completed') {
                    throw new ItaHttpError(409,'Tài khoản còn dòng nhập nhân sự hoặc batch PM chưa hoàn tất. Hãy xử lý batch trước khi xóa.');
                }
            }
        }
        return ['roles'=>$roles,'imports'=>$imports];
    }

    private function requireTables(array $tables): void
    {
        foreach ($tables as $table) {
            if (strtoupper($this->engines()[$table] ?? '')!=='INNODB') {
                throw new ItaHttpError(503,'Cấu trúc/engine dữ liệu PM chưa phù hợp để xóa tài khoản an toàn.');
            }
        }
    }

    /** Only completed immutable import results can remain as history without the native row. */
    public function historyCondition(string $table,string $column): string
    {
        if ($table!=='dc_pm_import_results' || $column!=='user_id') { return ''; }
        $this->requireTables(['dc_pm_import_results','dc_pm_import_logs']);
        return " AND (status NOT IN ('applied','skipped_duplicate') OR status IS NULL OR NOT EXISTS (SELECT 1 FROM dc_pm_import_logs b WHERE b.store_id=`dc_pm_import_results`.store_id AND b.id=`dc_pm_import_results`.import_id AND b.status='completed'))";
    }

    /** Same connection-level lock used by PM import and personnel identity writers. */
    public function acquire(): ?string
    {
        if (!$this->engines()) { return null; }
        if (defined('ITA_LEGACY_UI_ENABLED') && ITA_LEGACY_UI_ENABLED) {
            throw new ItaHttpError(409,'Giao diện PM cũ còn hoạt động. Cần dừng các thao tác PM trước khi xóa tài khoản dùng chung.');
        }
        $database=$this->db->fetchOne('SELECT DATABASE() name')['name'] ?? '';
        if (!is_string($database) || $database==='') { throw new ItaHttpError(503,'Chưa xác định được phạm vi khóa PM.'); }
        $name='pmidentity:'.substr(hash('sha256',$database.':'.$this->actor->storeId),0,50);
        if ((int)($this->db->fetchOne('SELECT GET_LOCK(?,?) acquired','si',[$name,0])['acquired'] ?? 0)!==1) {
            throw new ItaHttpError(409,'Nhân sự PM đang được cập nhật hoặc import. Hãy đợi hoàn tất rồi thử lại.');
        }
        return $name;
    }

    public function release(?string $name): void
    {
        if ($name!==null) { $this->db->fetchOne('SELECT RELEASE_LOCK(?) released','s',[$name]); }
    }
}
