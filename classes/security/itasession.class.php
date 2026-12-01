<?php

class ItaSession
{
    public const ACCESS_FLOW_VERSION = 2;

    public static function completeIntro(int $storeId): void
    {
        if (
            isset($_SESSION['ita_user_id'])
            || isset($_SESSION['ita_access_context'])
            || isset($_SESSION['ita_pending'])
        ) {
            throw new ItaHttpError(
                409,
                'Phiên truy cập đã chuyển bước. Vui lòng tiếp tục hoặc hủy phiên hiện tại.'
            );
        }

        $returnId = $_SESSION['ita_asset_return_id'] ?? null;

        self::clearAccess();

        $_SESSION['ita_intro'] = [
            'store_id' => $storeId,
            'started' => time(),
            'version' => self::ACCESS_FLOW_VERSION
        ];

        if (is_int($returnId) && $returnId > 0) {
            $_SESSION['ita_asset_return_id'] = $returnId;
        }
    }

    public static function introValid(int $storeId): bool
    {
        $intro = $_SESSION['ita_intro'] ?? [];

        return ($intro['store_id'] ?? null) === $storeId
            && ($intro['version'] ?? null) === self::ACCESS_FLOW_VERSION
            && is_int($intro['started'] ?? null)
            && time() >= $intro['started']
            && time() - $intro['started'] < 1800;
    }

    public static function start(array $config): void
    {
        $secure = (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
            || (int) ($_SERVER['SERVER_PORT'] ?? 0) === 443;

        $local = in_array(
            $_SERVER['REMOTE_ADDR'] ?? '',
            ['127.0.0.1', '::1'],
            true
        );

        if (
            !$secure
            && !($local && filter_var($config['allow_local_http'], FILTER_VALIDATE_BOOLEAN))
        ) {
            throw new ItaHttpError(
                400,
                'Vui lòng truy cập bằng HTTPS để đăng nhập.'
            );
        }

        session_name('ITA_SESSION');

        if (!session_start([
            'use_strict_mode' => true,
            'use_only_cookies' => true,
            'cookie_httponly' => true,
            'cookie_secure' => $secure,
            'cookie_samesite' => 'Lax',
            'cookie_lifetime' => 0,
            'cookie_path' => '/'
        ])) {
            throw new RuntimeException('ITA session storage unavailable');
        }

        if (!isset($_SESSION['ita_csrf'])) {
            $_SESSION['ita_csrf'] = bin2hex(random_bytes(32));
        }
    }

    public static function requireCsrf(mixed $token): void
    {
        if (
            !is_string($token)
            || !is_string($_SESSION['ita_csrf'] ?? null)
            || !hash_equals($_SESSION['ita_csrf'], $token)
        ) {
            throw new ItaHttpError(
                403,
                'Phiên thao tác đã hết hạn. Vui lòng tải lại trang.'
            );
        }
    }

    public static function login(ItaUserObjectInfo $user): void
    {
        if (!session_regenerate_id(true)) {
            throw new RuntimeException('ITA session rotation failed');
        }

        $_SESSION = [
            'ita_user_id' => $user->id,
            'ita_store_id' => $user->storeId,
            'ita_revision' => $user->revision,
            'ita_started' => time(),
            'ita_seen' => time(),
            'ita_csrf' => bin2hex(random_bytes(32))
        ];
    }

    public static function valid(ItaUserObjectInfo $user): bool
    {
        return ($_SESSION['ita_store_id'] ?? 0) === $user->storeId
            && ($_SESSION['ita_revision'] ?? 0) === $user->revision
            && time() - ($_SESSION['ita_started'] ?? 0) < 28800
            && time() - ($_SESSION['ita_seen'] ?? 0) < 1800;
    }

    public static function pending(ItaUserObjectInfo $user): void
    {
        if (!self::introValid($user->storeId)) {
            throw new ItaHttpError(
                403,
                'Vui lòng bắt đầu từ trang giới thiệu.'
            );
        }

        $returnId = $_SESSION['ita_asset_return_id'] ?? null;
        $intro = $_SESSION['ita_intro'];

        if (!session_regenerate_id(true)) {
            throw new RuntimeException('ITA pending rotation failed');
        }

        $_SESSION = [
            'ita_pending' => [
                'id' => $user->id,
                'store_id' => $user->storeId,
                'started' => time(),
                'fingerprint' => ItaAccessContext::fingerprint($user),
                'version' => self::ACCESS_FLOW_VERSION
            ],
            'ita_intro' => $intro,
            'ita_csrf' => bin2hex(random_bytes(32))
        ];

        if (is_int($returnId) && $returnId > 0) {
            $_SESSION['ita_asset_return_id'] = $returnId;
        }
    }

    public static function pendingValid(ItaUserObjectInfo $user): bool
    {
        $pending = $_SESSION['ita_pending'] ?? [];

        return ($pending['id'] ?? null) === $user->id
            && ($pending['store_id'] ?? null) === $user->storeId
            && ($pending['version'] ?? null) === self::ACCESS_FLOW_VERSION
            && is_int($pending['started'] ?? null)
            && time() >= $pending['started']
            && time() - $pending['started'] < 300
            && hash_equals(
                ItaAccessContext::fingerprint($user),
                (string) ($pending['fingerprint'] ?? '')
            );
    }

    public static function selectContext(ItaUserObjectInfo $base, string $mode): void
    {
        if (!self::pendingValid($base)) {
            throw new ItaHttpError(
                401,
                'Phiên xác nhận quyền đã hết hạn. Vui lòng đăng nhập lại.'
            );
        }

        if ($mode !== 'assigned' || !ItaAccessContext::hasAccess($base)) {
            throw new ItaHttpError(
                403,
                'Tài khoản chưa có quyền truy cập phù hợp. Liên hệ Admin IT.'
            );
        }

        ItaAccessContext::apply($base, $mode);

        $returnId = $_SESSION['ita_asset_return_id'] ?? null;

        self::login($base);

        $_SESSION['ita_access_context'] = $mode;
        $_SESSION['ita_access_flow_version'] = self::ACCESS_FLOW_VERSION;
        $_SESSION['ita_access_fingerprint'] = ItaAccessContext::fingerprint($base);

        if (is_int($returnId) && $returnId > 0) {
            $_SESSION['ita_asset_return_id'] = $returnId;
        }
    }

    public static function clearAccess(bool $preserveAsset = false): void
    {
        $returnId = $preserveAsset
            ? ($_SESSION['ita_asset_return_id'] ?? null)
            : null;

        if (!session_regenerate_id(true)) {
            throw new RuntimeException('ITA session rotation failed');
        }

        $_SESSION = ['ita_csrf' => bin2hex(random_bytes(32))];

        if (is_int($returnId) && $returnId > 0) {
            $_SESSION['ita_asset_return_id'] = $returnId;
        }
    }

    public static function logout(): void
    {
        $_SESSION = [];

        $cookie = session_get_cookie_params();

        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => '/',
            'secure' => $cookie['secure'],
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        session_destroy();
    }
}