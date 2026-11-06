<?php
/** Isolated session/policy and real DAO/auth-current tests. No database connection. */
if (PHP_SAPI!=='cli') {http_response_code(404);exit;}
define('ROOT_PATH',dirname(__DIR__).'/');
define('ITA_CAPABILITIES_ENABLED',in_array('--caps',$argv,true));
require ROOT_PATH.'includes/ita_bootstrap.inc.php';
require ROOT_PATH.'includes/ita_mode.inc.php';
putenv('ITA_ACCESS_ENTRY_ENABLED=1');
$sessionDir=ROOT_PATH.'.tmp/ita-access-test-'.bin2hex(random_bytes(6));
mkdir($sessionDir,0700);session_save_path($sessionDir);
$checks=0;
function checkAccess(bool $condition,string $message): void {
    global $checks;if (!$condition) { throw new RuntimeException($message); }$checks++;
}
function deniedAccess(callable $work,int $status=403): void {
    try {$work();} catch (ItaHttpError $e) {checkAccess($e->status===$status,'denial status');return;}
    throw new RuntimeException('Expected denial');
}
function accessUser(string $role='admin_it',array $permissions=ItaPermissions::KEYS): ItaUserObjectInfo {
    return new ItaUserObjectInfo(['id'=>71,'store_id'=>1,'role'=>$role,'auth_revision'=>4,
        'fullname'=>'Fixture','username'=>'fixture','permissions'=>$permissions],[10,20]);
}
class AccessContextDb extends ItaDb {
    public string $role='admin_it';public int $revision=4;public bool $active=true;
    public array $permissions=ItaPermissions::KEYS,$scopes=[10,20];
    public function __construct() {}
    public function fetchOne(string $sql,string $types='',array $params=[]): ?array {
        if (str_contains($sql,'FROM dc_users u')) {return $this->active?['id'=>71,'store_id'=>1,'role'=>$this->role,'auth_revision'=>$this->revision,'fullname'=>'Fixture','username'=>'fixture']:null;}
        if (str_contains($sql,'FROM ita_user_roles')) {return ['enabled'=>$this->active?1:0,'auth_revision'=>$this->revision];}
        throw new RuntimeException('Unexpected single query');
    }
    public function fetchAll(string $sql,string $types='',array $params=[]): array {
        if (str_contains($sql,'ita_user_scopes')) {return array_map(fn($id)=>['department_id'=>$id],$this->scopes);}
        if (str_contains($sql,'ita_user_permissions')) {return array_map(fn($key)=>['permission_key'=>$key],$this->permissions);}
        throw new RuntimeException('Unexpected list query');
    }
}
$_SERVER['REMOTE_ADDR']='127.0.0.1';ItaSession::start(['allow_local_http'=>true]);
checkAccess(itaRequestDecision('/admin.php',['op'=>'ita','act'=>'access-context'],'POST',['enabled'=>true,'legacy_enabled'=>false])==='shell','context POST explicitly allowed');
checkAccess(itaRequestDecision('/admin.php',['op'=>'ita','act'=>'access-context-forged'],'POST',['enabled'=>true,'legacy_enabled'=>false])==='denied','unlisted POST still denied');
$base=accessUser();$first=session_id();$csrf=$_SESSION['ita_csrf'];$_SESSION['ita_asset_return_id']=12;
ItaSession::pending($base);
checkAccess(session_id()!==$first && $_SESSION['ita_csrf']!==$csrf,'pending rotates ID and CSRF');
checkAccess(!isset($_SESSION['ita_user_id']) && ItaSession::pendingValid($base),'pending has no full identity');
checkAccess($_SESSION['ita_asset_return_id']===12,'QR internal ID preserved');
checkAccess(!str_contains(json_encode($_SESSION),'password'),'no credential in session');
$pending=$_SESSION;
$_SESSION['ita_pending']['started']=time()-300;checkAccess(!ItaSession::pendingValid($base),'five minute expiry');
$_SESSION=$pending;$_SESSION['ita_pending']['started']=time()+1;checkAccess(!ItaSession::pendingValid($base),'future start denied');
$_SESSION=$pending;
deniedAccess(fn()=>ItaSession::requireCsrf($csrf));deniedAccess(fn()=>ItaSession::requireCsrf([]));
foreach (['manager','support','assigned','admin'] as $mode) {
    $actor=ItaAccessContext::apply($base,$mode);
    checkAccess(!array_diff($actor->permissions,$base->permissions),'context subset');
    checkAccess($actor->departmentIds===$base->departmentIds,'scope unchanged');
    checkAccess($actor->role===$base->role,'native role remains identity metadata');
    if (in_array($mode,['manager','support'],true)) {
        checkAccess(!$actor->isAdmin() && !$actor->can('access.manage') && !$actor->hasGlobalScope(),'lower mode cannot admin bypass');
        checkAccess($actor->capabilitiesEnabled,'lower mode uses capability guards even in compatibility mode');
        deniedAccess(fn()=>$actor->requireAdmin());deniedAccess(fn()=>$actor->requireDepartment(99));
        $actor->requireDepartment(10);
    } else {checkAccess($actor->capabilitiesEnabled===ItaPermissions::enabled(),'full mode preserves writer/schema contract');}
    checkAccess(ItaAccessContext::refresh($base,$actor)->permissions===$actor->permissions,'refresh preserves effective actor');
    deniedAccess(fn()=>ItaAccessContext::apply($actor,'admin'));
}
foreach ([null,[],true,'root','ADMIN','cancel'] as $bad) {deniedAccess(fn()=>ItaAccessContext::apply($base,$bad));}
$support=accessUser('support_technician',ItaPermissions::preset('support_technician'));
deniedAccess(fn()=>ItaAccessContext::apply($support,'admin'));
deniedAccess(fn()=>ItaAccessContext::apply($support,'manager'));
checkAccess(ItaAccessContext::apply($support,'assigned')->permissions===ItaPermissions::validate($support->permissions) || !ItaPermissions::enabled(),'assigned keeps custom grants');
if (ItaPermissions::enabled()) {
    $custom=accessUser('admin_it',['asset.read','asset.note']);
    deniedAccess(fn()=>ItaAccessContext::apply($custom,'admin'));
    checkAccess(ItaAccessContext::apply($custom,'assigned')->permissions===['asset.note','asset.read'],'custom assigned unchanged');
    checkAccess(ItaAccessContext::apply($custom,'support')->permissions===['asset.note','asset.read'],'no preset fallback in custom mode');
}
$id=session_id();$csrf=$_SESSION['ita_csrf'];ItaSession::selectContext($base,'support');
checkAccess($id!==session_id() && $csrf!==$_SESSION['ita_csrf'],'selection rotates ID/CSRF');
checkAccess(!isset($_SESSION['ita_pending']) && $_SESSION['ita_user_id']===71,'full only after selection');
checkAccess($_SESSION['ita_asset_return_id']===12,'QR survives final rotation');
deniedAccess(fn()=>ItaSession::selectContext($base,'admin'),401);
$db=new AccessContextDb();$auth=new ItaAuthService($db,['store_id'=>1]);
$actor=$auth->current();checkAccess($actor?->accessContext==='support' && !$actor->can('access.manage'),'current rebinds bounded mode');
ItaPermissions::recheck($db,$actor,'asset.note');checkAccess(true,'write recheck accepts bounded actor');
deniedAccess(fn()=>ItaPermissions::recheck($db,$actor,'access.manage'));
$db->revision=5;deniedAccess(fn()=>ItaPermissions::recheck($db,$actor,'asset.note'));$db->revision=4;
$db->scopes=[10];deniedAccess(fn()=>ItaPermissions::recheck($db,$actor,'asset.note'));$db->scopes=[10,20];
$full=$_SESSION;unset($_SESSION['ita_access_context']);checkAccess($auth->current()===null && !isset($_SESSION['ita_user_id']),'pre-rollout full session rejected');
$_SESSION=$full;$_SESSION['ita_store_id']=2;checkAccess($auth->current()===null && !isset($_SESSION['ita_user_id']),'wrong-store full identity cleared');
$_SESSION=$full;$_SESSION['ita_user_id']='71';checkAccess($auth->current()===null && !isset($_SESSION['ita_user_id']),'malformed full identity cleared');
$_SESSION=$full;$_SESSION['ita_access_context']='root';checkAccess($auth->current()===null,'forged context rejected');
$_SESSION=$full;$db->active=false;checkAccess($auth->current()===null,'locked user rejected');
ItaSession::start(['allow_local_http'=>true]);$_SESSION=$full;$db->active=true;
putenv('ITA_ACCESS_ENTRY_ENABLED=0');checkAccess($auth->current()===null,'rollback never restores original grants to limited session');
ItaSession::clearAccess();checkAccess(!isset($_SESSION['ita_user_id'],$_SESSION['ita_pending']),'cancel clears pending/full');
ItaSession::logout();
echo 'PASS '.$checks.' access context/session/DAO checks; capabilities='.(ITA_CAPABILITIES_ENABLED?'on':'off')."; no DB/host.\n";
