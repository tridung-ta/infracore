<?php
/** Server-only access masks. A context can remove grants, never add them. */
class ItaAccessContext
{
    public const LABELS = ['assigned'=>'Quyền được cấp','admin'=>'Admin IT','manager'=>'Quản lý hệ thống','support'=>'Hỗ trợ kỹ thuật'];

    public static function enabled(): bool
    {
        return defined('ITA_ACCESS_ENTRY_ENABLED') ? ITA_ACCESS_ENTRY_ENABLED === true : getenv('ITA_ACCESS_ENTRY_ENABLED') === '1';
    }

    public static function choices(ItaUserObjectInfo $user): array
    {
        $admin = !array_diff(ItaPermissions::KEYS, $user->permissions);
        $manager = $admin || $user->can('asset.create') || $user->can('assignment.create');
        return ['assigned'=>true,'admin'=>$admin,'manager'=>$manager,'support'=>$user->can('asset.read')];
    }

    public static function hasAccess(ItaUserObjectInfo $user): bool
    {
        return (bool)array_diff($user->permissions,['scope.store']);
    }

    /** Presentation derived from real grants, never a role chosen by the client. */
    public static function summary(ItaUserObjectInfo $user): array
    {
        $groups=['asset.read'=>'Tài sản & hồ sơ thiết bị','assignment.read'=>'Phân bổ & bàn giao',
            'inventory.read'=>'Kiểm kê','incident.read'=>'Báo sự cố','ticket.read'=>'Bảo trì & hỗ trợ','license.read'=>'Phần mềm & giấy phép',
            'dashboard.read'=>'Tổng quan','report.read'=>'Báo cáo','report.maintenance'=>'Báo cáo bảo trì',
            'forecast.read'=>'Dự báo ngân sách','network.read'=>'Hạ tầng mạng','access.manage'=>'Quản trị tài khoản',
            'audit.read'=>'Nhật ký hệ thống','alert.read'=>'Trung tâm cảnh báo','lifecycle.read'=>'Vòng đời tài sản',
            'import.read'=>'Nhập dữ liệu','access.read'=>'Danh sách tài khoản'];
        $features=[];
        foreach ($groups as $key=>$label) { if ($user->can($key)) { $features[]=$label; } }
        return ['label'=>self::choices($user)['admin']?'Admin IT':$user->roleLabel(),
            'features'=>$features,'scope'=>$user->hasGlobalScope()?'Toàn bộ dữ liệu trong đơn vị':
                (count($user->departmentIds)?count($user->departmentIds).' bộ phận được phụ trách':'Chưa được cấp bộ phận phụ trách')];
    }

    public static function apply(ItaUserObjectInfo $user, mixed $mode): ItaUserObjectInfo
    {
        if (!is_string($mode) || !(self::choices($user)[$mode] ?? false) || $user->accessContext !== null) {
            throw new ItaHttpError(403, 'Chế độ truy cập không được cấp cho tài khoản.');
        }
        $mask = match ($mode) {
            'manager'=>ItaPermissions::preset('system_manager'),
            'support'=>ItaPermissions::preset('support_technician'),
            default=>$user->permissions,
        };
        return $user->withContext($mode, array_values(array_intersect($user->permissions, $mask)));
    }

    public static function fingerprint(ItaUserObjectInfo $user): string
    {
        $permissions=$user->permissions;$departments=$user->departmentIds;
        sort($permissions);sort($departments);
        return hash('sha256', json_encode([$user->id,$user->storeId,$user->role,$user->revision,
            $user->capabilitiesEnabled,$permissions,$departments], JSON_THROW_ON_ERROR));
    }

    /** Reapply the same mask to freshly loaded grants; never reload the full actor. */
    public static function refresh(?ItaUserObjectInfo $current, ItaUserObjectInfo $actor): ?ItaUserObjectInfo
    {
        if (!$current || $actor->accessContext === null) { return $current; }
        if (!hash_equals((string)$actor->accessFingerprint,self::fingerprint($current))) {
            throw new ItaHttpError(403,'Quyền hoặc phạm vi đã thay đổi. Hãy đăng nhập lại.');
        }
        return self::apply($current,$actor->accessContext);
    }
}
