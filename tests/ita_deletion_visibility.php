<?php
/** Grant interpretation only; no database, config or credential access. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
require_once __DIR__.'/../classes/security/itahttperror.class.php';
require_once __DIR__.'/../classes/services/itadeletionvisibility.class.php';
$checks=0;$schema='synthetic_delete_qa';
$cases=[
    [[],false],
    [['GRANT USAGE ON *.* TO `mock`@`localhost`'],false],
    [['GRANT SELECT ON `synthetic_delete_qa`.* TO `mock`@`localhost`'],true],
    [['grant select, insert, update on synthetic_delete_qa.* to mock'],true],
    [['GRANT ALL PRIVILEGES ON `synthetic_delete_qa`.* TO `mock`@`localhost` WITH GRANT OPTION'],true],
    [['GRANT SELECT ON *.* TO `mock`@`localhost`'],true],
    [['GRANT ALL PRIVILEGES ON *.* TO `mock`@`localhost`'],true],
    [['GRANT SELECT ON `other_schema`.* TO `mock`@`localhost`'],false],
    [['GRANT INSERT, UPDATE, DELETE ON `synthetic_delete_qa`.* TO `mock`@`localhost`'],false],
    [['GRANT SELECT ON `synthetic_delete_qa`.`dc_users` TO `mock`@`localhost`'],false],
    [['GRANT SELECT (`id`) ON `synthetic_delete_qa`.* TO `mock`@`localhost`'],false],
    [['GRANT SELECT ON `synthetic%`.* TO `mock`@`localhost`'],false],
    [['GRANT SELECT ON `*`.* TO `mock`@`localhost`'],false],
    [['GRANT `read_role`@`%` TO `mock`@`localhost`'],false],
    [['GRANT SELECT ON *.* TO mock','REVOKE SELECT ON `hidden`.* FROM mock'],false],
    [['REVOKE SELECT ON `hidden`.* FROM mock','GRANT SELECT ON *.* TO mock'],false],
    [['GRANT SELECT ON `synthetic_delete_qa`.* TO mock','REVOKE INSERT ON `other`.* FROM mock'],false],
    [['GRANT SELECT ON `synthetic_delete_qa`.* TO mock','GRANT `read_role`@`%` TO mock'],true],
    [['GRANT SELECT ON `synthetic\\_delete\\_qa`.* TO mock'],true],
    [['GRANT SELECTED ON `synthetic_delete_qa`.* TO mock'],false],
    [['GRANT SELECT ON *.* TO mock','unsupported result'],false],
    [['GRANT SELECT ON *.* TO mock',''],false],
];
foreach ($cases as [$statements,$expected]) {
    $rows=array_map(static fn($statement)=>['grants'=>$statement],$statements);
    if (ItaDeletionVisibility::coversSchema($schema,$rows)!==$expected) { throw new RuntimeException('Grant case failed at #'.$checks); }
    $checks++;
}
foreach ([[],['grant'=>null],['grant'=>123],['a'=>'GRANT SELECT ON *.* TO mock','b'=>'other']] as $badRow) {
    if (ItaDeletionVisibility::coversSchema($schema,[$badRow])) { throw new RuntimeException('Malformed row accepted'); }$checks++;
}
if (ItaDeletionVisibility::coversSchema('',[['grant'=>'GRANT SELECT ON *.* TO mock']])) { throw new RuntimeException('Empty schema accepted'); }$checks++;
if (!ItaDeletionVisibility::coversSchema('db`name',[['grant'=>'GRANT SELECT ON `db``name`.* TO mock']])) { throw new RuntimeException('Escaped identifier rejected'); }$checks++;
echo "$checks deletion visibility grant checks passed; pure strings, no DB.\n";
