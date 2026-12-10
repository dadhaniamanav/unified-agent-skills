#!/usr/bin/env python3
"""Validate declared cross-specialty handoffs against a feature baseline. No approval implied."""
import argparse,json,re,sys
from pathlib import Path
SPECIALTIES=set('product ba design architecture backend frontend database qa security devops ai docs'.split())

def text(x):return isinstance(x,str) and bool(x.strip())
def check(baseline,handoffs):
    errors=[]
    if not isinstance(baseline,dict) or not isinstance(handoffs,list):return ['expected baseline object and handoff array']
    fid,rev=baseline.get('feature_id'),baseline.get('baseline_revision')
    if not text(fid) or not text(rev):errors.append('baseline needs feature_id and baseline_revision')
    criteria=baseline.get('criteria'); required=baseline.get('required_specialties')
    if not isinstance(criteria,list) or not criteria or any(not text(c) for c in criteria):return errors+['baseline criteria must be nonempty string list']
    if len(set(criteria))!=len(criteria):errors.append('duplicate baseline criterion')
    if not isinstance(required,dict) or not required:return errors+['required_specialties must map roles to criteria']
    for role,ids in required.items():
        if role not in SPECIALTIES or not isinstance(ids,list) or not ids or any(not text(i) or i not in criteria for i in ids):errors.append(f'invalid scope for {role}')
    seen=set()
    for h in handoffs:
        if not isinstance(h,dict):errors.append('invalid handoff');continue
        role=h.get('specialty'); label=str(role)
        if not isinstance(role,str) or role not in SPECIALTIES:errors.append('unknown specialty');continue
        if role in seen:errors.append(f'{label}: duplicate specialty')
        seen.add(role)
        if h.get('schema_version')!=1 or h.get('feature_id')!=fid or h.get('baseline_revision')!=rev:errors.append(f'{label}: schema or baseline mismatch')
        if h.get('status') not in ('draft','ready-for-review','blocked'):errors.append(f'{label}: invalid status')
        if h.get('status')=='blocked':errors.append(f'{label}: blocked handoff')
        if h.get('human_approval')!='pending':errors.append(f'{label}: handoff cannot assert human approval')
        if h.get('blockers')!=[]:errors.append(f'{label}: unresolved blockers or malformed list')
        if not isinstance(h.get('source_refs'),list) or not h['source_refs'] or not all(text(s) for s in h['source_refs']):errors.append(f'{label}: missing source references')
        commit=h.get('commit_sha')
        if commit is not None and (not isinstance(commit,str) or not re.fullmatch(r'[0-9a-f]{40}|[0-9a-f]{64}',commit)):errors.append(f'{label}: invalid commit SHA')
        expected=baseline.get('commit_sha')
        if expected and commit!=expected and role in {'backend','frontend','database','qa','security','devops','ai'}:errors.append(f'{label}: stale or missing commit')
        a=h.get('artifacts'); artifact_ids=set()
        if not isinstance(a,list) or not a:errors.append(f'{label}: missing artifacts')
        else:
            for item in a:
                if not isinstance(item,dict) or not all(text(item.get(k)) for k in ('id','ref','revision')):errors.append(f'{label}: invalid artifact');continue
                if item['id'] in artifact_ids:errors.append(f'{label}: duplicate artifact ID')
                artifact_ids.add(item['id'])
        rows=h.get('criteria'); covered=set()
        if not isinstance(rows,list):errors.append(f'{label}: missing criterion rows');continue
        for row in rows:
            if not isinstance(row,dict) or not isinstance(row.get('id'),str) or row['id'] not in criteria:errors.append(f'{label}: unknown criterion');continue
            cid=row['id']
            if cid in covered:errors.append(f'{label}: duplicate criterion {cid}')
            covered.add(cid)
            refs=row.get('artifact_ids')
            if not isinstance(refs,list) or not refs or any(not isinstance(i,str) or i not in artifact_ids for i in refs):errors.append(f'{label}: {cid} missing artifact link')
            if row.get('status')!='covered':errors.append(f'{label}: {cid} has gap or unknown')
        scope=required.get(role,[])
        if isinstance(scope,list):
            for cid in scope:
                if isinstance(cid,str) and cid not in covered:errors.append(f'{label}: missing criterion {cid}')
        v=h.get('verification')
        if not isinstance(v,dict) or v.get('status') not in ('PASS','FAIL','NOT_RUN','BLOCKED') or not isinstance(v.get('sources'),list):errors.append(f'{label}: invalid verification')
        elif v['status']=='PASS' and (not v['sources'] or not all(text(i) for i in v['sources'])):errors.append(f'{label}: PASS requires evidence')
        elif v['status'] in ('FAIL','BLOCKED'):errors.append(f'{label}: verification not passing')
    for role in required:
        if role not in seen:errors.append(f'missing specialty {role}')
    return errors

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('baseline',type=Path);p.add_argument('handoffs',type=Path);a=p.parse_args()
    try:e=check(json.loads(a.baseline.read_text(encoding='utf-8')),json.loads(a.handoffs.read_text(encoding='utf-8')))
    except (OSError,ValueError,TypeError,KeyError) as ex:e=['invalid inputs: '+type(ex).__name__]
    if e:print('BLOCKED - '+ '\n- '.join(e));return 2
    print('STRUCTURAL COVERAGE ONLY - no gate, test or approval is authenticated; NOT_RUN remains NOT_RUN.');return 0
if __name__=='__main__':raise SystemExit(main())
