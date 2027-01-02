"""Offline integrity and two-role isolation checks for CloudIsland delivery."""
from pathlib import Path,PurePosixPath
import argparse,hashlib,json,re,sys,zipfile
MANIFEST="evidence/MANIFEST.json";SOLVER_MANIFEST="evidence/SOLVER_MANIFEST.json"
ROOT_FILES={"README.md","brief.md","RUN.md","RUN-SOLVER.md","PLAYTEST.md","SOURCES.md","ACCEPTANCE_MAP.md","DEVELOPMENT_LOG.md"}
ROLE_DIRS={"starter","reference","grader","evidence"}
SOLVER_FILES={"brief.md","RUN.md","starter/index.html","starter/style.css","starter/ui.js","starter/core.js"}
TEXT_EXT={".md",".txt",".log",".json",".js",".cjs",".html",".css",".py",".svg",".csv"}
EXT=TEXT_EXT|{".png",".webp"}
SECRET=re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-(?:proj-)?[A-Za-z0-9_-]{30,}|cph_[0-9a-f]{40,}|AIza[0-9A-Za-z_-]{30,})")
HOME=re.compile(r"(?i)[a-z]:[/\\]+users[/\\]+[a-z0-9._-]+")
def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(n):
 p=PurePosixPath(n)
 if not n or "\\" in n or p.is_absolute() or p.as_posix()!=n or any(z in ("",".","..") or ":" in z or z.endswith((" ",".")) or any(ord(c)<32 for c in z) or re.match(r"(?i)^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)",z) for z in p.parts):raise ValueError("unsafe path: "+n)
 return n
def allowed(n,kind):
 canonical(n);p=PurePosixPath(n)
 if kind=="solver":return n in SOLVER_FILES
 if p.suffix.lower() not in EXT or any(x.startswith(".") or x in ("node_modules","__pycache__","integration","alternate-private") or x.startswith("negative-") or "profile" in x.lower() for x in p.parts):return False
 return n in ROOT_FILES or (len(p.parts)>1 and p.parts[0] in ROLE_DIRS)
def collect(root,kind):
 root=root.resolve();out={};seen=set()
 for f in sorted(root.rglob("*")):
  if f.is_symlink() or getattr(f,"is_junction",lambda:False)():raise ValueError("link/junction forbidden")
  if f.is_dir():continue
  n=f.relative_to(root).as_posix()
  if not allowed(n,kind) or n.casefold() in seen or not f.resolve().is_relative_to(root) or not f.is_file() or f.stat().st_size>40*1024*1024:raise ValueError("unexpected/dangerous member: "+n)
  seen.add(n.casefold());out[n]=f.read_bytes()
 return out
def missing(files,kind):
 req=set(SOLVER_FILES)
 if kind=="evaluator":req|=ROOT_FILES|{"reference/index.html","reference/style.css","reference/ui.js","reference/core.js","grader/verify.cjs","evidence/verify_delivery.py",SOLVER_MANIFEST,"evidence/INDEPENDENT_GRADE_REFERENCE.json","evidence/INDEPENDENT_GRADE_STARTER.json"}
 return sorted(req-set(files))
def make_manifest(root,kind):
 fs=collect(root,kind)
 if missing(fs,kind):raise ValueError("required files missing: "+", ".join(missing(fs,kind)))
 return{"schema":"cloud-island-delivery-15394-v1","role":kind,"files":[{"path":n,"bytes":len(b),"sha256":sha(b)} for n,b in fs.items() if n!=MANIFEST]}
def scan(n,b):
 if PurePosixPath(n).suffix.lower() not in TEXT_EXT:return []
 s=b.decode("utf-8-sig");errors=[]
 if SECRET.search(s):errors.append("credential-shaped value in "+n)
 if HOME.search(s):errors.append("personal local home path in "+n)
 if n.startswith(("starter/","reference/")) and PurePosixPath(n).suffix.lower() in {".html",".css",".js",".cjs",".svg"}:
  if re.search(r"(?i)(?:https?|wss?)://[a-z0-9]|\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(|\bserviceWorker\s*\.\s*register\s*\(|\bimport\s*\(",s):errors.append("runtime network/remote dependency marker in "+n)
  if n.startswith("starter/") and re.search(r"""(?i)(?:src|href)\s*=\s*['"][^'"]*(?:\.\.[/\\]|(?:reference|grader)[/\\])|(?:require|import)\s*\(\s*['"][^'"]*(?:\.\.[/\\]|(?:reference|grader)[/\\])""",s):errors.append("starter crosses private evaluator role: "+n)
 return errors
