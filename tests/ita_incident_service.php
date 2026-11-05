<?php
/** Scripted actual service, fake prepared DB. Never creates a mysqli connection. */
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
define('ROOT_PATH',dirname(__DIR__).'/');define('ITA_CAPABILITIES_ENABLED',true);
require ROOT_PATH.'includes/ita_bootstrap.inc.php';require ROOT_PATH.'classes/services/itaincidentservice.class.php';
class IncidentFakeDb extends ItaDb
{
 public array $rows=[],$limits=[],$backup=[],$audits=[];
 public bool $revoked=false,$pending=false,$failAudit=false,$changed=false;
 public int $department=10,$statusRetired=0,$assetStatusWrites=0,$commits=0,$rollbacks=0;
 public array $permissions=['asset.read','incident.read','incident.triage','incident.label','ticket.read','ticket.create'];
 public array $identity=['id'=>11,'username'=>'QA','fullname'=>'QA','role'=>'admin_it','auth_revision'=>1];
 public function __construct(){}
 public function beginTransaction():void{$this->backup=[$this->rows,$this->limits,$this->audits,$this->assetStatusWrites];}
 public function commit():void{$this->commits++;}
 public function rollBack():void{[$this->rows,$this->limits,$this->audits,$this->assetStatusWrites]=$this->backup;$this->rollbacks++;}
 private function parameters(string $s,string $t,array $p):void{if(strlen($t)!==count($p)||substr_count($s,'?')!==count($p))throw new RuntimeException('Parameter mismatch: '.$s);}
 public function fetchOne(string $s,string $t='',array $p=[]):?array{
  $this->parameters($s,$t,$p);
  if(str_contains($s,'UNIX_TIMESTAMP'))return ['n'=>1800000000];
  if(str_contains($s,'SELECT hits'))return ['hits'=>$this->limits[$p[1]]['hits']??0];
  if(str_contains($s,'SELECT enabled,auth_revision'))return ['enabled'=>1,'auth_revision'=>$this->changed?2:1];
  if(str_contains($s,'SELECT u.id,u.username'))return $this->identity;
  if(str_contains($s,'FROM ita_asset_report_tokens'))return $this->revoked||$this->statusRetired?null:['id'=>1,'asset_id'=>7,'public_code'=>'QA7','public_name'=>'QA <script>'];
  if(str_contains($s,'FROM ita_assets'))return ['id'=>7,'asset_code'=>'QA7','name'=>'QA','department_id'=>$this->department,'status'=>$this->statusRetired?'retired':'in_use'];
  if(str_contains($s,'SELECT receipt,payload_hash')){foreach($this->rows as $r)if($r['request_hash']===$p[2])return $r;return null;}
  if(str_contains($s,'SELECT * FROM ita_incident_reports'))return $p[0]===1?($this->rows[$p[1]]??null):null;
  if(str_contains($s,'FROM ita_tickets'))return $this->pending?['id'=>99]:null;
  if(str_contains($s,'LAST_INSERT_ID'))return ['id'=>88];
  if(str_contains($s,'SELECT COUNT(*)'))return ['n'=>count($this->rows)];
  throw new RuntimeException('Unexpected read: '.$s);
 }
 public function fetchAll(string $s,string $t='',array $p=[]):array{
  $this->parameters($s,$t,$p);
  if(str_contains($s,'SELECT department_id')||str_contains($s,'SELECT s.department_id'))return [['department_id'=>10]];
  if(str_contains($s,'SELECT permission_key'))return array_map(fn($k)=>['permission_key'=>$k],$this->permissions);
  if(str_contains($s,'FROM ita_incident_reports'))return array_values($this->rows);
  throw new RuntimeException('Unexpected rows: '.$s);
 }
 public function execute(string $s,string $t='',array $p=[]):int{
  $this->parameters($s,$t,$p);
  if(str_starts_with($s,'INSERT INTO ita_incident_limits')){$old=$this->limits[$p[1]]??null;$this->limits[$p[1]]=['bucket'=>$p[2],'hits'=>$old&&$old['bucket']===$p[2]?$old['hits']+1:1];}
  elseif(str_starts_with($s,'INSERT INTO ita_incident_reports')){$this->rows[1]=['id'=>1,'store_id'=>$p[0],'token_id'=>$p[1],'asset_id'=>$p[2],'receipt'=>$p[3],'request_hash'=>$p[4],'payload_hash'=>$p[5],'issue'=>$p[6],'state'=>'new','revision'=>1];}
  elseif(str_starts_with($s,'UPDATE ita_incident_reports')){$this->rows[$p[5]]['state']=$p[0];$this->rows[$p[5]]['ticket_id']=$p[1];$this->rows[$p[5]]['revision']++;}
  elseif(str_starts_with($s,'INSERT INTO ita_audit_logs')){if($this->failAudit)throw new RuntimeException('Audit unavailable');$this->audits[]=$p;}
  elseif(str_starts_with($s,'UPDATE ita_assets')){$this->assetStatusWrites++;}
  elseif(str_starts_with($s,'INSERT INTO ita_tickets')||str_starts_with($s,'INSERT INTO ita_ticket_events')){}
  else throw new RuntimeException('Unexpected write: '.$s);
  return 1;
 }
}
$checks=0;function yes(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
function no(callable $call,int $status):void{try{$call();}catch(ItaHttpError $e){yes($e->status===$status,'Expected '.$status);return;}throw new RuntimeException('Expected error');}
$db=new IncidentFakeDb();$actor=new ItaUserObjectInfo($db->identity+['store_id'=>1,'permissions'=>$db->permissions],[10]);$service=new ItaIncidentService($db,1);
$hash=hash('sha256',str_repeat('a',32));$input=['issue'=>'Không khởi động','request_key'=>str_repeat('b',32)];
yes($service->publicLabel($hash)===['code'=>'QA7','name'=>'QA <script>'],'Only public fields');
$db->revoked=true;no(fn()=>$service->publicLabel($hash),404);$db->revoked=false;
$first=$service->submit($hash,'ip',$input);yes(count($db->rows)===1,'One report');yes($db->assetStatusWrites===0,'Intake does not mutate asset');
yes($service->submit($hash,'ip',$input)===$first,'Idempotent response');
no(fn()=>$service->submit($hash,'ip',array_replace($input,['issue'=>'Khác'])),409);
no(fn()=>$service->submit($hash,'ip',array_replace($input,['issue'=>''])),422);
$triage=['id'=>'1','version'=>'1','operation'=>'accept','note'=>'Đã kiểm tra','severity'=>'medium'];
no(fn()=>$service->triage($actor,array_replace($triage,['version'=>'9'])),409);
$db->department=20;no(fn()=>$service->triage($actor,$triage),403);$db->department=10;
$db->changed=true;no(fn()=>$service->triage($actor,$triage),403);$db->changed=false;
$db->pending=true;no(fn()=>$service->triage($actor,$triage),409);$db->pending=false;
$db->failAudit=true;try{$service->triage($actor,$triage);throw new LogicException('Expected audit failure');}catch(RuntimeException $e){yes($e->getMessage()==='Audit unavailable','Audit failure propagated');}
yes($db->rows[1]['state']==='new'&&$db->assetStatusWrites===0,'Atomic rollback report/asset');$db->failAudit=false;
yes($service->triage($actor,$triage)['ticket_id']===88,'Ticket created by existing writer');
yes($db->rows[1]['state']==='accepted'&&$db->assetStatusWrites===1,'One accepted transition');
no(fn()=>$service->triage($actor,$triage),409);
$db->rows[1]['state']='new';$db->rows[1]['revision']=1;$db->statusRetired=1;no(fn()=>$service->triage($actor,$triage),409);$db->statusRetired=0;
$service->triage($actor,array_replace($triage,['operation'=>'reject']));yes($db->rows[1]['state']==='rejected'&&$db->rows[1]['ticket_id']===null,'Reject without ticket');
for($i=0;$i<30;$i++)$service->throttle(str_repeat('f',64));no(fn()=>$service->throttle(str_repeat('f',64)),429);
$before=count($db->limits);try{$service->throttle(str_repeat('f',64));}catch(ItaHttpError){}yes(count($db->limits)===$before,'Invented token cannot grow limiter rows');
$quotaDb=new IncidentFakeDb();$quota=new ItaIncidentService($quotaDb,1);
for($i=0;$i<5;$i++)$quota->submit($hash,'same-ip',['issue'=>'Issue '.$i,'request_key'=>str_pad(dechex($i+1),32,'0',STR_PAD_LEFT)]);
$last=$quotaDb->rows[1]['receipt'];
no(fn()=>$quota->submit($hash,'same-ip',['issue'=>'Sixth','request_key'=>str_repeat('c',32)]),429);
yes($quotaDb->rows[1]['receipt']===$last,'Quota rejection preserves prior report');
try{ItaPermissions::dependencies(['incident.triage','asset.read']);throw new RuntimeException('Missing dependencies accepted');}catch(ItaHttpError $e){yes($e->status===422,'Triage requires read/ticket permissions');}
echo "Incident service: $checks checks passed (scripted, no DB).\n";
