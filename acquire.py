from pathlib import Path
import hashlib,json,urllib.request
root=Path(__file__).resolve().parent;ledger=json.loads((root/'SOURCE_LEDGER.json').read_text())
base='https://raw.githubusercontent.com/jiachangliu/OKGLM/'+ledger['upstream_commit']+'/'
for name,item in ledger['files'].items():
 if not name.startswith('sources/upstream/'):continue
 p=root/name
 if not p.exists():
  with urllib.request.urlopen(base+name.removeprefix('sources/upstream/'),timeout=60) as r:body=r.read()
  assert hashlib.sha256(body).hexdigest()==item['sha256'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(body)
 assert hashlib.sha256(p.read_bytes()).hexdigest()==item['sha256'],name
print('Pinned source hashes pass.')
