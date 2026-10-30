"""Verify fixed-source UI inventory; no application ZIP, extraction, DB or network."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from ita_release_validation import validate_inventory

manifest=json.loads((root/'docs/PHASE14_UI_RUNTIME_ALLOWLIST.json').read_text(encoding='utf-8'))
source=manifest['source_commit']
records={item['path']:item for item in manifest['files']}
validate_inventory(manifest['files'])
checks=1
for path,item in records.items():
    assert path.startswith(('assets/ita/css/','assets/ita/js/','assets/ita/vendor/','templates/admin/ita/'))
    data=subprocess.check_output(['git','-c','safe.directory=D:/InfraCore','show',source+':'+path],cwd=root)
    assert len(data)==item['size_bytes'] and hashlib.sha256(data).hexdigest()==item['sha256'],path
    checks+=2
for name in ['BOOTSTRAP_ICONS','TOM_SELECT','SWIPER','BOOTSTRAP_BUNDLE']:
    dependency=json.loads((root/('docs/PHASE14_'+name+'_MANIFEST.json')).read_text(encoding='utf-8'))
    for item in dependency['files']:
        path=item['path']
        if item.get('runtime',True):
            assert path in records and records[path]['sha256']==item['sha256'],path
        else:
            assert path not in records,path
        checks+=1
assert not subprocess.check_output(['git','-c','safe.directory=D:/InfraCore','diff','--name-only',manifest['base_commit'],source,'--','*.php','.htaccess'],cwd=root)
checks+=1
assert '.tools/' in manifest['excluded_development'] and '.tmp/' in manifest['excluded_development']
checks+=1
print(str(checks)+' fixed-source UI inventory/dependency/FE-only checks passed; no ZIP/DB/network.')
