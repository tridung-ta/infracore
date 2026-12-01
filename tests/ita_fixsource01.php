<?php
/** Native guard and bootstrap checks only; never loads config/session/DB. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__).'/includes/ita_bootstrap.inc.php';
require ROOT_PATH.'classes/dao/userinfo.class.php';
define('U_SITE_STAFF','1');
define('U_SITE_ADMIN','2');
define('U_SITE_FOUNDER','3');
define('S_ENABLED',1);
define('DEFAULT_ADMIN_OP','login');
$source=file_get_contents(ROOT_PATH.'admin.php');
$start=strpos($source,"if (\$op === 'admin') {");
$end=strpos($source,"\nif (PM_HIDE_LEGACY)",$start);
if ($start===false || $end===false || strpos($source,"includes/admin/sessions.inc.php")>$start) {
    throw new RuntimeException('Native guard must follow session loading');
}
$guard=substr($source,$start,$end-$start);
$checks=0;
foreach ([null,'',false] as $invalid) {
    $userInfo=$invalid;$op='admin';eval($guard);
    if ($op!=='login') { throw new RuntimeException('Invalid identity accepted'); }$checks++;
}
foreach (['1'=>false,'2'=>true,'3'=>true,'4'=>false,'8'=>false] as $type=>$allowed) {
    foreach ([0,1] as $status) {
        $userInfo=(new ReflectionClass(UserInfo::class))->newInstanceWithoutConstructor();
        $userInfo->type=(string)$type;$userInfo->status=$status;$op='admin';eval($guard);
        if (($op==='admin')!==($allowed && $status===1)) { throw new RuntimeException('Native role/status guard mismatch'); }$checks++;
    }
}
$userInfo='';$op='ita';eval($guard);
if ($op!=='ita') { throw new RuntimeException('ITA route changed'); }$checks++;
foreach (['listing','paginated','save'] as $method) {
    if (!method_exists(ItaCategoryService::class,$method)) { throw new RuntimeException('Category method missing'); }$checks++;
}
echo "$checks FIXSOURCE01 checks passed; no DB/session/host.\n";
