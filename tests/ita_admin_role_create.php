<?php
/** Role-mode service with no detailed permission table; no DB or configuration access. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
define('ITA_CAPABILITIES_ENABLED',false);
foreach (['security/itahttperror','security/itainput','dao/itauserobjectinfo','dao/itauserobjects','services/itaauditservice','services/itausercreationservice'] as $file) {
    require_once __DIR__.'/../classes/'.$file.'.class.php';
}
require __DIR__.'/fixtures/ita_user_creation_transport.php';
$checks=0;
function checkRoleCreate(bool $ok,string $label): void { global $checks;if (!$ok)throw new RuntimeException($label);$checks++; }
function denyRoleCreate(callable $f,int $status): void {try {$f();throw new RuntimeException('Expected rejection');}catch(ItaHttpError $e){checkRoleCreate($e->status===$status,'Expected '.$status.' got '.$e->status);}}
function roleCreateActor(string $role='admin_it'): ItaUserObjectInfo {return new ItaUserObjectInfo(['id'=>111,'store_id'=>1,'username'=>'admin','fullname'=>'Admin','role'=>$role,'auth_revision'=>2]);}
function roleCreateInput(string $role='support_technician'): array {return ['username'=>'role-new','fullname'=>'Role fixture','email'=>'role-new@example.invalid','password'=>'fixture-pass','password_confirmation'=>'fixture-pass','role'=>$role,'department_ids'=>$role==='admin_it'?[]:[10],'permissions'=>ItaPermissions::KEYS];}
foreach (['admin_it','system_manager','support_technician'] as $role) {
    $db=new ItaDb();$input=roleCreateInput($role);$dto=(new ItaUserCreationService($db,roleCreateActor()))->create($input);
    checkRoleCreate($db->assignedRole===$role,'Exact selected role persisted');
    checkRoleCreate($db->permissions===[]&&!array_filter($db->writes,fn($sql)=>str_contains($sql,'ita_user_permissions')),'No detailed permission table dependency');
    checkRoleCreate($db->native[800]['status']===1&&$db->native[800]['type']==='1','Active native staff, never native Admin type');
    checkRoleCreate(password_verify($input['password'],$db->native[800]['password_hash']),'Password hash verifies');
    checkRoleCreate($dto===['id'=>800,'username'=>'role-new']&&!str_contains(json_encode($db->audits),$input['password']),'Response and audit contain no credential');
}
foreach (['system_manager','support_technician'] as $role) {
    $db=new ItaDb();denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor($role)))->create(roleCreateInput('admin_it')),403);
    checkRoleCreate(!$db->writes,'Lower roles cannot provision an admin');
}
foreach (['invalid','ADMIN','',null,[]] as $role) {
    $input=roleCreateInput();$input['role']=$role;$db=new ItaDb();
    denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor()))->create($input),422);
    checkRoleCreate(!$db->writes,'Invalid role produces no writes');
}
$db=new ItaDb();$input=roleCreateInput();$input['department_ids']=[];denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor()))->create($input),422);
foreach (['stale','badScope','duplicate'] as $fault) {
    $db=new ItaDb();$db->$fault=true;
    denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor()))->create(roleCreateInput()),$fault==='badScope'?422:($fault==='duplicate'?409:403));
    checkRoleCreate(!$db->native,'Validation fault does not insert native');
}
$db=new ItaDb();$db->currentRole='system_manager';denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor()))->create(roleCreateInput()),403);
foreach (['auditFail','activationFail','commitFail','revokeAfterAudit'] as $fault) {
    $db=new ItaDb();$db->$fault=true;
    denyRoleCreate(fn()=>(new ItaUserCreationService($db,roleCreateActor()))->create(roleCreateInput()),503);
    checkRoleCreate(($db->native[800]['status']??0)===0&&$db->rolled,'Failure leaves synthetic native inactive');
}
echo "$checks role creation checks passed; no capability table or DB.\n";
