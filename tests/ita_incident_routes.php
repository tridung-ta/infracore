<?php
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
define('ROOT_PATH',dirname(__DIR__).'/');require ROOT_PATH.'includes/ita_bootstrap.inc.php';require ROOT_PATH.'includes/ita_mode.inc.php';
$count=0;function routeCheck(bool $ok):void{global $count;if(!$ok)throw new RuntimeException('Route assertion');$count++;}
$flags=['enabled'=>true,'legacy_enabled'=>false];
foreach(['incident-report','incident-label','incident-triage'] as $action)routeCheck(itaRequestDecision('/admin.php',['op'=>'ita','act'=>$action],'POST',$flags)==='shell');
routeCheck(itaRequestDecision('/admin.php',['op'=>'ita','act'=>'incidents'],'POST',$flags)==='denied');
$app=new ItaApplication();$method=new ReflectionMethod($app,'incidentPublic');
$enabled=getenv('ITA_INCIDENT_ENABLED');$key=getenv('ITA_INCIDENT_HMAC_KEY');
$_SESSION=['ita_csrf'=>'synthetic-csrf'];$_SERVER['HTTP_HOST']='infracore.test';
function rejectRoute(ReflectionMethod $method,ItaApplication $app,int $status):void{try{$method->invoke($app);}catch(ItaHttpError $e){routeCheck($e->status===$status);return;}throw new RuntimeException('Expected deny before DB');}
try{
 putenv('ITA_INCIDENT_ENABLED=0');$_SERVER['REQUEST_METHOD']='POST';rejectRoute($method,$app,503);
 putenv('ITA_INCIDENT_ENABLED=1');putenv('ITA_INCIDENT_HMAC_KEY='.str_repeat('k',32));
 $_SERVER['REQUEST_METHOD']='DELETE';rejectRoute($method,$app,405);
 $_SERVER['REQUEST_METHOD']='POST';$_SERVER['HTTP_X_CSRF_TOKEN']='wrong';rejectRoute($method,$app,403);
 $_SERVER['HTTP_X_CSRF_TOKEN']='synthetic-csrf';$_SERVER['HTTP_ORIGIN']='https://evil.example';rejectRoute($method,$app,403);
 putenv('ITA_INCIDENT_HMAC_KEY=short');rejectRoute($method,$app,503);
}finally{putenv($enabled===false?'ITA_INCIDENT_ENABLED':'ITA_INCIDENT_ENABLED='.$enabled);putenv($key===false?'ITA_INCIDENT_HMAC_KEY':'ITA_INCIDENT_HMAC_KEY='.$key);}
echo "Incident route/CSRF/Origin fail-closed: $count checks passed (no DB).\n";
