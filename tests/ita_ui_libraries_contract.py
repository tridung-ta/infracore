"""Pinned UI asset integrity and derived CSS contract; no network/PHP/DB/build."""
import hashlib
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
checks = 0
for name in ['BOOTSTRAP_ICONS', 'TOM_SELECT', 'SWIPER', 'BOOTSTRAP_BUNDLE']:
    manifest = json.loads((root / ('docs/PHASE14_' + name + '_MANIFEST.json')).read_text(encoding='utf-8'))
    assert manifest['published_at'] < '2026-10-16', name + ' release too recent'
    checks += 1
    for item in manifest['files']:
        file = root / item['path']
        assert file.resolve().is_relative_to(root.resolve())
        data = file.read_bytes()
        assert len(data) == item['size'], item['path'] + ' size'
        assert hashlib.sha256(data).hexdigest() == item['sha256'], item['path'] + ' SHA256'
        checks += 3
        if item.get('runtime', True) and file.name != 'LICENSE':
            assert file.suffix in ['.css', '.js', '.woff2'], item['path'] + ' blocked extension'
            checks += 1

vendor = root / 'assets/ita/vendor/swiper/11.2.10'
upstream = (vendor / 'swiper-bundle.min.css').read_bytes()
expected, count = re.subn(rb'@font-face\{font-family:swiper-icons;src:.*?\}', b'', upstream, count=1)
assert upstream.count(b'data:') == 1 and count == 1
assert expected == (vendor / 'swiper-bundle.csp.min.css').read_bytes()
assert b'data:' not in expected
checks += 3
for name in ['login-features.tpl.html', 'quick-guide.tpl.html']:
    markup = (root / 'templates/admin/ita/partials' / name).read_text(encoding='utf-8')
    assert 'swiper-button-next' not in markup and 'swiper-button-prev' not in markup
    assert '<script' not in markup and '<img' not in markup
    checks += 2
print(str(checks) + ' pinned UI asset/derived CSS checks passed; no network/DB/ZIP.')
