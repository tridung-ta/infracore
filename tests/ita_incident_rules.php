<?php
require_once __DIR__.'/../classes/security/itahttperror.class.php';
require_once __DIR__.'/../classes/security/itainput.class.php';
require_once __DIR__.'/../classes/services/itaincidentrules.class.php';
$count=0;
function check(bool $value): void { global $count; if (!$value) { throw new RuntimeException('Assertion failed'); } $count++; }
function rejects(callable $call,int $status): void {
    try { $call(); } catch (ItaHttpError $error) { check($error->status===$status); return; }
    throw new RuntimeException('Expected rejection');
}
$token=str_repeat('a',32);
check(ItaIncidentRules::token($token)===$token);
foreach (['',str_repeat('a',31),str_repeat('a',33),str_repeat('A',32),[],1,"../asset",'https://example.com'] as $bad) {
    rejects(fn()=>ItaIncidentRules::token($bad),404);
}
$input=['issue'=>'  Máy không khởi động  ','reporter_name'=>'Nhân viên thử','contact'=>'Máy nhánh 123','request_key'=>$token];
$report=ItaIncidentRules::report($input);
check($report['issue']==='Máy không khởi động');
check($report['request_key']===$token);
check(!array_key_exists('asset_id',ItaIncidentRules::report($input+['asset_id'=>999])));
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['issue'=>' '])),422);
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['issue'=>str_repeat('á',2001)])),422);
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['contact'=>str_repeat('a',201)])),422);
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['reporter_name'=>str_repeat('a',101)])),422);
rejects(fn()=>ItaIncidentRules::report($input+['website'=>'spam']),422);
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['issue'=>"bad\0value"])),422);
rejects(fn()=>ItaIncidentRules::report(array_replace($input,['issue'=>"\xff"])),422);
check(ItaIncidentRules::path($token)==='/admin.php?op=ita&act=incident-report#'.$token);
$hash=ItaIncidentRules::fingerprint('127.0.0.1',str_repeat('k',32));
check(strlen($hash)===64 && !str_contains($hash,'127.0.0.1'));
check($hash!==ItaIncidentRules::fingerprint('127.0.0.2',str_repeat('k',32)));
check($hash!==ItaIncidentRules::fingerprint('127.0.0.1',str_repeat('j',32)));
check(ItaIncidentRules::fingerprint('::1',str_repeat('k',32))===ItaIncidentRules::fingerprint('0:0:0:0:0:0:0:1',str_repeat('k',32)));
rejects(fn()=>ItaIncidentRules::fingerprint('127.0.0.1','short'),503);
rejects(fn()=>ItaIncidentRules::fingerprint('spoofed',str_repeat('k',32)),503);
echo "Incident rules: $count checks passed (no DB).\n";
