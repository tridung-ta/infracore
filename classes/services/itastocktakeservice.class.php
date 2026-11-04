<?php
require_once __DIR__.'/../dao/itastocktakeobjects.class.php';
/** Snapshot, observation and audit are atomic; master assets are never changed. */
class ItaStocktakeService
{
    public function __construct(private ItaDb $db, private ItaUserObjectInfo $actor) {}

    public function save(string $operation, array $input): array
    {
        $permission=match($operation) {'create'=>'inventory.create','record'=>'inventory.record','close'=>'inventory.close',default=>throw new ItaHttpError(422,'Thao tác không hợp lệ.')};
        $this->actor->requireCapability($permission);$this->actor->requireCapability('inventory.read');$this->actor->requireCapability('asset.read');
        $this->db->beginTransaction();
        try {
            ItaPermissions::recheck($this->db,$this->actor,$permission);
            $result=match($operation) {'create'=>$this->create($input),'record'=>$this->record($input),'close'=>$this->close($input)};
            $this->db->commit();return $result;
        } catch (Throwable $error) { $this->db->rollBack();throw $error; }
    }

    private function create(array $input): array
    {
        $department=ItaInput::positiveInt($input['department_id'] ?? null);$this->actor->requireDepartment($department);
        $title=ItaInput::text($input['title'] ?? '',200);$due=ItaInput::date($input['due_date'] ?? '')->format('Y-m-d');
        if ($title==='') { throw new ItaHttpError(422,'Hãy nhập tên đợt kiểm kê.'); }
        $d=$this->db->fetchOne("SELECT id FROM ita_departments WHERE store_id=? AND id=? AND status='active' FOR UPDATE",'ii',[$this->actor->storeId,$department]);
        if (!$d) { throw new ItaHttpError(422,'Bộ phận không tồn tại hoặc đã ngừng hoạt động.'); }
        $assets=$this->db->fetchAll("SELECT id,asset_code,name,location,status FROM ita_assets WHERE store_id=? AND department_id=? AND is_deleted=0 AND status<>'retired' ORDER BY id LIMIT 5001 FOR UPDATE",'ii',[$this->actor->storeId,$department]);
        if (!$assets || count($assets)>5000) { throw new ItaHttpError(422,'Đợt cần từ 1 đến 5.000 thiết bị chưa thanh lý.'); }
        $this->db->execute('INSERT INTO ita_stocktakes(store_id,department_id,title,due_date,created_by) VALUES(?,?,?,?,?)','iissi',[$this->actor->storeId,$department,$title,$due,$this->actor->id]);
        $id=(int)$this->db->fetchOne('SELECT LAST_INSERT_ID() id')['id'];
        foreach ($assets as $a) {
            $this->db->execute('INSERT INTO ita_stocktake_items(store_id,stocktake_id,asset_id,snapshot_code,snapshot_name,snapshot_location,snapshot_status) VALUES(?,?,?,?,?,?,?)','iiissss',[$this->actor->storeId,$id,$a['id'],$a['asset_code'],$a['name'],$a['location'] ?? '',$a['status']]);
        }
        $this->audit('inventory.create',$id,['department_id'=>$department,'title'=>$title,'asset_count'=>count($assets)]);
        return ['id'=>$id];
    }

    private function writable(array $input): array
    {
        $id=ItaInput::positiveInt($input['id'] ?? null);$dao=new ItaStocktakeObjects($this->db,$this->actor);$batch=$dao->header($id,true);
        if ($batch['state']!=='open') { throw new ItaHttpError(409,'Đợt đã đóng, không thể ghi thêm.'); }
        if ((string)$batch['revision']!==ItaInput::text($input['version'] ?? '',20)) { throw new ItaHttpError(409,'Đợt đã thay đổi. Hãy tải lại trước khi lưu.'); }
        $dao->verifyAssets($id,true);
        return $batch;
    }

    private function record(array $input): array
    {
        $batch=$this->writable($input);$asset=ItaInput::positiveInt($input['asset_id'] ?? null);
        $outcome=ItaInput::text($input['outcome'] ?? '',20);$note=ItaInput::text($input['note'] ?? '',2000);
        if (!in_array($outcome,['found','missing','different'],true) || ($outcome!=='found'&&$note==='')) { throw new ItaHttpError(422,'Chọn kết quả; chưa thấy hoặc sai khác cần ghi chú.'); }
        $before=$this->db->fetchOne('SELECT * FROM ita_stocktake_items WHERE store_id=? AND stocktake_id=? AND asset_id=? FOR UPDATE','iii',[$this->actor->storeId,$batch['id'],$asset]);
        if (!$before) { throw new ItaHttpError(404,'Thiết bị không thuộc snapshot đợt này.'); }
        if ((string)$before['revision']!==ItaInput::text($input['item_version'] ?? '',20)) { throw new ItaHttpError(409,'Kết quả thiết bị đã thay đổi. Hãy tải lại.'); }
        $this->db->execute('UPDATE ita_stocktake_items SET outcome=?,note=?,revision=revision+1,recorded_by=?,recorded_at=UTC_TIMESTAMP() WHERE store_id=? AND stocktake_id=? AND asset_id=?','ssiiii',[$outcome,$note,$this->actor->id,$this->actor->storeId,$batch['id'],$asset]);
        $this->db->execute('UPDATE ita_stocktakes SET revision=revision+1 WHERE store_id=? AND id=?','ii',[$this->actor->storeId,$batch['id']]);
        $this->audit('inventory.record',(int)$batch['id'],['asset_id'=>$asset,'outcome'=>$outcome,'note'=>$note],['asset_id'=>$asset,'outcome'=>$before['outcome'],'note'=>$before['note']]);
        return ['id'=>(int)$batch['id']];
    }

    private function close(array $input): array
    {
        $batch=$this->writable($input);
        $unchecked=(int)$this->db->fetchOne("SELECT COUNT(*) n FROM ita_stocktake_items WHERE store_id=? AND stocktake_id=? AND outcome='unchecked'",'ii',[$this->actor->storeId,$batch['id']])['n'];
        if ($unchecked>0) { throw new ItaHttpError(422,'Còn '.$unchecked.' thiết bị chưa kiểm. Hãy ghi kết quả trước khi đóng.'); }
        $this->db->execute("UPDATE ita_stocktakes SET state='closed',revision=revision+1,closed_by=?,closed_at=UTC_TIMESTAMP() WHERE store_id=? AND id=?",'iii',[$this->actor->id,$this->actor->storeId,$batch['id']]);
        $this->audit('inventory.close',(int)$batch['id'],['state'=>'closed']);return ['id'=>(int)$batch['id']];
    }

    private function audit(string $action, int $id, array $data, ?array $before=null): void
    {
        (new ItaAuditService($this->db,$this->actor))->record($action,'stocktake',$id,['before'=>$before,'after'=>$data]);
    }
}
