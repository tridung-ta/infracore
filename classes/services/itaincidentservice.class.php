<?php
require_once __DIR__.'/itaincidentrules.class.php';

/** Public intake never calls the ticket writer. Authorized triage owns its transaction. */
class ItaIncidentService
{
    public function __construct(private ItaDb $db, private int $storeId) {}

    /** Stable, bounded rate-limit rows. Denials commit counters, never intake data. */
    public function throttle(string $fingerprint): void
    {
        $this->db->beginTransaction();
        try {
            $now=(int)$this->db->fetchOne('SELECT UNIX_TIMESTAMP() n')['n'];
            // Fixed IP slots bound limiter storage even when requests invent tokens/IPs.
            $limits=[['ip-slot:'.substr($fingerprint,0,3),600,30],['all',3600,600]];
            $blocked=false;
            foreach ($limits as [$key,$seconds,$max]) {
                $bucket=intdiv($now,$seconds)*$seconds;
                $this->db->execute('INSERT INTO ita_incident_limits (store_id,limit_key,bucket_start,hits) VALUES (?,?,?,1) ON DUPLICATE KEY UPDATE hits=IF(bucket_start=VALUES(bucket_start),LEAST(hits+1,1000000),1),bucket_start=VALUES(bucket_start)',
                    'isi',[$this->storeId,hash('sha256',$key),$bucket]);
                $row=$this->db->fetchOne('SELECT hits FROM ita_incident_limits WHERE store_id=? AND limit_key=? FOR UPDATE','is',[$this->storeId,hash('sha256',$key)]);
                $blocked=$blocked || (int)$row['hits']>$max;
            }
            $this->db->commit();
        } catch (Throwable $error) { $this->db->rollBack(); throw $error; }
        if ($blocked) { throw new ItaHttpError(429,'Có quá nhiều yêu cầu. Vui lòng thử lại sau.'); }
    }

    private function label(string $hash, bool $lock=false): array
    {
        $row=$this->db->fetchOne("SELECT t.id,t.asset_id,t.public_code,t.public_name FROM ita_asset_report_tokens t JOIN ita_assets a ON a.store_id=t.store_id AND a.id=t.asset_id WHERE t.store_id=? AND t.token_hash=? AND t.active=1 AND a.is_deleted=0 AND a.status<>'retired' AND a.department_id<=>t.issued_department_id".($lock?' FOR UPDATE':''),'is',[$this->storeId,$hash]);
        if (!$row) { throw new ItaHttpError(404,'Tem báo sự cố không hợp lệ hoặc đã thu hồi.'); }
        return $row;
    }

    public function publicLabel(string $hash): array
    {
        $row=$this->label($hash);
        return ['code'=>$row['public_code'],'name'=>$row['public_name']];
    }

    public function submit(string $hash, string $fingerprint, array $input): array
    {
        $data=ItaIncidentRules::report($input);
        $this->db->beginTransaction();
        try {
            $label=$this->label($hash,true);
            $requestHash=hash('sha256',$data['request_key']);
            $payloadHash=hash('sha256',json_encode([$data['issue'],$data['reporter_name'],$data['contact']],JSON_THROW_ON_ERROR));
            $old=$this->db->fetchOne('SELECT receipt,payload_hash FROM ita_incident_reports WHERE store_id=? AND token_id=? AND request_hash=? FOR UPDATE','iis',[$this->storeId,$label['id'],$requestHash]);
            if ($old) {
                if (!hash_equals($old['payload_hash'],$payloadHash)) { throw new ItaHttpError(409,'Yêu cầu đã gửi với nội dung khác. Vui lòng tải lại trang.'); }
                $this->db->commit();return ['receipt'=>$old['receipt']];
            }
            $now=(int)$this->db->fetchOne('SELECT UNIX_TIMESTAMP() n')['n'];
            // Lock token above serializes submissions per label; all-store quota uses a row lock.
            $this->submissionQuota('submit:all',intdiv($now,3600)*3600,100);
            $this->submissionQuota('submit:ip:'.$fingerprint,intdiv($now,600)*600,5);
            $this->submissionQuota('submit:token:'.$hash,intdiv($now,600)*600,5);
            $receipt='SC-'.strtoupper(bin2hex(random_bytes(8)));
            $this->db->execute('INSERT INTO ita_incident_reports (store_id,token_id,asset_id,receipt,request_hash,payload_hash,issue,reporter_name,contact) VALUES (?,?,?,?,?,?,?,?,?)',
                'iiissssss',[$this->storeId,$label['id'],$label['asset_id'],$receipt,$requestHash,$payloadHash,$data['issue'],$data['reporter_name'],$data['contact']]);
            $this->db->commit();return ['receipt'=>$receipt];
        } catch (Throwable $error) { $this->db->rollBack(); throw $error; }
    }

    private function submissionQuota(string $key,int $bucket,int $max): void
    {
        $key=hash('sha256',$key);
        $this->db->execute('INSERT INTO ita_incident_limits (store_id,limit_key,bucket_start,hits) VALUES (?,?,?,1) ON DUPLICATE KEY UPDATE hits=IF(bucket_start=VALUES(bucket_start),LEAST(hits+1,1000000),1),bucket_start=VALUES(bucket_start)','isi',[$this->storeId,$key,$bucket]);
        $row=$this->db->fetchOne('SELECT hits FROM ita_incident_limits WHERE store_id=? AND limit_key=? FOR UPDATE','is',[$this->storeId,$key]);
        if ((int)$row['hits']>$max) { throw new ItaHttpError(429,'Đã đạt giới hạn tiếp nhận. Vui lòng thử lại sau.'); }
    }

