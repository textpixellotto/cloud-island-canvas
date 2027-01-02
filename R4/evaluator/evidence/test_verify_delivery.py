import tempfile,unittest,zipfile
from pathlib import Path
from verify_delivery import *
class PackageTests(unittest.TestCase):
 def setUp(self):
  t=tempfile.TemporaryDirectory();self.addCleanup(t.cleanup);self.base=Path(t.name);self.s=self.base/"solver";self.e=self.base/"eval"
  for root in (self.s,self.e):
   (root/"starter").mkdir(parents=True);(root/"brief.md").write_text("Synthetic fixture task")
   (root/"RUN.md").write_text("Synthetic answer guide")
   (root/"starter"/"core.js").write_text("function initial(){ /* TODO */ return null; } function step(state,action){return state;}")
   for n in ("index.html","style.css","ui.js"):(root/"starter"/n).write_text("synthetic shared UI")
  for n in ("reference","grader","evidence"):(self.e/n).mkdir()
  for n in ROOT_FILES-{"brief.md","RUN.md","RUN-SOLVER.md"}:(self.e/n).write_text("Synthetic eval doc")
  (self.e/"RUN-SOLVER.md").write_text("Synthetic answer guide")
  for n in ("index.html","style.css","ui.js"):(self.e/"reference"/n).write_text("synthetic shared UI")
  (self.e/"reference"/"core.js").write_text("synthetic distinct core")
  (self.e/"grader"/"verify.cjs").write_text("synthetic test")
  for n in ("verify_delivery.py","INDEPENDENT_GRADE_REFERENCE.json","INDEPENDENT_GRADE_STARTER.json"):(self.e/"evidence"/n).write_text("synthetic proof file")
  self.sm=make_manifest(self.s,"solver");(self.e/SOLVER_MANIFEST).write_text(json.dumps(self.sm))
  self.em=make_manifest(self.e,"evaluator");(self.e/MANIFEST).write_text(json.dumps(self.em))
 def test_normal_two_roles(self):
  self.assertEqual(check(collect(self.s,"solver"),self.sm,"solver"),[])
  self.assertEqual(check(collect(self.e,"evaluator"),self.em,"evaluator"),[])
  self.assertEqual(audit_roles(self.e,self.s),[])
 def test_starter_role_no_reference(self):
  (self.s/"reference").mkdir();(self.s/"reference"/"core.js").write_text("wrong role")
  with self.assertRaises(ValueError):collect(self.s,"solver")
 def test_wrong_answer_copied(self):
  (self.s/"starter/core.js").write_bytes((self.e/"reference/core.js").read_bytes());self.assertTrue(audit_roles(self.e,self.s))
 def test_tampered_hash(self):
  (self.e/"reference/core.js").write_text("changed");self.assertTrue(check(collect(self.e,"evaluator"),self.em,"evaluator"))
 def test_remote_runtime(self):
  (self.e/"reference/ui.js").write_text("fetch('https://example.invalid')");self.assertTrue(any("network" in e for e in check(collect(self.e,"evaluator"),make_manifest(self.e,"evaluator"),"evaluator")))
 def test_personal_home_detected_without_print(self):
  fake="C:"+"/Users/"+"mock-username";(self.e/"evidence"/"sample.log").write_text(fake)
  errs=check(collect(self.e,"evaluator"),make_manifest(self.e,"evaluator"),"evaluator");self.assertTrue(any("home path" in x for x in errs));self.assertNotIn(fake,str(errs))
 def test_credential_detection(self):
  fake="ghp_"+"X"*32;(self.e/"evidence"/"sample.log").write_text(fake)
  errs=check(collect(self.e,"evaluator"),make_manifest(self.e,"evaluator"),"evaluator");self.assertTrue(any("credential" in x for x in errs));self.assertNotIn(fake,str(errs))
 def test_archive_traversal(self):
  z=self.base/"bad.zip"
  with zipfile.ZipFile(z,"w") as f:f.writestr("../file.txt","bad")
  with self.assertRaises(ValueError):check_zip(z,self.sm,"solver")
 def test_case_duplicate_archive(self):
  z=self.base/"bad.zip"
  with zipfile.ZipFile(z,"w") as f:f.writestr("brief.md","a");f.writestr("Brief.md","b")
  with self.assertRaises(ValueError):check_zip(z,self.sm,"solver")
 def test_archive_matching(self):
  z=self.base/"e.zip"
  with zipfile.ZipFile(z,"w") as f:
   for n,b in collect(self.e,"evaluator").items():f.writestr(n,b)
  self.assertEqual(check_zip(z,self.em,"evaluator"),[])
if __name__=="__main__":unittest.main()
