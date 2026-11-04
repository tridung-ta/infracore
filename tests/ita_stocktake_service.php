<?php
/** Actual services with an in-memory DB adapter. Never connects to mysqli/host. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
define('ROOT_PATH',dirname(__DIR__).'/');define('ITA_CAPABILITIES_ENABLED',true);
require ROOT_PATH.'includes/ita_bootstrap.inc.php';require ROOT_PATH.'classes/services/itastocktakeservice.class.php';
class StocktakeFakeDb extends ItaDb
{
    public array $batches=[],$items=[],$audits=[],$identity,$permissions,$departments=[10];
    public array $assets=[['id'=>7,'asset_code'=>'QA7','name'=>'QA <script>','location'=>'A','status'=>'in_use','department_id'=>10],['id'=>8,'asset_code'=>'QA8','name'=>'QA8','location'=>'A','status'=>'broken','department_id'=>10]];
    public bool $failAudit=false,$changed=false;public int $commits=0,$rollbacks=0;private array $backup=[];
    public function __construct(){ $this->identity=['id'=>11,'username'=>'QA','fullname'=>'QA','role'=>'admin_it','auth_revision'=>1];$this->permissions=['asset.read','inventory.read','inventory.create','inventory.record','inventory.close']; }
    public function beginTransaction(): void { $this->backup=[$this->batches,$this->items,$this->audits]; }
    public function commit(): void { $this->commits++; }
    public function rollBack(): void { [$this->batches,$this->items,$this->audits]=$this->backup;$this->rollbacks++; }
    private function parameters(string $sql,string $types,array $p): void { if(strlen($types)!==count($p)||substr_count($sql,'?')!==count($p))throw new RuntimeException('Parameter contract: '.$sql); }
    public function fetchOne(string $s,string $t='',array $p=[]): ?array
    {
        $this->parameters($s,$t,$p);
        if(str_contains($s,'SELECT enabled,auth_revision'))return ['enabled'=>1,'auth_revision'=>$this->changed?2:1];
        if(str_contains($s,'SELECT u.id,u.username'))return $this->identity;
        if(str_contains($s,'FROM ita_departments'))return ['id'=>10];
        if(str_contains($s,'LAST_INSERT_ID'))return ['id'=>1];
        if(str_contains($s,'SELECT * FROM ita_stocktakes'))return $p[0]===1?($this->batches[$p[1]]??null):null;
        if(str_contains($s,'SELECT * FROM ita_stocktake_items'))return $this->items[$p[2]]??null;
        if(str_contains($s,"outcome='unchecked'"))return ['n'=>count(array_filter($this->items,fn($i)=>$i['outcome']==='unchecked'))];
        if(str_contains($s,'COUNT(*)'))return ['n'=>count($this->items)];
        throw new RuntimeException('Unexpected query '.$s);
    }
    public function fetchAll(string $s,string $t='',array $p=[]): array
    {
        $this->parameters($s,$t,$p);
        if(str_contains($s,'ita_user_scopes'))return array_map(fn($id)=>['department_id'=>$id],$this->departments);
        if(str_contains($s,'SELECT permission_key'))return array_map(fn($key)=>['permission_key'=>$key],$this->permissions);
        if(str_contains($s,'FROM ita_assets WHERE'))return $this->assets;
        if(str_contains($s,'JOIN ita_assets'))return $this->assets;
        if(str_contains($s,'GROUP BY outcome')){$counts=[];foreach($this->items as $i)$counts[$i['outcome']]=($counts[$i['outcome']]??0)+1;return array_map(fn($key)=>['outcome'=>$key,'n'=>$counts[$key]],array_keys($counts));}
        if(str_contains($s,'SELECT * FROM ita_stocktake_items'))return array_values($this->items);
        throw new RuntimeException('Unexpected query '.$s);
    }
    public function execute(string $s,string $t='',array $p=[]): int
    {
        $this->parameters($s,$t,$p);
        if(str_starts_with($s,'INSERT INTO ita_stocktakes('))$this->batches[1]=['id'=>1,'store_id'=>$p[0],'department_id'=>$p[1],'title'=>$p[2],'due_date'=>$p[3],'state'=>'open','revision'=>1];
        elseif(str_starts_with($s,'INSERT INTO ita_stocktake_items('))$this->items[$p[2]]=['id'=>$p[2],'asset_id'=>$p[2],'snapshot_code'=>$p[3],'snapshot_name'=>$p[4],'outcome'=>'unchecked','note'=>'','revision'=>1];
        elseif(str_starts_with($s,'UPDATE ita_stocktake_items')){$this->items[$p[5]]['outcome']=$p[0];$this->items[$p[5]]['note']=$p[1];$this->items[$p[5]]['revision']++;}
        elseif(str_starts_with($s,'UPDATE ita_stocktakes')){ $this->batches[1]['revision']++;if(str_contains($s,"state='closed'"))$this->batches[1]['state']='closed'; }
        elseif(str_starts_with($s,'INSERT INTO ita_audit_logs')){if($this->failAudit)throw new RuntimeException('Audit unavailable');$this->audits[]=$p;}
        else throw new RuntimeException('Unexpected write '.$s);
        return 1;
    }
}
$checks=0;function stockCheck(bool $ok,string $label): void {global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
function stockReject(callable $run,int $status): void {try{$run();throw new RuntimeException('Expected rejection');}catch(ItaHttpError $e){stockCheck($e->status===$status,'HTTP status '.$status);}}
$db=new StocktakeFakeDb();$actor=new ItaUserObjectInfo($db->identity+['store_id'=>1,'permissions'=>$db->permissions],[10]);$service=new ItaStocktakeService($db,$actor);
stockReject(fn()=>$service->save('create',['department_id'=>20,'title'=>'Outside','due_date'=>'2026-12-01']),403);
stockReject(fn()=>$service->save('create',['department_id'=>10,'title'=>'','due_date'=>'2026-12-01']),422);
$db->changed=true;stockReject(fn()=>$service->save('create',['department_id'=>10,'title'=>'QA','due_date'=>'2026-12-01']),403);$db->changed=false;
$service->save('create',['department_id'=>10,'title'=>'QA','due_date'=>'2026-12-01']);stockCheck(count($db->items)===2&&$db->commits===1,'Snapshot and audit commit');
stockReject(fn()=>$service->save('close',['id'=>1,'version'=>'1']),422);
stockReject(fn()=>$service->save('record',['id'=>1,'version'=>'9','asset_id'=>7,'item_version'=>'1','outcome'=>'found']),409);
stockReject(fn()=>$service->save('record',['id'=>1,'version'=>'1','asset_id'=>9,'item_version'=>'1','outcome'=>'found']),404);
stockReject(fn()=>$service->save('record',['id'=>1,'version'=>'1','asset_id'=>7,'item_version'=>'1','outcome'=>'missing']),422);
$payload=['id'=>1,'version'=>'1','asset_id'=>7,'item_version'=>'1','outcome'=>'found','note'=>'<b>QA</b>'];
$db->failAudit=true;try{$service->save('record',$payload);throw new RuntimeException('Expected audit failure');}catch(RuntimeException $e){stockCheck($e->getMessage()==='Audit unavailable','Audit failure propagated');}
stockCheck($db->items[7]['outcome']==='unchecked'&&$db->batches[1]['revision']===1,'Audit failure rolls back result and revision');$db->failAudit=false;
$service->save('record',$payload);stockCheck($db->items[7]['note']==='<b>QA</b>'&&$db->batches[1]['revision']===2,'Record retains literal text, increments versions');
stockCheck(count($db->audits)===2&&str_contains(implode(' ',$db->audits[1]),'unchecked'),'Before/after audit retained');
stockReject(fn()=>$service->save('record',$payload),409);
$db->assets[1]['department_id']=20;stockReject(fn()=>(new ItaStocktakeObjects($db,$actor))->detail(1,1),403);$db->assets[1]['department_id']=10;
$service->save('record',['id'=>1,'version'=>'2','asset_id'=>8,'item_version'=>'1','outcome'=>'missing','note'=>'QA absent']);
$db->failAudit=true;try{$service->save('close',['id'=>1,'version'=>'3']);throw new RuntimeException('Expected failure');}catch(RuntimeException $e){stockCheck($e->getMessage()==='Audit unavailable','Close audit failure propagated');}
stockCheck($db->batches[1]['state']==='open'&&$db->batches[1]['revision']===3,'Close rollback preserves open state');$db->failAudit=false;
$service->save('close',['id'=>1,'version'=>'3']);stockCheck($db->batches[1]['state']==='closed','Completed batch closes');
stockReject(fn()=>$service->save('record',['id'=>1,'version'=>'4','asset_id'=>8,'item_version'=>'2','outcome'=>'found']),409);
$db->assets=array_fill(0,5001,$db->assets[0]);stockReject(fn()=>$service->save('create',['department_id'=>10,'title'=>'Too many','due_date'=>'2026-12-01']),422);
$scoped=new ItaUserObjectInfo($db->identity+['store_id'=>2,'permissions'=>$db->permissions],[10]);stockReject(fn()=>(new ItaStocktakeObjects($db,$scoped))->header(1),404);
try{ItaPermissions::dependencies(['inventory.record']);throw new RuntimeException('Expected dependency failure');}catch(ItaHttpError $e){stockCheck($e->status===422,'Inventory dependencies enforced');}
$app=new ItaApplication();$reflect=new ReflectionClass($app);
foreach(['db'=>$db,'user'=>$actor] as $key=>$value)$reflect->getProperty($key)->setValue($app,$value);
$entry=$reflect->getMethod('api');$_SESSION['ita_csrf']='qa-only';
foreach(['stocktake-create','stocktake-record','stocktake-close'] as $action){
    $reflect->getProperty('action')->setValue($app,$action);$_SERVER['REQUEST_METHOD']='GET';stockReject(fn()=>$entry->invoke($app),405);
    $_SERVER['REQUEST_METHOD']='POST';$_SERVER['HTTP_X_CSRF_TOKEN']='wrong';stockReject(fn()=>$entry->invoke($app),403);
}
$_SESSION['ita_asset_return_id']=7;$home=$reflect->getMethod('homeUrl')->invoke($app);
stockCheck($home==='/admin.php?op=ita&asset_id=7#assets'&&!isset($_SESSION['ita_asset_return_id']),'QR return fixed same-origin and consumed');
$reflect->getProperty('action')->setValue($app,'');$_GET['asset_id']='7';$_SESSION=[];
stockCheck($reflect->getMethod('loginUrl')->invoke($app)==='/admin.php?op=ita&act=login&asset_id=7','QR target survives expired-session clearing through login URL');
$_GET['asset_id']='https://example.invalid';stockReject(fn()=>$reflect->getMethod('loginUrl')->invoke($app),422);unset($_GET['asset_id']);
$fresh=new StocktakeFakeDb();$fresh->failAudit=true;$freshService=new ItaStocktakeService($fresh,$actor);
try{$freshService->save('create',['department_id'=>10,'title'=>'Atomic QA','due_date'=>'2026-12-01']);throw new RuntimeException('Expected failure');}catch(RuntimeException $e){stockCheck($e->getMessage()==='Audit unavailable','Create audit failure propagated');}
stockCheck(!$fresh->items&&!$fresh->batches&&$fresh->commits===0,'Create rollback leaves no partial snapshot');
stockCheck(in_array('inventory.close',ItaPermissions::preset('admin_it'),true),'Legacy admin inventory permissions');
stockCheck(in_array('inventory.create',ItaPermissions::preset('system_manager'),true),'Legacy manager scoped create');
stockCheck(in_array('inventory.record',ItaPermissions::preset('support_technician'),true)&&!in_array('inventory.close',ItaPermissions::preset('support_technician'),true),'Legacy support record without close');
echo $checks." actual stocktake service/scripted checks passed; fake DB adapter, no SQL executed.\n";
