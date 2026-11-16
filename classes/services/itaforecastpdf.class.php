<?php
/** Pure document renderer. Text only; all image/HTTP/local asset loading is denied. */
class ItaForecastPdf
{
    public static function available(): bool
    {
        return is_file(ROOT_PATH.'classes/ita-pdf/vendor/autoload.php') && extension_loaded('gd') && extension_loaded('mbstring');
    }

    public static function render(array $document,string $title='Dự báo ngân sách CNTT',bool $budget=false): string
    {
        if (!self::available()) {
            throw new ItaHttpError(503,'Chưa sẵn sàng xuất PDF. Cần bộ thư viện PDF và PHP GD/mbstring.');
        }
        require_once ROOT_PATH.'classes/ita-pdf/vendor/autoload.php';
        $directory = self::temporaryDirectory();
        try {
            $http = new class implements \Mpdf\Http\ClientInterface {
                public function sendRequest(\Psr\Http\Message\RequestInterface $request) { throw new RuntimeException('PDF external resource denied'); }
            };
            $local = new class implements \Mpdf\File\LocalContentLoaderInterface {
                public function load($path) { throw new RuntimeException('PDF local asset denied'); }
            };
            $pdf = new \Mpdf\Mpdf(['mode'=>'utf-8','format'=>'A4-L','default_font'=>'dejavusans','default_font_size'=>10,
                'margin_left'=>18,'margin_right'=>18,'margin_top'=>18,'margin_bottom'=>18,'tempDir'=>$directory,
                'whitelistStreamWrappers'=>[],'showImageErrors'=>false,'shrink_tables_to_fit'=>$budget?1:1.4],
                new \Mpdf\Container\SimpleContainer(['httpClient'=>$http,'localContentLoader'=>$local]));
            $pdf->SetTitle($title);
            $pdf->SetAuthor('InfraCore');
            $pdf->SetHTMLFooter('<div style="font-size:8pt;text-align:right">InfraCore | Trang {PAGENO}/{nbpg}</div>');
            $pdf->WriteHTML(self::html($document,$directory,$title,$budget));
            return $pdf->Output('','S');
        } finally {
            self::clean($directory,$directory);
        }
    }

    public static function html(array $document, string $compileDirectory,string $title='Dự báo ngân sách CNTT',bool $budget=false): string
    {
        if ($budget) { return self::budgetHtml($document,$title); }
        $escape=fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $html='<h1>'.$escape($title).'</h1><p>Đơn vị tiền tệ (nếu có): VND. Nguồn số liệu ghi trong bảng.</p><table border="1" cellpadding="5" style="border-collapse:collapse;width:100%;font-size:8pt">';
        foreach ($document as $row) {
            $html.='<tr>';
            foreach ($row as $value) { $html.='<td>'.$escape($value).'</td>'; }
            $html.='</tr>';
        }
        return $html.'</table>';
    }

    /** Formats exact decimal text without converting amounts to floating point. */
    private static function amount(mixed $value): string
    {
        $text=(string)$value;
        if (!preg_match('/^(0|[1-9][0-9]*)\.([0-9]{2})$/D',$text,$parts)) { return $text; }
        return preg_replace('/\B(?=(\d{3})+(?!\d))/',' ',$parts[1]).','.$parts[2];
    }

