import copy,hashlib,importlib.util,json,tempfile,unittest
from pathlib import Path
P=Path(__file__).resolve().parents[1]/'plugins/nuvoros-core'
spec=importlib.util.spec_from_file_location('gate',P/'scripts/check_gate.py');gate=importlib.util.module_from_spec(spec);spec.loader.exec_module(gate)
policy=json.loads((P/'policy/gates.json').read_text(encoding='utf-8'))
def fixture(profile='new-feature'):
    b='baseline-v1';c='a'*40
    def actor(name,role,rev):return {'actor':name,'role':role,'source':'synthetic-test-fixture','at':'2025-01-01T00:00:00Z','revision':rev}
    d={'schema_version':1,'feature_id':'DEMO-1','baseline_revision':b,'commit_sha':c,'profile':profile,'profile_decision':dict(actor('fixture-po','product-owner',b),profile=profile),'stages':{}}
    for g in policy['profiles'][profile]['gates']:
        s=policy['gates'][g];r=b if s['revision_kind']=='baseline' else c
        d['stages'][g]={'revision':r,'baseline_revision':b,'creator':actor('fixture-creator','creator',r),'reviewer':actor('fixture-reviewer',s['review_role'],r),'approval':actor('fixture-approver',s['approval_role'],r),'decision':'approved','blockers':[],'evidence':[{'id':g+'-'+t,'type':t,'status':'pass','source':'synthetic-test-fixture','revision':r} for t in s['evidence_types']]}
    return d
class GateTest(unittest.TestCase):
    def test_all_profiles(self):
        for profile in policy['profiles']:self.assertEqual(gate.check(fixture(profile),policy),[],profile)
    def test_missing_prerequisite(self):
        d=fixture();del d['stages']['G2'];self.assertTrue(gate.check(d,policy,'G6'))
    def test_stale_commit(self):
        d=fixture();d['commit_sha']='b'*40;self.assertTrue(gate.check(d,policy,'G9'))
    def test_stale_baseline(self):
        d=fixture();d['baseline_revision']='new';self.assertTrue(gate.check(d,policy,'G5'))
    def test_self_approval(self):
        d=fixture();d['stages']['G2']['approval']['actor']='fixture-creator';self.assertTrue(gate.check(d,policy,'G2'))
    def test_failed_evidence(self):
        d=fixture();d['stages']['G6']['evidence'][0]['status']='fail';self.assertTrue(gate.check(d,policy,'G6'))
    def test_mandatory_waiver(self):
        d=fixture();d['stages']['G6']['evidence'][0]['status']='not-applicable';self.assertTrue(gate.check(d,policy,'G6'))
    def test_optional_waiver(self):
        d=fixture();s=d['stages']['G5'];e=next(e for e in s['evidence'] if e['type']=='data-design');e.update(status='not-applicable',rationale='fixture: no data changes',applicability_decision=copy.deepcopy(s['approval']));self.assertEqual(gate.check(d,policy,'G5'),[])
    def test_profile_mismatch(self):
        d=fixture();d['profile_decision']['profile']='documentation';self.assertTrue(gate.check(d,policy,'G2'))
    def test_missing_approval(self):
        d=fixture();del d['stages']['G9']['approval'];self.assertTrue(gate.check(d,policy,'G9'))
    def test_wrong_role(self):
        d=fixture();d['stages']['G9']['approval']['role']='developer';self.assertTrue(gate.check(d,policy,'G9'))
    def test_unresolved_blocker(self):
        d=fixture();d['stages']['G7']['blockers']=['critical defect'];self.assertTrue(gate.check(d,policy,'G9'))
    def test_future_date(self):
        d=fixture();d['stages']['G2']['approval']['at']='2999-01-01T00:00:00Z';self.assertTrue(gate.check(d,policy,'G2'))
    def test_hashed_evidence_and_traversal(self):
        d=fixture();e=d['stages']['G0']['evidence'][0]
        with tempfile.TemporaryDirectory() as td:
            f=Path(td)/'evidence.txt';f.write_text('fixture');e.update(path=f.name,sha256=hashlib.sha256(f.read_bytes()).hexdigest());self.assertEqual(gate.check(d,policy,'G0',td),[])
            f.write_text('changed');self.assertTrue(gate.check(d,policy,'G0',td));e['path']='../escape';self.assertTrue(gate.check(d,policy,'G0',td))
    def test_empty_template(self):self.assertTrue(gate.check(json.loads((P/'templates/evidence.json').read_text(encoding='utf-8')),policy,'G2'))
    def test_profile_cannot_authorize_omitted_gate(self):self.assertTrue(gate.check(fixture('documentation'),policy,'G9'))
if __name__=='__main__':unittest.main()
