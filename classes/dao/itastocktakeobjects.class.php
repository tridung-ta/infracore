<?php
/** Scoped inventory snapshots. No public or cross-store lookup. */
class ItaStocktakeObjects
{
    public function __construct(private ItaDb $db, private ItaUserObjectInfo $actor) {}

    public function listing(int $page): array
    {
        $this->actor->requireCapability('inventory.read');
        $params=[$this->actor->storeId];$where='s.store_id=?';
        if (!$this->actor->hasGlobalScope()) {
            if (!$this->actor->departmentIds) { return ['rows'=>[],'page'=>1,'total'=>0,'per_page'=>20]; }
            $where.=' AND s.department_id IN ('.implode(',',array_fill(0,count($this->actor->departmentIds),'?')).')';
            $params=[...$params,...$this->actor->departmentIds];
        }
        $types=str_repeat('i',count($params));
        $total=(int)$this->db->fetchOne('SELECT COUNT(*) n FROM ita_stocktakes s WHERE '.$where,$types,$params)['n'];
        $page=max(1,min($page,max(1,(int)ceil($total/20))));
        $rows=$this->db->fetchAll('SELECT s.*,d.name department_name FROM ita_stocktakes s JOIN ita_departments d ON d.store_id=s.store_id AND d.id=s.department_id WHERE '.$where.' ORDER BY s.id DESC LIMIT 20 OFFSET ?',$types.'i',[...$params,($page-1)*20]);
        return ['rows'=>$rows,'page'=>$page,'total'=>$total,'per_page'=>20];
    }

    public function header(int $id, bool $lock=false): array
    {
        $this->actor->requireCapability('inventory.read');
        $row=$this->db->fetchOne('SELECT * FROM ita_stocktakes WHERE store_id=? AND id=?'.($lock?' FOR UPDATE':''),'ii',[$this->actor->storeId,$id]);
        if (!$row) { throw new ItaHttpError(404,'Không tìm thấy đợt kiểm kê.'); }
        $this->actor->requireDepartment((int)$row['department_id']);
        return $row;
    }

    public function verifyAssets(int $id, bool $lock=false): void
    {
        $rows=$this->db->fetchAll('SELECT a.id,a.department_id FROM ita_stocktake_items i JOIN ita_assets a ON a.store_id=i.store_id AND a.id=i.asset_id WHERE i.store_id=? AND i.stocktake_id=? ORDER BY a.id'.($lock?' FOR UPDATE':''),'ii',[$this->actor->storeId,$id]);
        foreach ($rows as $row) { $this->actor->requireDepartment($row['department_id']===null?null:(int)$row['department_id']); }
    }

    public function detail(int $id, int $page, string $query=''): array
    {
        $batch=$this->header($id);$this->verifyAssets($id);
        $params=[$this->actor->storeId,$id];$where='store_id=? AND stocktake_id=?';
        $summary=$this->db->fetchAll('SELECT outcome,COUNT(*) n FROM ita_stocktake_items WHERE '.$where.' GROUP BY outcome','ii',$params);
        $counts=array_fill_keys(['unchecked','found','missing','different'],0);
        foreach ($summary as $row) { $counts[$row['outcome']]=(int)$row['n']; }
        $types='ii';
        if ($query!=='') { $where.=' AND (snapshot_code=? OR asset_id=?)';$types.='si';$assetId=preg_match('/^[1-9][0-9]{0,8}$/D',$query)?(int)$query:0;$params=[...$params,$query,$assetId]; }
        $total=(int)$this->db->fetchOne('SELECT COUNT(*) n FROM ita_stocktake_items WHERE '.$where,$types,$params)['n'];
        $page=max(1,min($page,max(1,(int)ceil($total/50))));
        $items=$this->db->fetchAll('SELECT * FROM ita_stocktake_items WHERE '.$where.' ORDER BY id LIMIT 50 OFFSET ?',$types.'i',[...$params,($page-1)*50]);
        return ['batch'=>$batch,'counts'=>$counts,'rows'=>$items,'total'=>$total,'page'=>$page,'per_page'=>50];
    }
}