    /** Budget-only presentation; the other report types retain their existing renderer. */
    private static function budgetHtml(array $rows,string $title): string
    {
        if (($rows[4][0] ?? null)!=='Bộ phận' || count($rows[4])!==6) {
            throw new ItaHttpError(422,'Cấu trúc bảng ngân sách không hợp lệ.');
        }
        $escape=fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $html='<style>body{font-family:dejavusans;font-size:10pt}h1{font-size:19pt;margin:0 0 10pt}h2{font-size:12pt;margin:14pt 0 8pt}table{border-collapse:collapse;width:100%}th,td{padding:7pt;border:0.5pt solid;vertical-align:top}th{text-align:left;font-weight:bold}thead{display:table-header-group}.meta td,.meta th{padding:4pt 7pt}.notes{font-size:9.5pt;line-height:1.4}.money{text-align:right}.totals{width:64%;margin-left:auto;page-break-inside:avoid}.totals td{padding:5pt 7pt}.total td{font-weight:bold;}.notice{font-size:10pt;margin:8pt 0 12pt}</style>';
        $metadata=[['Năm',$rows[0][1]],['Nguồn',$rows[0][5]],['Tính tại',$rows[0][3]],
            $rows[1],$rows[2],[$rows[3][0],$rows[3][1].' → '.$rows[3][2]]];
        $html.='<h1>'.$escape($title).'</h1><table class="meta">';
        foreach (array_chunk($metadata,2) as $pairs) {
            $html.='<tr>';
            foreach ($pairs as $pair) {
                $html.='<th width="15%">'.$escape($pair[0]).'</th><td width="35%">'.$escape($pair[1]).'</td>';
            }
            $html.='</tr>';
        }
        $html.='</table><p class="notice">Đơn vị: VND. Khoản chưa đủ dữ liệu chưa được cộng vào tổng phần đã tính.</p><table><thead><tr>';
        $widths=[14,11,12,12,12,39];
        foreach ($rows[4] as $column=>$label) {
            $html.='<th width="'.$widths[$column].'%">'.$escape($label).'</th>';
        }
        $html.='</tr></thead><tbody>';
        $at=5;
        while (isset($rows[$at]) && count($rows[$at])===6) {
            $html.='<tr>';
            foreach ($rows[$at] as $column=>$value) {
                $class=$column===5?'notes':($column>=2?'money':'');
                $text=$column>=2&&$column<=4?self::amount($value):(string)$value;
                $content=$escape($text);
                if ($column===5) { $content=str_replace(' | ','<br>',$content); }
                $html.='<td class="'.$class.'">'.$content.'</td>';
            }
            $html.='</tr>';$at++;
        }
        $html.='</tbody></table><div style="page-break-inside:avoid"><h2 style="margin-left:36%">Tổng hợp ngân sách</h2><table class="totals">';
        foreach (array_slice($rows,$at) as $row) {
            $isTotal=in_array($row[0],['Tổng phần đã tính (VND)','Tổng ngân sách (VND)'],true);
            $html.='<tr'.($isTotal?' class="total"':'').'><td>'.$escape($row[0]).'</td><td class="money">'.$escape(self::amount($row[1] ?? '')).'</td></tr>';
        }
        return $html.'</table></div>';
    }

    private static function temporaryDirectory(): string
    {
        $path = sys_get_temp_dir().'/infracore-pdf-'.bin2hex(random_bytes(16));
        if (!mkdir($path,0700)) {
            throw new RuntimeException('PDF temporary storage unavailable');
        }
        $root = strtolower(str_replace('\\','/',rtrim(realpath(ROOT_PATH),'/\\'))).'/';
        if (str_starts_with(strtolower(str_replace('\\','/',realpath($path))).'/',$root)) {
            rmdir($path);
            throw new RuntimeException('PDF storage must be outside webroot');
        }
        return $path;
    }

    /** Delete only this call's verified temp tree; never follow links. */
    private static function clean(string $path, string $base): void
    {
        $real = realpath($path);
        $baseReal = realpath($base);
        if ($real===false || $baseReal===false || ($real!==$baseReal && !str_starts_with($real,$baseReal.DIRECTORY_SEPARATOR))) {
            return;
        }
        foreach (scandir($path) ?: [] as $name) {
            if ($name==='.' || $name==='..') continue;
            $child = $path.DIRECTORY_SEPARATOR.$name;
            if (is_dir($child) && !is_link($child)) self::clean($child,$base);
            else @unlink($child);
        }
        @rmdir($path);
    }
}
