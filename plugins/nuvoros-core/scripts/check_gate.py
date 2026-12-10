#!/usr/bin/env python3
"""Offline declared-evidence checker. Does not authenticate sources or authorize actions."""
import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

POLICY = Path(__file__).resolve().parents[1] / 'policy/gates.json'

def check(data, policy, target=None, evidence_root=None):
    errors=[]
    def fail(where, msg): errors.append(f'{where}: {msg}')
    def present(v): return isinstance(v,str) and bool(v.strip())
    def timestamp(v):
        try:
            t=datetime.fromisoformat(v.replace('Z','+00:00'))
            return t.tzinfo is not None and t <= datetime.now(timezone.utc)
        except (ValueError,TypeError,AttributeError): return False
    def actor(record, where, revision, role=None):
        if not isinstance(record,dict): fail(where,'missing actor record'); return None
        for key in ('actor','source'):
            if not present(record.get(key)): fail(where,f'missing {key}')
        if not timestamp(record.get('at')): fail(where,'invalid or future timestamp')
        if record.get('revision') != revision: fail(where,'stale revision')
        if role and record.get('role') != role: fail(where,f'requires declared role {role}')
        return record.get('actor')
    if not isinstance(data,dict): return ['index: expected JSON object']
    if type(data.get('schema_version')) is not int or data['schema_version'] != 1: fail('index','schema_version must be 1')
    for k in ('feature_id','baseline_revision'):
        if not present(data.get(k)): fail('index',f'missing {k}')
    baseline=data.get('baseline_revision'); commit=data.get('commit_sha')
    profile=data.get('profile'); cfg=policy['profiles'].get(profile) if isinstance(profile,str) else None
    if not cfg: return errors+['index: unknown profile']
    actor(data.get('profile_decision'),'profile decision',baseline,'product-owner')
    if data.get('profile_decision',{}).get('profile') != profile: fail('profile decision','profile mismatch')
    if target is not None and target not in cfg['gates']: return errors+[f'{target}: not applicable to selected profile; no approval implied']
    required=set()
    def visit(g):
        if g in required:return
        required.add(g)
        for d in cfg['dependencies'][g]: visit(d)
    for g in ([target] if target else cfg['gates']): visit(g)
    if any(policy['gates'][g]['revision_kind']=='commit' for g in required):
        if not isinstance(commit,str) or not re.fullmatch(r'[0-9a-f]{40}|[0-9a-f]{64}',commit): fail('index','full lowercase commit_sha required')
    stages=data.get('stages')
    if not isinstance(stages,dict): return errors+['index: stages must be an object']
    for g in cfg['gates']:
        if g not in required:continue
        spec=policy['gates'][g]; stage=stages.get(g)
        if not isinstance(stage,dict):fail(g,'missing stage');continue
        revision=baseline if spec['revision_kind']=='baseline' else commit
        if stage.get('baseline_revision')!=baseline:fail(g,'stale baseline')
        if stage.get('revision')!=revision:fail(g,'stale stage revision')
        if stage.get('decision')!='approved':fail(g,'decision is not approved')
        if stage.get('blockers') != []:fail(g,'blockers must be explicitly empty')
        creator=actor(stage.get('creator'),f'{g} creator',revision)
        reviewer=actor(stage.get('reviewer'),f'{g} reviewer',revision,spec['review_role'])
        approver=actor(stage.get('approval'),f'{g} approval',revision,spec['approval_role'])
        if not all(present(x) for x in (creator,reviewer,approver)) or len({x.strip().casefold() for x in (creator,reviewer,approver) if present(x)})!=3:fail(g,'creator, reviewer and approver must be distinct declared identities')
        evidence=stage.get('evidence')
        if not isinstance(evidence,list):fail(g,'evidence must be a list');continue
        seen=set(); types=set()
        for i,item in enumerate(evidence):
            where=f'{g} evidence[{i}]'
            if not isinstance(item,dict):fail(where,'expected object');continue
            eid=item.get('id'); et=item.get('type'); status=item.get('status')
            if not present(eid) or eid in seen:fail(where,'missing or duplicate ID')
            else:seen.add(eid)
            if not isinstance(et,str) or et not in spec['evidence_types']:fail(where,'unknown evidence type');continue
            if et in types:fail(where,'duplicate evidence type')
            types.add(et)
            if not present(item.get('source')):fail(where,'missing source')
            if item.get('revision')!=revision:fail(where,'stale evidence revision')
            if status=='not-applicable':
                if et not in cfg['optional_evidence'].get(g,[]):fail(where,'mandatory evidence cannot be waived')
                if not present(item.get('rationale')):fail(where,'missing applicability rationale')
                actor(item.get('applicability_decision'),where+' applicability',revision,spec['approval_role'])
            elif status!='pass':fail(where,'evidence is not passing')
            if 'path' in item or 'sha256' in item:
                path=item.get('path');digest=item.get('sha256')
                if not present(path) or not isinstance(digest,str) or not re.fullmatch('[0-9a-f]{64}',digest) or evidence_root is None:fail(where,'path, SHA-256 and evidence root required together');continue
                try:
                    root=Path(evidence_root).resolve(strict=True); rel=Path(path)
                    if rel.is_absolute() or '..' in rel.parts:raise ValueError('unsafe path')
                    f=(root/rel).resolve(strict=True)
                    if not f.is_relative_to(root) or not f.is_file():raise ValueError('outside evidence root or not file')
                    h=hashlib.sha256()
                    with f.open('rb') as stream:
                        for chunk in iter(lambda:stream.read(65536),b''):h.update(chunk)
                    if h.hexdigest()!=digest:fail(where,'SHA-256 mismatch')
                except (OSError,ValueError,RuntimeError):fail(where,'unreadable or unsafe evidence file')
        for t in spec['evidence_types']:
            if t not in types:fail(g,f'missing evidence {t}')
    return errors

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('index',type=Path); group=parser.add_mutually_exclusive_group(required=True);group.add_argument('--gate');group.add_argument('--all',action='store_true');parser.add_argument('--evidence-root',type=Path);args=parser.parse_args()
    try:
        data=json.loads(args.index.read_text(encoding='utf-8'));policy=json.loads(POLICY.read_text(encoding='utf-8')); errors=check(data,policy,args.gate,args.evidence_root)
    except (OSError,ValueError,TypeError,AttributeError,KeyError) as exc:
        errors=['invalid or unreadable evidence index/policy: '+type(exc).__name__]
    if errors:
        print('BLOCKED - declared evidence incomplete or invalid');print('\n'.join('- '+e for e in errors));return 2
    print('STRUCTURAL PASS ONLY - verify authenticated actors, trusted sources, CI and release authorization separately.');return 0
if __name__=='__main__':raise SystemExit(main())
