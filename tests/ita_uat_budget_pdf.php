<?php
/** Synthetic rendering only. No connection, configuration or persistent data. */
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
require dirname(__DIR__).'/includes/ita_bootstrap.inc.php';
$output=dirname(__DIR__).'/artifacts/ita-budget-pdf-20261116';
if (!is_dir($output)) { mkdir($output,0700,true); }
$document=json_decode(file_get_contents(ROOT_PATH.'assets/ita/mock/forecast.json'),true,32,JSON_THROW_ON_ERROR);
$document['saved']=true;$document['as_of']='2026-11-16T14:34:49+07:00';
$template=$document['rows'][0];$checks=0;
foreach (['budget-short'=>6,'budget-long'=>35] as $name=>$count) {
    $document['rows']=[];
    for ($index=0;$index<$count;$index++) {
        $row=$template;
        $row['department_name']='Bộ phận kiểm thử';$row['category_name']='Thiết bị demo '.($index+1);
        $row['replacement']=null;$row['maintenance']=$index===0?'7000000.00':null;
        $row['growth']=$index===0?'40000000.00':null;
        $row['issues']=['Thiếu dữ liệu đánh giá thay thế','Cần bổ sung đơn giá hoặc định mức để hoàn thiện dự toán'];
        $row['inputs']=['price'=>'20000000.00','units_per_person'=>'1','headcount'=>2,'maintenance_percent'=>'5'];
        $row['asset_count']=7;$row['replacement_count']=3;$row['growth_quantity']=2;$row['history_count']=0;
        $document['rows'][]=$row;
    }
    $document['summary']=['replacement'=>'0.00','maintenance'=>'7000000.00','growth'=>'40000000.00',
        'subtotal'=>'47000000.00','contingency'=>'4700000.00','total'=>'51700000.00','complete'=>false];
    $rows=ItaForecastExport::table($document);$html=ItaForecastPdf::html($rows,'unused','Dự báo ngân sách CNTT',true);
    foreach (['<thead>','page-break-inside:avoid','Snapshot đã lưu','51 700 000,00','14:34:49'] as $expected) {
        if (!str_contains($html,$expected)) { throw new RuntimeException('Missing '.$expected); }$checks++;
    }
    if (substr_count($html,'<th width=')!==12) { throw new RuntimeException('Metadata/header width count'); }$checks++;
    $escaped=$rows;$escaped[5][0]='<img src="file:///private">';
    if (str_contains(ItaForecastPdf::html($escaped,'unused','Test',true),'<img')) { throw new RuntimeException('Unsafe HTML'); }$checks++;
    $bytes=ItaForecastExport::render($document,'pdf');
    if (!str_starts_with($bytes,'%PDF-')) { throw new RuntimeException('Invalid PDF'); }$checks++;
    file_put_contents($output.'/'.$name.'.pdf',$bytes);
}
foreach (['inventory'=>'Tồn kho','maintenance'=>'Sắp bảo trì'] as $name=>$label) {
    $rows=[['Báo cáo',$label,'Nguồn','Số liệu hiện tại'],['Mã','Thiết bị','Bộ phận','Tình trạng']];
    for ($index=1;$index<=4;$index++) { $rows[]=['DEMO-'.$index,'Thiết bị kiểm thử '.$index,'Bộ phận kiểm thử','Đang sử dụng']; }
    $html=ItaForecastPdf::html($rows,'unused','Báo cáo hạ tầng CNTT');
    if (str_contains($html,'Tổng hợp ngân sách')||!str_contains($html,$label)) { throw new RuntimeException('Generic layout changed'); }$checks++;
    $bytes=ItaForecastPdf::render($rows,'Báo cáo hạ tầng CNTT');
    if (!str_starts_with($bytes,'%PDF-')) { throw new RuntimeException('Generic PDF'); }$checks++;
    file_put_contents($output.'/'.$name.'.pdf',$bytes);
}
echo "$checks PDF checks passed; 4 synthetic PDFs; no DB/host.\n";
