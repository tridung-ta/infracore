<?php
/** Loopback-only HTTP fixture around the real application/DAO/auth/session classes.
 * Explicit fake transport: no configuration file, mysqli, network or real SQL writes.
 * Never ship tests to a host. Start with ITA_ACCESS_FIXTURE=1 and PHP -S loopback.
 */
if (PHP_SAPI!=='cli-server' || getenv('ITA_ACCESS_FIXTURE')!=='1'
    || !in_array($_SERVER['REMOTE_ADDR'] ?? '',['127.0.0.1','::1'],true)) {http_response_code(404);exit;}
define('ROOT_PATH',dirname(__DIR__).'/');
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if (preg_match('~^/assets/(?:ita/(?:css|js|vendor)/[a-zA-Z0-9_./-]+\.(?:css|js|json|woff2)|fonts/inter/InterVariable\.woff2)$~D',$path)
    && !str_contains($path,'..') && is_file(ROOT_PATH.ltrim($path,'/'))) {return false;}
if ($path!=='/admin.php' && $path!=='/__fixture') {http_response_code(404);exit;}
header('X-InfraCore-Test: REAL-APP-FAKE-TRANSPORT-NO-DB');
header('Cache-Control: no-store');
if ($path==='/__fixture') {
    foreach (['caps','revision','locked','expired','entry','auditfail','scopes','store','introexpired','oldflow'] as $key) {
        if (isset($_GET[$key]) && in_array($_GET[$key],['0','1','2'],true)) {
            setcookie('fixture_'.$key,$_GET[$key],['path'=>'/','httponly'=>true,'samesite'=>'Strict']);
        }
    }
    if (isset($_GET['state'])) {
        session_name('ITA_SESSION');session_start();
        if (($_COOKIE['fixture_expired'] ?? '')==='1' && isset($_SESSION['ita_pending'])) {$_SESSION['ita_pending']['started']=time()-301;}
        if (($_COOKIE['fixture_store'] ?? '')==='2' && isset($_SESSION['ita_user_id'])) {$_SESSION['ita_store_id']=2;}
        if (($_COOKIE['fixture_introexpired'] ?? '')==='1' && isset($_SESSION['ita_intro'])) {$_SESSION['ita_intro']['started']=time()-1801;}
        if (($_COOKIE['fixture_oldflow'] ?? '')==='1' && isset($_SESSION['ita_user_id'])) {$_SESSION['ita_access_flow_version']=1;}
        header('Content-Type: application/json');
        echo json_encode(['pending'=>isset($_SESSION['ita_pending']),'full'=>isset($_SESSION['ita_user_id']),
            'context'=>$_SESSION['ita_access_context'] ?? null,'csrf'=>$_SESSION['ita_csrf'] ?? null,
            'return_id'=>$_SESSION['ita_asset_return_id'] ?? null,'intro'=>isset($_SESSION['ita_intro']),
            'version'=>$_SESSION['ita_access_flow_version'] ?? null]);
    } else {echo 'Fixture controls only; no database.';}
    exit;
}
define('ITA_CAPABILITIES_ENABLED',($_COOKIE['fixture_caps'] ?? '')==='1');
define('ITA_ACCESS_ENTRY_ENABLED',($_COOKIE['fixture_entry'] ?? '1')!=='0');
class ItaDb {
    public static function configuration(): array {return ['store_id'=>1,'auth_key'=>str_repeat('fixture-only-',4),'allow_local_http'=>true,'ready'=>true];}
    public static function connect(array $config): self {header('X-Fixture-DB-Connected: 1');return new self();}
    public function beginTransaction(): void {}
    public function commit(): void {}
    public function rollBack(): void {}
    private function identity(int $id): ?array {
        $role=[71=>'support_technician',72=>'admin_it',73=>'admin_it',74=>'system_manager',75=>'support_technician',76=>'support_technician',77=>'admin_it'][$id] ?? null;
        return $role && ($_COOKIE['fixture_locked'] ?? '')!=='1'?['id'=>$id,'username'=>'Fixture','fullname'=>'QA <script>unsafe</script>',
            'role'=>$role,'auth_revision'=>4+(int)($_COOKIE['fixture_revision'] ?? 0)]:null;
    }
    public function fetchOne(string $sql,string $types='',array $params=[]): ?array {
        if (str_contains($sql,'FROM ita_login_limits')) {return ['attempts'=>0,'age'=>0];}
        if (str_contains($sql,'FROM dc_users u')) {return $this->identity((int)$params[1]);}
        if (str_starts_with($sql,'SELECT password,password_hash')) {return ['password'=>md5('QA-only-phase18'),'password_hash'=>''];}
        if (str_contains($sql,'FROM ita_user_roles')) {return ['enabled'=>1,'auth_revision'=>4+(int)($_COOKIE['fixture_revision'] ?? 0)];}
        throw new LogicException('Unexpected fixture query');
    }
    public function fetchAll(string $sql,string $types='',array $params=[]): array {
        if (str_starts_with($sql,'SELECT id,username,status')) {
            header('X-Fixture-Credential-Lookup: 1');
            $id=['support'=>71,'admin'=>72,'custom'=>73,'manager'=>74,'zero'=>75,'scope'=>76,'alerts'=>77][$params[1]] ?? 0;
            return $id?[['id'=>$id,'username'=>$params[1],'status'=>1]]:[];
        }
        if (str_contains($sql,'ita_user_scopes')) {return ($_COOKIE['fixture_scopes'] ?? '')==='1'?[]:[['department_id'=>10]];}
        if (str_contains($sql,'ita_user_permissions')) {
            $id=(int)$params[1];$keys=match($id){75=>[],76=>['scope.store'],77=>['alert.read'],73=>['asset.read','asset.note'],default=>ItaPermissions::preset([71=>'support_technician',72=>'admin_it',74=>'system_manager'][$id])};
            return array_map(fn($key)=>['permission_key'=>$key],$keys);
        }
        throw new LogicException('Unexpected fixture list');
    }
    public function execute(string $sql,string $types='',array $params=[]): int {
        if (str_starts_with($sql,'UPDATE dc_users')) {header('X-Fixture-Native-Login: 1');}
        if (str_starts_with($sql,'INSERT INTO ita_audit_logs') && ($_COOKIE['fixture_auditfail'] ?? '')==='1') {throw new RuntimeException('Fixture audit failure');}
        if (!preg_match('/^(INSERT INTO ita_(?:audit_logs|login_limits)|UPDATE (?:dc_users|ita_login_limits)) /',$sql)) {throw new LogicException('Unexpected fixture write');}
        return 1;
    }
}
$bootstrap=file_get_contents(ROOT_PATH.'includes/ita_bootstrap.inc.php');
$list=explode('] as $itaClassFile)',explode('foreach ([',$bootstrap,2)[1],2)[0];
preg_match_all("/'([a-z0-9\/]+)'/",$list,$files);
foreach ($files[1] as $file) {if ($file!=='database/itadb') {require_once ROOT_PATH.'classes/'.$file.'.class.php';}}
header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
(new ItaApplication())->run();
