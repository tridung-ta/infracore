"""Static-only package contracts. Does not import SQL drivers or execute SQL/browser."""
from pathlib import Path
import hashlib
import json
import re

root=Path(__file__).resolve().parents[1]
folder=root/'docs/sql-manual'
checks=0
def check(ok,label):
    global checks
    if not ok: raise AssertionError(label)
    checks+=1

def statements(text):
    text=text.replace('\r\n','\n')
    parts=[];piece=[];i=0;quote=None
    while i<len(text):
        char=text[i]
        if quote:
            piece.append(char)
            if char=='\\' and i+1<len(text): piece.append(text[i+1]);i+=2;continue
            if char==quote:
                if i+1<len(text) and text[i+1]==quote: piece.append(text[i+1]);i+=2;continue
                quote=None
        elif text.startswith('--',i):
            end=text.find('\n',i)
            if end<0:break
            piece.append('\n');i=end+1;continue
        elif text.startswith('/*',i):
            end=text.find('*/',i+2);check(end>=0,'closed block comment');i=end+2;continue
        elif char in "'\"`":quote=char;piece.append(char)
        elif char==';':
            if ''.join(piece).strip():parts.append(''.join(piece).strip())
            piece=[]
        else:piece.append(char)
        i+=1
    check(quote is None,'balanced SQL quotes')
    if ''.join(piece).strip():parts.append(''.join(piece).strip())
    return parts

sources=json.loads((folder/'source-manifest.json').read_text(encoding='utf-8'))['sources']
definitions={}
for item in sources:
    raw=(root/item['source']).read_bytes()
    # Retain observed byte hash while permitting Git's CRLF/LF checkout conversion only.
    check(hashlib.sha256(raw).hexdigest()==item['sha256'] or hashlib.sha256(raw.replace(b'\r\n',b'\n')).hexdigest()==item['sha256_lf'],'original migration content hash unchanged')
    for statement in statements(raw.decode('utf-8-sig')):
        m=re.match(r'CREATE\s+TABLE\s+`?(\w+)`?',statement,re.I)
        if m: definitions[m.group(1)]=statement
check(len(definitions)==17,'17 original ITA table definitions')
local_ddl=0;host_ddl=0;file_count=0
for group in ['L','H']:
    for p in sorted((folder/group).glob('*.sql')):
        file_count+=1;text=p.read_text(encoding='utf-8')
        check(text.startswith('-- '+('LOCAL ONLY' if group=='L' else 'HOST ONLY')),'environment banner '+p.name)
        check(all(label in text for label in ['A. TRƯỚC','B. LỆNH','C. SAU','D. DÁN']),'four manual stages '+p.name)
        check('DATABASE()' in text,'selected schema checked '+p.name)
        for statement in statements(text):
            check(not re.match(r'(USE|SOURCE|DELIMITER|DROP|TRUNCATE|DELETE)\b',statement,re.I),'no forbidden SQL command '+p.name)
            check(not re.search(r'\bIF\s+NOT\s+EXISTS\b',statement,re.I),'no idempotent DDL bypass '+p.name)
            check(not re.search(r'\b(?:dung_infracore|infracore_local_uat)\b',statement,re.I),'no hardcoded schema in SQL '+p.name)
            if group=='H':
                check(not re.match(r'(INSERT|UPDATE|GRANT|REVOKE|START|BEGIN|ROLLBACK)\b|SET\s+(?:GLOBAL|SESSION)\b',statement,re.I),'host has no local test/write data '+p.name)
            m=re.match(r'CREATE\s+TABLE\s+`?(\w+)`?',statement,re.I)
            if m:
                check(statement==definitions[m.group(1)],'DDL exact copy '+p.name)
                if group=='L':local_ddl+=1
                else:host_ddl+=1
check(local_ddl==17,'local all001–007 tables')
check(host_ddl==5,'host candidate005–007 tables only')
load=(folder/'L/L12-01-load-to-5000.sql').read_text(encoding='utf-8')
check(len(load.encode('utf-8'))<10000,'load file under10KB')
check('BETWEEN 1 AND 4994' in load,'4994 additional assets to total5000')
check('n<=500' in load,'500 PDF-category assets')
check('COMMIT;' in load and '-- COMMIT;' in load,'manual-only commit separated')
browser=(root/'tests/ita_local_uat_browser.js').read_text(encoding='utf-8')
check(all(x in browser for x in ['test-admin','test-manager-a','test-manager-b','test-support']),'new fixture identities')
check('summary.total===6' in browser and 'summary.total===3' in browser,'6/3 explicit fixture contract')
check(all(x in browser for x in ['status()===403','status()===409','CSRF','version','FormData','maxRedirects:0']),'security/version/payload assertions retained')
check('PREPARED ONLY' in browser and 'no request sent' in browser,'browser default fails before requests')
check("password:'<<MAT_KHAU_TEST_GIA>>'" in browser,'browser test password remains placeholder')
for name,placeholder in [
    ('L0-02-tao-ita_local_setup.sql','<<MAT_KHAU_SETUP>>'),
    ('L0-03-tao-ita_local_runtime.sql','<<MAT_KHAU_RUNTIME>>'),
    ('L10-01-native-4-users.sql','<<MAT_KHAU_TEST_GIA_12_64_ASCII>>'),
]:
    check(placeholder in (folder/'L'/name).read_text(encoding='utf-8'),'password placeholder never filled in repository '+name)
check("await p.locator('[data-view=assets]').click()" in browser,'navigate to visible assets panel after login')
for p in folder.rglob('*.md'):
    for block in re.findall(r'```sql\s*\n(.*?)```',p.read_text(encoding='utf-8'),re.S):
        for statement in statements(block):
            check(not re.match(r'(USE|SOURCE|DELIMITER|DROP|TRUNCATE|DELETE)\b',statement,re.I),'markdown SQL has no forbidden command '+p.name)
            check(not re.search(r'\b(?:dung_infracore|infracore_local_uat)\b',statement,re.I),'markdown SQL no hardcoded schema '+p.name)
print(f'PASS: {checks} static package checks; {file_count} SQL files; no SQL/browser/DB executed.')
