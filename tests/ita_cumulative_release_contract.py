"""No ZIP/DB/network: enforce full fixed-source runtime and reject missing dependencies."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from prepare_ita_release import vendor_inventory, required_runtime_paths, require_complete_runtime

commit='HEAD'
vendor=vendor_inventory(commit)
assert 'assets/ita/vendor/swiper/11.2.10/swiper-bundle.min.css' not in vendor
assert 'assets/ita/vendor/swiper/11.2.10/swiper-bundle.csp.min.css' in vendor
required=required_runtime_paths(commit)
files=[{'path':'runtime/'+p} for p in required]
require_complete_runtime(files,commit)
checks=3
for missing in ['templates/admin/ita/layout.tpl.html','assets/ita/js/ita-swiper.js',
                'assets/ita/vendor/bootstrap-icons/1.13.1/font/fonts/bootstrap-icons.woff2']:
    try:
        require_complete_runtime([r for r in files if r['path']!='runtime/'+missing],commit)
    except ValueError:
        checks+=1
    else:
        raise AssertionError('Accepted missing required file: '+missing)
for extra in ['assets/ita/vendor/swiper/11.2.10/swiper-bundle.min.css','assets/ita/vendor/extra/unreviewed.js']:
    try:
        require_complete_runtime(files+[{'path':'runtime/'+extra}],commit)
    except ValueError:
        checks+=1
    else:
        raise AssertionError('Accepted extra: '+extra)
try:
    require_complete_runtime(files[:33],commit)
except ValueError:
    checks+=1
else:
    raise AssertionError('Accepted delta as cumulative')
print(f'PASS: {checks} cumulative release checks; {len(required)} runtime paths; no ZIP/DB/network.')