    public function issueLabel(ItaUserObjectInfo $actor,array $input): array
    {
        $actor->requireCapability('incident.label');$id=ItaInput::positiveInt($input['asset_id'] ?? null);
        $this->db->beginTransaction();
        try {
            ItaPermissions::recheck($this->db,$actor,'incident.label');
            $asset=(new ItaTicketObjects($this->db,$actor))->asset($id,true);
            if ($asset['status']==='retired') { throw new ItaHttpError(409,'Không cấp tem cho thiết bị đã thanh lý.'); }
            $this->db->execute('UPDATE ita_asset_report_tokens SET active=0 WHERE store_id=? AND asset_id=? AND active=1','ii',[$actor->storeId,$id]);
            $token=null;
            if (($input['operation'] ?? '')==='issue') {
                $token=bin2hex(random_bytes(16));
                $this->db->execute('INSERT INTO ita_asset_report_tokens (store_id,asset_id,token_hash,public_code,public_name,issued_by,issued_department_id) VALUES (?,?,?,?,?,?,?)','iisssii',[$actor->storeId,$id,hash('sha256',$token),$asset['asset_code'],$asset['name'],$actor->id,$asset['department_id']]);
            } elseif (($input['operation'] ?? '')!=='revoke') { throw new ItaHttpError(422,'Thao tác tem không hợp lệ.'); }
            (new ItaAuditService($this->db,$actor))->record('incident.label','asset',$id,['after'=>['state'=>$token?'issued':'revoked']]);
            $this->db->commit();return ['path'=>$token?ItaIncidentRules::path($token):null,'code'=>$asset['asset_code'],'name'=>$asset['name']];
        } catch (Throwable $error) { $this->db->rollBack(); throw $error; }
    }

    public function listing(ItaUserObjectInfo $actor,int $page): array
    {
        $actor->requireCapability('incident.read');
        $where='r.store_id=? AND a.is_deleted=0';$params=[$actor->storeId];
        if (!$actor->hasGlobalScope()) {
            $ids=$actor->departmentIds;
            $where.=$ids?' AND a.department_id IN ('.implode(',',array_fill(0,count($ids),'?')).')':' AND 1=0';
            $params=[...$params,...$ids];
        }
        $types=str_repeat('i',count($params));
        $from=' FROM ita_incident_reports r JOIN ita_assets a ON a.store_id=r.store_id AND a.id=r.asset_id WHERE '.$where;
        $total=(int)$this->db->fetchOne('SELECT COUNT(*) n'.$from,$types,$params)['n'];
        $page=max(1,min($page,max(1,(int)ceil($total/20))));
        $rows=$this->db->fetchAll('SELECT r.id,r.receipt,r.asset_id,a.asset_code,r.issue,r.reporter_name,r.contact,r.state,r.revision,r.ticket_id,r.created_at,r.decision_note'.$from.' ORDER BY r.id DESC LIMIT 20 OFFSET ?',$types.'i',[...$params,($page-1)*20]);
        return ['rows'=>$rows,'page'=>$page,'total'=>$total,'per_page'=>20];
    }

    public function triage(ItaUserObjectInfo $actor,array $input): array
    {
        $actor->requireCapability('incident.triage');$id=ItaInput::positiveInt($input['id'] ?? null);
        $operation=$input['operation'] ?? '';
        if (!in_array($operation,['accept','reject'],true)) { throw new ItaHttpError(422,'Thao tác tiếp nhận không hợp lệ.'); }
        $note=ItaInput::text($input['note'] ?? '',1000);
        if ($note==='') { throw new ItaHttpError(422,'Vui lòng ghi lý do xử lý.'); }
        $this->db->beginTransaction();
        try {
            ItaPermissions::recheck($this->db,$actor,'incident.triage');
            $row=$this->db->fetchOne('SELECT * FROM ita_incident_reports WHERE store_id=? AND id=? FOR UPDATE','ii',[$actor->storeId,$id]);
            if (!$row) { throw new ItaHttpError(404,'Không tìm thấy báo lỗi.'); }
            (new ItaTicketObjects($this->db,$actor))->asset((int)$row['asset_id'],true);
            if ($row['state']!=='new' || (string)$row['revision']!==($input['version'] ?? null)) { throw new ItaHttpError(409,'Báo lỗi đã thay đổi. Hãy tải lại.'); }
            $ticket=null;
            if ($operation==='accept') {
                $actor->requireCapability('ticket.create');
                $ticket=(new ItaTicketService($this->db,$actor))->createForIncident(['asset_id'=>(string)$row['asset_id'],'type'=>'repair','severity'=>$input['severity'] ?? 'medium','note'=>$row['issue']]);
            }
            $state=$operation==='accept'?'accepted':'rejected';
            $this->db->execute('UPDATE ita_incident_reports SET state=?,ticket_id=?,decision_note=?,decided_by=?,revision=revision+1,decided_at=UTC_TIMESTAMP() WHERE store_id=? AND id=?','sisiii',[$state,$ticket,$note,$actor->id,$actor->storeId,$id]);
            (new ItaAuditService($this->db,$actor))->record('incident.triage','incident',$id,['before'=>['state'=>'new'],'after'=>['state'=>$state,'note'=>$note]]);
            $this->db->commit();return ['ticket_id'=>$ticket];
        } catch (Throwable $error) { $this->db->rollBack(); throw $error; }
    }
}
