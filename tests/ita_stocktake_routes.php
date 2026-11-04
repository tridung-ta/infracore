<?php
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require dirname(__DIR__).'/includes/ita_mode.inc.php';$flags=['enabled'=>true,'legacy_enabled'=>false];$checks=0;
foreach(['stocktake-create','stocktake-record','stocktake-close'] as $act){if(itaRequestDecision('/admin.php',['op'=>'ita','act'=>$act],'POST',$flags)!=='shell')throw new RuntimeException('Approved inventory POST blocked');$checks++;}
foreach(['stocktakes','stocktake','stocktake-items'] as $act){if(itaRequestDecision('/admin.php',['op'=>'ita','act'=>$act],'POST',$flags)!=='denied')throw new RuntimeException('Read-only endpoint accepts POST');$checks++;}
echo $checks." inventory mode-route checks passed; no DB/HTTP execution.\n";
