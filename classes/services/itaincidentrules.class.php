<?php
/** Validation shared by public intake and authorized triage. No database access. */
class ItaIncidentRules
{
    public static function token(mixed $value): string
    {
        if (!is_string($value) || !preg_match('/^[a-f0-9]{32}$/D', $value)) {
            throw new ItaHttpError(404, 'Tem báo sự cố không hợp lệ hoặc đã thu hồi.');
        }
        return $value;
    }

    public static function report(array $input): array
    {
        $issue = ItaInput::text($input['issue'] ?? '', 2000);
        if ($issue === '') { throw new ItaHttpError(422, 'Vui lòng mô tả sự cố.'); }
        if (ItaInput::text($input['website'] ?? '', 200) !== '') {
            throw new ItaHttpError(422, 'Không thể tiếp nhận yêu cầu này.');
        }
        return ['issue'=>$issue,'reporter_name'=>ItaInput::text($input['reporter_name'] ?? '',100),
            'contact'=>ItaInput::text($input['contact'] ?? '',200),
            'request_key'=>self::token($input['request_key'] ?? null)];
    }

    public static function fingerprint(string $ip, string $key): string
    {
        if (strlen($key)<32 || !filter_var($ip,FILTER_VALIDATE_IP)) {
            throw new ItaHttpError(503,'Chức năng báo sự cố chưa sẵn sàng.');
        }
        return hash_hmac('sha256',inet_pton($ip),$key);
    }

    /** Fixed app path; caller supplies its current origin, never an arbitrary return URL. */
    public static function path(string $token): string
    {
        return '/admin.php?op=ita&act=incident-report#'.self::token($token);
    }
}