def index(m,kind):
 if m.get("schema")!="cloud-island-delivery-15394-v1" or m.get("role")!=kind:raise ValueError("wrong manifest/schema role")
 out={};seen=set()
 for e in m["files"]:
  n=e["path"]
  if n==MANIFEST or not allowed(n,kind) or n.casefold() in seen or type(e["bytes"]) is not int or e["bytes"]<0 or not re.fullmatch("[a-f0-9]{64}",e["sha256"]):raise ValueError("invalid manifest item "+str(n))
  seen.add(n.casefold());out[n]=(e["bytes"],e["sha256"])
 if missing(out,kind):raise ValueError("manifest lacks required files")
 return out
def check(fs,manifest,kind):
 expected=index(manifest,kind);actual={n:(len(b),sha(b)) for n,b in fs.items() if n!=MANIFEST};err=[]
 for n in sorted(set(expected)^set(actual)):err.append("member missing or extra: "+n)
 for n in sorted(set(expected)&set(actual)):
  if expected[n]!=actual[n]:err.append("member SHA/size mismatch: "+n)
 for n,b in fs.items():err+=scan(n,b)
 return err
def check_zip(path,manifest,kind):
 out={};seen=set();total=0
 with zipfile.ZipFile(path) as z:
  for i in z.infolist():
   n=i.filename
   if i.is_dir() or not allowed(n,kind) or n.casefold() in seen or i.flag_bits&1 or i.file_size>40*1024*1024 or ((i.external_attr>>16)&0o170000)==0o120000:raise ValueError("unsafe archive item "+n)
   total+=i.file_size
   if total>160*1024*1024:raise ValueError("archive too large")
   seen.add(n.casefold());out[n]=z.read(i)
 if kind=="evaluator" and (MANIFEST not in out or json.loads(out[MANIFEST])!=manifest):raise ValueError("embedded manifest absent or changed")
 return check(out,manifest,kind)
def audit_roles(ep,sp):
 e=collect(ep,"evaluator");s=collect(sp,"solver");errors=[]
 for n in (SOLVER_FILES-{"RUN.md"}):
  if n not in s or n not in e or e[n]!=s[n]:errors.append("shared member not exact: "+n)
 if s.get("RUN.md")!=e.get("RUN-SOLVER.md"):errors.append("solver RUN not answer-role version")
 for n in ("index.html","style.css","ui.js"):
  if e.get("starter/"+n)!=e.get("reference/"+n):errors.append("presentation-layer divergence: "+n)
 if e.get("starter/core.js")==e.get("reference/core.js"):errors.append("starter contains reference core")
 core=s.get("starter/core.js",b"").decode("utf8")
 if not re.search(r"function\s+initial\s*\([^)]*\)\s*\{[^{}]*return\s+null\s*;",core) or not re.search(r"function\s+step\s*\(\s*state\s*,[^)]*\)\s*\{[^{}]*return\s+state\s*;",core) or not re.search(r"\bTODO\b",core):errors.append("starter does not expose unimplemented stub")
 # The executable grader and actual Node stub/role check are separate evidence.
 return errors
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("root",type=Path);p.add_argument("--kind",choices=("evaluator","solver"),default="evaluator");p.add_argument("--manifest",type=Path);p.add_argument("--zip",type=Path);p.add_argument("--solver",type=Path);a=p.parse_args()
 try:
  fs=collect(a.root,a.kind);m=json.loads((a.manifest or a.root/MANIFEST).read_text("utf-8-sig"));err=check(fs,m,a.kind)
  if a.zip:err+=check_zip(a.zip,m,a.kind)
  if a.solver:err+=audit_roles(a.root,a.solver)
 except (ValueError,TypeError,KeyError,OSError,UnicodeError,zipfile.BadZipFile) as ex:err=["invalid package: "+str(ex)]
 print(json.dumps({"result":"HOLD" if err else "STRUCTURE_PASS","official_acceptance":"NOT_VERIFIED","errors":err},ensure_ascii=False,indent=2))
 sys.exit(bool(err))
