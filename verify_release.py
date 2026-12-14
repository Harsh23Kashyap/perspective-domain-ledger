from pathlib import Path
import hashlib,json,subprocess,tempfile,shutil,sys
root=Path(__file__).resolve().parent
subprocess.run([sys.executable,'acquire.py'],cwd=root,check=True)
for manifest in ['FROZEN.json','WEBSITE_RELEASE.json']:
 for name,digest in json.loads((root/manifest).read_text()).items():assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest,name
subprocess.run([sys.executable,'check.py'],cwd=root,check=True)
with tempfile.TemporaryDirectory() as folder:
 folder=Path(folder);shutil.copy(root/'run.py',folder/'run.py');shutil.copytree(root/'sources/upstream',folder/'sources/upstream')
 subprocess.run([sys.executable,'run.py'],cwd=folder,check=True,stdout=subprocess.DEVNULL)
 for name in ['cases.json','summary.json']:assert (folder/'results'/name).read_bytes()==(root/'results'/name).read_bytes(),name
print('Fresh source diagnostic matches both first complete files; all protected hashes pass.')
