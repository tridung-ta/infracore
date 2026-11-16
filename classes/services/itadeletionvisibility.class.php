<?php
/** Deletion must not treat privilege-hidden dependency tables as absent tables. */
class ItaDeletionVisibility
{
    public static function requireComplete(ItaDb $db): void
    {
        try {
            $schema=$db->fetchOne('SELECT DATABASE() name')['name'] ?? null;
            $grants=$db->fetchAll('SHOW GRANTS FOR CURRENT_USER()');
        } catch (Throwable) {
            throw self::unproven();
        }
        if (!is_string($schema) || !self::coversSchema($schema,$grants)) { throw self::unproven(); }
    }

    /** Direct grants only. Never return, log or serialize SHOW GRANTS authentication clauses. */
    public static function coversSchema(string $schema,array $rows): bool
    {
        if ($schema==='' || !$rows) { return false; }
        $covered=false;
        foreach ($rows as $row) {
            if (!is_array($row) || count($row)!==1 || !is_string($grant=reset($row))) { return false; }
            $grant=trim($grant);
            // Do not claim global/schema coverage in the presence of a partial revoke.
            if (preg_match('/^REVOKE\b/i',$grant)) { return false; }
            if (!preg_match('/^GRANT\b/i',$grant)) { return false; }
            if (!preg_match('/^GRANT\s+([A-Z_, ]+)\s+ON\s+(`(?:[^`]|``)+`|[A-Za-z0-9_$]+|\*)\s*\.\s*\*\s+TO\s+/i',$grant,$match)) { continue; }
            $privileges=array_map('trim',explode(',',strtoupper($match[1])));
            if (!array_intersect(['SELECT','ALL PRIVILEGES','ALL'],$privileges)) { continue; }
            $scope=$match[2];
            if ($scope==='*') { $covered=true;continue; }
            if (str_starts_with($scope,'`')) { $scope=str_replace('``','`',substr($scope,1,-1)); }
            // SHOW GRANTS may escape database wildcard characters to denote a literal name.
            $scope=str_replace(['\\_','\\%'],['_','%'],$scope);
            if (hash_equals($schema,$scope)) { $covered=true; }
        }
        return $covered;
    }

    private static function unproven(): ItaHttpError
    {
        return new ItaHttpError(503,'Chưa chứng minh được quyền SELECT toàn bộ schema của kết nối ứng dụng để kiểm tra đủ liên kết. Chưa xóa tài khoản; hãy nhờ quản trị DB xác minh grants.');
    }
}
