import copy,importlib.util,json,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('check_handoffs',ROOT/'scripts/check_handoffs.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class HandoffTests(unittest.TestCase):
    def setUp(self):
        p=ROOT/'examples/aws-onboarding';self.b=json.loads((p/'baseline.json').read_text(encoding='utf-8'));self.h=json.loads((p/'handoffs.json').read_text(encoding='utf-8'))
    def errors(self):return m.check(self.b,self.h)
    def test_synthetic_coverage(self):self.assertEqual(self.errors(),[])
    def test_missing_specialty(self):self.h.pop();self.assertTrue(self.errors())
    def test_stale_revision(self):self.h[0]['baseline_revision']='old';self.assertTrue(self.errors())
    def test_missing_criterion(self):self.h[0]['criteria'].pop();self.assertTrue(self.errors())
    def test_missing_artifact(self):self.h[0]['criteria'][0]['artifact_ids']=['absent'];self.assertTrue(self.errors())
    def test_fake_approval(self):self.h[0]['human_approval']='approved';self.assertTrue(self.errors())
    def test_fake_pass(self):self.h[0]['verification']['status']='PASS';self.assertTrue(self.errors())
    def test_duplicate_specialty(self):self.h.append(copy.deepcopy(self.h[0]));self.assertTrue(self.errors())
    def test_failed_check(self):self.h[0]['verification']['status']='FAIL';self.assertTrue(self.errors())
    def test_blocked(self):self.h[0]['blockers']=['unknown scope'];self.assertTrue(self.errors())
    def test_unknown_criterion(self):self.h[0]['criteria'][0]['id']='unknown';self.assertTrue(self.errors())
    def test_stale_commit(self):self.b['commit_sha']='a'*40;self.assertTrue(self.errors())
    def test_draft_not_run_valid(self):self.assertTrue(all(h['verification']['status']=='NOT_RUN' for h in self.h));self.assertFalse(self.errors())
    def test_malformed(self):self.h[0]['criteria'][0]['artifact_ids']=[{}];self.assertTrue(self.errors())
if __name__=='__main__':unittest.main()
