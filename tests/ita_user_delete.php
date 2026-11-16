<?php
/** Real service and auth with synthetic transport. Never connects to a database. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
define('ITA_CAPABILITIES_ENABLED',in_array('--capabilities',$argv,true));
define('ITA_LEGACY_UI_ENABLED',in_array('--legacy-pm',$argv,true));
foreach (['security/itahttperror','security/itainput','dao/itauserobjectinfo','dao/itauserobjects','security/italoginlimiter',
    'services/itaauditservice','services/italicensereveal','services/itauserdeletionservice','security/itasession','security/itaaccesscontext','services/itaauthservice','services/itaapplication'] as $file) {
    require_once __DIR__.'/../classes/'.$file.'.class.php';
}
class ItaDb
{
    public array $native,$roles,$access=[],$audit=[],$deleted=[],$limits=[];
    public bool $linked=false,$cas=false,$auditFail=false,$commitFail=false,$credentialChange=false,$foreign=false;
    public string $engine='MyISAM',$referenceColumn='user_id',$referenceTable='business';private array $before=[];
    public bool $pmEnabled=false,$pmBusy=false,$pmCrossStore=false,$pmImportFk=false,$pmRace=false,$pmReleaseFail=false,$pmDeleteFail=false,$pmChangesOnLock=false;
    public string $pmEngine='InnoDB';
    public array $pmRoles=[],$pmImports=[],$pmMissing=[],$lockEvents=[];
    private bool $pmLocked=false;
    public array $grantRows=[['grant'=>'GRANT SELECT ON `synthetic_delete_qa`.* TO `mock`@`localhost`']];
    public bool $grantFailure=false,$grantLostAfterCleanup=false;
    public int $grantChecks=0,$metadataReads=0;
    public function __construct()
    {
        $this->native=[1=>['id'=>1,'username'=>'admin','fullname'=>'Admin','password'=>md5('admin-fixture'),'password_hash'=>'','status'=>1,'type'=>1],
            2=>['id'=>2,'username'=>'employee','fullname'=>'Employee','password'=>md5('fixture'),'password_hash'=>'','status'=>1,'type'=>1]];
        $this->roles=[1=>['role'=>'admin_it','auth_revision'=>1,'enabled'=>1],2=>['role'=>'support_technician','auth_revision'=>1,'enabled'=>1]];
    }
    private function binds(string $sql,string $types,array $params): void
    { if (substr_count($sql,'?')!==strlen($types) || strlen($types)!==count($params)) { throw new RuntimeException('Bind mismatch'); } }
    public function fetchAll(string $sql,string $types='',array $params=[]): array
    {
        $this->binds($sql,$types,$params);
        if ($sql==='SHOW GRANTS FOR CURRENT_USER()') {
            $this->grantChecks++;
            if ($this->grantFailure) { throw new RuntimeException('Synthetic-grant-query-sensitive-detail'); }
            return $this->grantLostAfterCleanup&&$this->deleted?[]:$this->grantRows;
        }
        if (str_contains($sql,'information_schema.TABLES')) {
            $this->metadataReads++;
            if (str_contains($sql,"'dc_pm_user_roles'")) {
                return !$this->pmEnabled?[]:array_map(fn($t)=>['TABLE_NAME'=>$t,'ENGINE'=>$this->pmEngine],array_values(array_diff(['dc_pm_user_roles','dc_pm_roles','dc_pm_import_results','dc_pm_import_logs'],$this->pmMissing)));
            }
            return array_map(fn($t)=>['TABLE_NAME'=>$t,'ENGINE'=>$t==='dc_users'?$this->engine:'InnoDB'],['dc_users','ita_user_roles','ita_user_scopes','ita_user_permissions','ita_audit_logs']);
        }
        if (str_contains($sql,'information_schema.COLUMNS')) {
            $rows=[['TABLE_NAME'=>$this->referenceTable,'COLUMN_NAME'=>$this->referenceColumn],['TABLE_NAME'=>$this->referenceTable,'COLUMN_NAME'=>'store_id']];
            if ($this->pmEnabled) { foreach (['dc_pm_user_roles','dc_pm_import_results'] as $table) { foreach (['user_id','store_id'] as $column) { $rows[]=['TABLE_NAME'=>$table,'COLUMN_NAME'=>$column]; } } }
            return $rows;
        }
        if (str_contains($sql,'information_schema.KEY_COLUMN_USAGE')) { return $this->pmImportFk?[['TABLE_NAME'=>'dc_pm_import_results','COLUMN_NAME'=>'user_id']]:($this->foreign?[['TABLE_NAME'=>'business','COLUMN_NAME'=>'owner']]:[]); }
        if (str_contains($sql,'FROM dc_pm_user_roles ur')) { return $this->pmRoles; }
        if (str_contains($sql,'FROM dc_pm_import_results r')) { if ($this->pmChangesOnLock&&str_contains($sql,'FOR UPDATE')) { $this->pmImports[0]['status']='pending'; }return $this->pmImports; }
        if (str_starts_with($sql,'SELECT * FROM `ita_')) { return [['user_id'=>$params[1],'value'=>$this->access[$params[1]]??1]]; }
        if (str_starts_with($sql,'SELECT user_id,enabled,auth_revision')) { return array_values($this->roles); }
        if (str_starts_with($sql,'SELECT s.department_id')) { return []; }
        if (str_starts_with($sql,'SELECT permission_key')) { return array_map(fn($key)=>['permission_key'=>$key],ItaPermissions::validate(ItaPermissions::KEYS)); }
        throw new RuntimeException('Unexpected list query: '.$sql);
    }
    public function fetchOne(string $sql,string $types='',array $params=[]): ?array
    {
        $this->binds($sql,$types,$params);$id=(int)($params[1]??0);
        if ($sql==='SELECT DATABASE() name') { return ['name'=>'synthetic_delete_qa']; }
        if (str_contains($sql,'GET_LOCK')) { $this->lockEvents[]=['acquire',$params[0]];$this->pmLocked=!$this->pmBusy;return ['acquired'=>$this->pmBusy?0:1]; }
        if (str_contains($sql,'RELEASE_LOCK')) { $this->lockEvents[]=['release',$params[0]];$this->pmLocked=false;if ($this->pmReleaseFail) { throw new RuntimeException('Release failure'); }return ['released'=>1]; }
        if (str_starts_with($sql,'SELECT 1 linked FROM dc_pm_user_roles')) { return $this->pmCrossStore?['linked'=>1]:null; }
        if (str_contains($sql,'FROM ita_login_limits')) { return ['attempts'=>$this->limits[$params[1]]??0,'age'=>0]; }
        if (str_starts_with($sql,'SELECT 1 linked')) {
            if (str_contains($sql,'`dc_pm_import_results`')) {
                $rows=str_contains($sql,'status NOT IN')?array_filter($this->pmImports,fn($r)=>!in_array($r['status'],['applied','skipped_duplicate'],true)||($r['batch_status']??null)!=='completed'):$this->pmImports;
                return $rows?['linked'=>1]:null;
            }
            return $this->linked?['linked'=>1]:null;
        }
        if (($params[0]??0)!==1) { return null; }
        $native=$this->native[$id]??null;$role=$this->roles[$id]??null;
        if (str_starts_with($sql,'SELECT u.id,u.username,u.fullname')) { return $native&&$role&&$role['enabled']&&$native['status']===1?$native+$role:null; }
        if (str_starts_with($sql,'SELECT id,username,status,type')) { return $native; }
        if (str_starts_with($sql,'SELECT password,password_hash')) {
            if ($this->credentialChange&&$this->audit) { return ['password'=>'changed','password_hash'=>'']; }
            return $native?['password'=>$native['password'],'password_hash'=>$native['password_hash']]:null;
        }
        throw new RuntimeException('Unexpected single query: '.$sql);
    }
    public function execute(string $sql,string $types='',array $params=[]): int
    {
        $this->binds($sql,$types,$params);
        if (str_starts_with($sql,'INSERT INTO ita_login_limits')) { $this->limits[$params[1]]??=0;return 1; }
        if (str_starts_with($sql,'UPDATE ita_login_limits')) { if (str_contains($sql,'attempts=attempts+1')) { $this->limits[$params[1]]++; } else { $this->limits[$params[1]]=0; }return 1; }
        if (str_starts_with($sql,'INSERT INTO ita_audit_logs')) { if ($this->auditFail) { throw new RuntimeException('Audit failure'); }$this->audit[]=$params;return 1; }
        if (str_starts_with($sql,'DELETE FROM `ita_')) { $this->deleted[]=$sql;if (str_contains($sql,'`ita_user_roles`')) { unset($this->roles[$params[1]]); }return 1; }
        if (str_starts_with($sql,'DELETE FROM `dc_pm_user_roles`')) {
            if (!$this->pmLocked || $params!==[1,2]) { throw new RuntimeException('Unscoped or unlocked PM grant delete'); }
            if ($this->pmDeleteFail) { throw new RuntimeException('PM cleanup failure'); }
            $count=count($this->pmRoles);$this->pmRoles=[];$this->deleted[]=$sql;return $count;
        }
        if (str_starts_with($sql,'DELETE FROM dc_users')) {
            if ($this->pmEnabled && (!$this->pmLocked || !str_contains($sql,"status NOT IN ('applied','skipped_duplicate')") || !str_contains($sql,"b.status='completed'"))) { throw new RuntimeException('Missing atomic PM history predicate/lock'); }
            if ($this->cas||$this->pmRace) { return 0; }unset($this->native[$params[1]]);return 1;
        }
        throw new RuntimeException('Unexpected write: '.$sql);
    }
    public function beginTransaction(): void { $this->before=[$this->roles,$this->audit,$this->deleted,$this->native,$this->pmRoles]; }
    public function commit(): void { if ($this->commitFail&&$this->deleted) { throw new RuntimeException('Commit failure'); } }
    public function rollBack(): void { [$this->roles,$this->audit,$this->deleted,$native,$this->pmRoles]=$this->before;if ($this->engine==='InnoDB') { $this->native=$native; } }
}
$checks=0;
function checkDelete(bool $ok,string $message): void { global $checks;if (!$ok) { throw new RuntimeException($message); }$checks++; }
function deniedDelete(callable $f,int $status): void { try { $f();throw new RuntimeException('Expected rejection'); } catch (ItaHttpError $e) { checkDelete($e->status===$status,'Expected '.$status.' got '.$e->status); } }
function actorDelete(string $role='admin_it',int $id=1): ItaUserObjectInfo
{ return new ItaUserObjectInfo(['id'=>$id,'store_id'=>1,'username'=>'admin','fullname'=>'Admin','role'=>$role,'auth_revision'=>1,'permissions'=>ItaPermissions::KEYS]); }
function serviceDelete(ItaDb $db,?ItaUserObjectInfo $actor=null): ItaUserDeletionService
{ return new ItaUserDeletionService($db,$actor??actorDelete(),['auth_key'=>str_repeat('synthetic-only',4)]); }
function inputDelete(ItaUserDeletionService $service): array
{ return ['user_id'=>2,'username'=>'employee','version'=>$service->preview(2)['version'],'actor_password'=>'admin-fixture']; }
function pmDeleteDb(): ItaDb
{
    $db=new ItaDb();$db->pmEnabled=true;
    $db->pmRoles=[['id'=>71,'role_id'=>9,'is_primary'=>1,'code'=>'EMPLOYEE','status'=>1]];
    $db->pmImports=[['id'=>8,'import_id'=>3,'source_row'=>1,'status'=>'applied','batch_status'=>'completed']];
    return $db;
}
if (ITA_LEGACY_UI_ENABLED) {
    $db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);
    deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);
    checkDelete(isset($db->native[2])&&!$db->deleted&&!$db->lockEvents,'Legacy UI on refuses mutation before advisory acquisition');
    echo "$checks legacy PM guard checks passed; synthetic transport, no DB.\n";exit;
}
foreach (['preview','delete'] as $operation) {
    $db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->grantRows=[];$reads=$db->metadataReads;
    deniedDelete(fn()=>$operation==='preview'?$service->preview(2):$service->delete($input,'192.0.2.1'),503);
    checkDelete(isset($db->native[2])&&$db->pmRoles&&!$db->deleted&&!$db->audit&&!$db->lockEvents,'Unproven visibility blocks before writes/PM locks');
    checkDelete($db->metadataReads===$reads,'Privilege-hidden tables are not treated as absent');
}
$db=new ItaDb();$db->grantFailure=true;
try { serviceDelete($db)->preview(2);throw new RuntimeException('Expected grant refusal'); } catch (ItaHttpError $e) {
    checkDelete($e->status===503&&!str_contains($e->getMessage(),'Synthetic-grant-query-sensitive-detail'),'Grant query failure is sanitized and fail-closed');
}
foreach (['MyISAM','InnoDB'] as $engine) {
    $db=pmDeleteDb();$db->engine=$engine;$service=serviceDelete($db);$input=inputDelete($service);$db->grantLostAfterCleanup=true;
    deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),503);
    checkDelete(isset($db->native[2])&&$db->pmRoles&&isset($db->roles[2])&&!$db->deleted,'Lost grants immediately before native DELETE roll back access cleanup');
    checkDelete($engine==='MyISAM'?count($db->audit)===1&&$db->audit[0][2]==='user.delete_attempt':!$db->audit,'Visibility refusal does not leave a success audit');
}
foreach (['applied','skipped_duplicate'] as $status) {
    $db=pmDeleteDb();$db->pmImports[0]['status']=$status;$history=$db->pmImports;$service=serviceDelete($db);
    $service->delete(inputDelete($service),'192.0.2.1');
    checkDelete(!isset($db->native[2])&&!$db->pmRoles&&count($db->deleted)===4,'PM employee native and four grant tables cleaned');
    checkDelete($db->pmImports===$history,'Import results retained byte-for-byte');
    checkDelete(!array_filter($db->deleted,fn($sql)=>str_contains($sql,'import_')),'No import history DELETE');
    $name='pmidentity:'.substr(hash('sha256','synthetic_delete_qa:1'),0,50);
    checkDelete($db->lockEvents===[['acquire',$name],['release',$name]],'Uses and releases exact PM identity lock');
}
foreach (['pending','failed','unknown',null] as $status) {
    $db=pmDeleteDb();$db->pmImports[0]['status']=$status;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
    checkDelete(isset($db->native[2])&&count($db->pmRoles)===1,'Nonterminal/unknown result untouched');
}
foreach (['staged','partial','in_progress',null] as $status) {
    $db=pmDeleteDb();$db->pmImports[0]['batch_status']=$status;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
}
foreach (['ADMIN','PM','HR','CUSTOM',null] as $code) {
    $db=pmDeleteDb();$db->pmRoles[0]['code']=$code;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
}
$db=pmDeleteDb();$db->pmRoles[0]['status']=0;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
$db=pmDeleteDb();$db->pmCrossStore=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
$db=pmDeleteDb();$db->pmImportFk=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
$db=pmDeleteDb();$db->pmEngine='MyISAM';deniedDelete(fn()=>serviceDelete($db)->preview(2),503);
foreach (['dc_pm_roles','dc_pm_import_logs'] as $missing) {
    $db=pmDeleteDb();$db->pmMissing=[$missing];deniedDelete(fn()=>serviceDelete($db)->preview(2),503);
}
foreach (['dc_pm_projects.manager_id','dc_pm_tasks.assignee_id','dc_pm_timesheets.user_id','dc_pm_project_members.user_id','dc_pm_allocations.user_id'] as $reference) {
    $db=pmDeleteDb();[$db->referenceTable,$db->referenceColumn]=explode('.',$reference);$db->linked=true;
    deniedDelete(fn()=>serviceDelete($db)->preview(2),409);checkDelete(isset($db->native[2]),'Live business reference still blocks');
}
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->pmBusy=true;
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);
checkDelete(isset($db->native[2])&&!$db->deleted&&count($db->lockEvents)===1,'Busy import lock never mutates target');
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->pmRoles[0]['role_id']=10;
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);checkDelete(end($db->lockEvents)[0]==='release','Stale role version releases lock');
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->pmChangesOnLock=true;
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);checkDelete(isset($db->native[2])&&$db->pmRoles&&end($db->lockEvents)[0]==='release','Changed result under lock is blocked');
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->pmRace=true;
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);checkDelete(isset($db->native[2])&&$db->pmRoles,'Final conditional delete failure rolls back PM grant cleanup');
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->pmDeleteFail=true;
try { $service->delete($input,'192.0.2.1');throw new RuntimeException('Expected PM failure'); } catch (RuntimeException $e) {
    checkDelete($e->getMessage()==='PM cleanup failure'&&isset($db->native[2])&&$db->pmRoles&&end($db->lockEvents)[0]==='release','PM cleanup failure preserves native and releases lock');
}
$db=pmDeleteDb();$service=serviceDelete($db);$input=inputDelete($service);$db->commitFail=true;
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),503);
checkDelete(!isset($db->native[2])&&$db->pmRoles&&$db->audit[0][2]==='user.delete_attempt','MyISAM uncertain result keeps PM grants and durable intent');
$db=pmDeleteDb();$db->pmReleaseFail=true;$service=serviceDelete($db);$service->delete(inputDelete($service),'192.0.2.1');
checkDelete(!isset($db->native[2]),'Release error does not misreport confirmed committed deletion');
foreach (['MyISAM','InnoDB'] as $engine) {
    $db=new ItaDb();$db->engine=$engine;$service=serviceDelete($db);$preview=$service->preview(2);
    checkDelete(!isset($preview['password'])&&!isset($preview['password_hash']),'Preview excludes credentials');
    $service->delete(inputDelete($service),'192.0.2.1');
    checkDelete(!isset($db->native[2])&&!isset($db->roles[2])&&count($db->deleted)===3,'Native and grants removed');
    checkDelete(isset($db->native[1])&&isset($db->roles[1]),'Admin retained');
    checkDelete(end($db->audit)[2]==='user.delete'&&!str_contains(json_encode($db->audit),'admin-fixture'),'Completion audit retained without credentials');
    checkDelete((new ItaUserObjects($db))->current(1,2)===null,'Deleted account cannot authenticate');
}
foreach (['system_manager','support_technician'] as $role) { $db=new ItaDb();deniedDelete(fn()=>serviceDelete($db,actorDelete($role))->preview(2),403); }
// Each Admin must reauthenticate with their own credential, regardless of target role.
$db=new ItaDb();$db->roles[2]['role']='admin_it';$db->native[2]['password']=md5('other-admin-fixture');
$service=serviceDelete($db);$input=inputDelete($service);$input['actor_password']='other-admin-fixture';
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),401);
checkDelete(isset($db->native[2])&&isset($db->native[1]),'Another admin password cannot authorize actor');
$input['actor_password']='admin-fixture';$service->delete($input,'192.0.2.1');
checkDelete(!isset($db->native[2])&&isset($db->native[1]),'Admin can remove another Admin while retaining self');
$db=new ItaDb();$db->roles[2]['role']='admin_it';$db->native[2]['password']=md5('other-admin-fixture');
$service=serviceDelete($db,actorDelete('admin_it',2));$preview=$service->preview(1);
$service->delete(['user_id'=>1,'username'=>$preview['username'],'version'=>$preview['version'],'actor_password'=>'other-admin-fixture'],'192.0.2.2');
checkDelete(!isset($db->native[1])&&isset($db->native[2]),'Second Admin authenticates by own ID, not first Admin ID');
deniedDelete(fn()=>$service->preview(2),409);
$db=new ItaDb();deniedDelete(fn()=>serviceDelete($db)->preview(1),409);
$db=new ItaDb();$db->native[2]['type']=0;deniedDelete(fn()=>serviceDelete($db)->preview(2),403);
$db=new ItaDb();unset($db->native[2]);deniedDelete(fn()=>serviceDelete($db)->preview(2),404);
$db=new ItaDb();$db->linked=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
foreach (['reported_by','allocated_by','assigned_by','acknowledged_by'] as $reference) {
    $db=new ItaDb();$db->referenceColumn=$reference;$db->linked=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
}
$db=new ItaDb();$db->referenceTable='dc_estores';$db->referenceColumn='owner_id';$db->linked=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
$db=new ItaDb();$db->foreign=true;$db->linked=true;deniedDelete(fn()=>serviceDelete($db)->preview(2),409);
$db=new ItaDb();$db->engine='MEMORY';deniedDelete(fn()=>serviceDelete($db)->preview(2),503);
$db=new ItaDb();$db->roles[1]['enabled']=0;deniedDelete(fn()=>serviceDelete($db)->preview(2),403);
$db=new ItaDb();$otherStore=new ItaUserObjectInfo(['id'=>1,'store_id'=>2,'username'=>'admin','fullname'=>'Admin','role'=>'admin_it','auth_revision'=>1,'permissions'=>ItaPermissions::KEYS]);deniedDelete(fn()=>serviceDelete($db,$otherStore)->preview(2),403);
foreach (['username','version','actor_password'] as $field) {
    $db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$input[$field]='wrong';
    deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),['username'=>422,'version'=>409,'actor_password'=>401][$field]);
    checkDelete(isset($db->native[2])&&!$db->deleted,'Rejected operation does not delete');
}
$db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$db->roles[1]['role']='system_manager';deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),403);
$db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$db->access[2]=2;deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);
$db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$input['actor_password']='wrong';
for ($i=0;$i<5;$i++) { deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),401); }
deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),429);checkDelete(isset($db->native[2]),'Rate limiting never deletes a target');
$db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$db->cas=true;deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),409);checkDelete(isset($db->roles[2])&&isset($db->native[2]),'CAS failure rolls back grants');
$db=new ItaDb();$service=serviceDelete($db);$input=inputDelete($service);$db->auditFail=true;
try { $service->delete($input,'192.0.2.1');throw new RuntimeException('Expected audit failure'); } catch (RuntimeException $e) { checkDelete($e->getMessage()==='Audit failure'&&isset($db->native[2])&&!$db->deleted,'Audit failure prevents deletion'); }
foreach (['MyISAM','InnoDB'] as $engine) {
    $db=new ItaDb();$db->engine=$engine;$service=serviceDelete($db);$input=inputDelete($service);$db->commitFail=true;
    deniedDelete(fn()=>$service->delete($input,'192.0.2.1'),503);
    checkDelete(isset($db->roles[2]),'Grant transaction rolled back');
    checkDelete(isset($db->native[2])===($engine==='InnoDB'),'MyISAM deletion is not falsely rolled back');
    checkDelete($engine!=='MyISAM'||(count($db->audit)===1&&$db->audit[0][2]==='user.delete_attempt'),'Durable intent survives MyISAM commit failure');
}
$sessionPath=dirname(__DIR__).'/.tmp/account-delete-qa-sessions';
if (!is_dir($sessionPath)) { mkdir($sessionPath,0700,true); }
session_save_path($sessionPath);
session_start();$db=new ItaDb();ItaSession::login(actorDelete());$_SESSION['ita_seen']=time()-100;$seen=$_SESSION['ita_seen'];
checkDelete((new ItaAuthService($db,['store_id'=>1]))->current(false)!==null&&$_SESSION['ita_seen']===$seen,'Heartbeat does not extend idle timer');
$_SESSION['ita_seen']=time()-1801;
checkDelete((new ItaAuthService($db,['store_id'=>1]))->current(false)===null&&!isset($_SESSION['ita_user_id']),'Idle timeout still logs out with heartbeat');
session_start();$db=new ItaDb();unset($db->native[2]);$_SESSION=['ita_user_id'=>2,'ita_store_id'=>1];
checkDelete((new ItaAuthService($db,['store_id'=>1]))->current()===null&&!isset($_SESSION['ita_user_id']),'Real current auth clears deleted user session');
// Exercise the actual application's method and CSRF boundary, without dispatching an SQL write.
$app=new ItaApplication();$db=new ItaDb();
foreach (['db'=>$db,'user'=>actorDelete(),'config'=>['auth_key'=>str_repeat('synthetic-only',4)],'action'=>'user-delete'] as $key=>$value) {
    (new ReflectionProperty($app,$key))->setValue($app,$value);
}
$api=new ReflectionMethod($app,'api');$_SERVER['REQUEST_METHOD']='GET';
deniedDelete(fn()=>$api->invoke($app),405);
$_SERVER['REQUEST_METHOD']='POST';$_SESSION['ita_csrf']='synthetic-csrf';$_SERVER['HTTP_X_CSRF_TOKEN']='wrong';
deniedDelete(fn()=>$api->invoke($app),403);checkDelete(isset($db->native[2])&&!$db->deleted,'Forged request never reaches delete');
echo $checks.' account deletion service/auth checks passed; capabilities='.(ITA_CAPABILITIES_ENABLED?'on':'off')."; synthetic transport, no DB.\n";
