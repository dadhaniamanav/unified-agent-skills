#!/usr/bin/env python3
"""Offline package consistency check; not a Claude runtime or product test."""
import json,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    errors=[];seen=set();skill_total=agent_total=0
    market=json.loads((ROOT/'.claude-plugin/marketplace.json').read_text(encoding='utf-8'))
    for entry in market['plugins']:
        p=(ROOT/entry['source']).resolve()
        if not p.is_relative_to(ROOT) or p.parent!=ROOT/'plugins':errors.append('unsafe plugin path');continue
        manifest=json.loads((p/'.claude-plugin/plugin.json').read_text(encoding='utf-8'))
        name=manifest['name']
        if name in seen or name!=p.name:errors.append('duplicate or mismatched plugin')
        seen.add(name)
        for k in ('name','version'):
            if manifest[k]!=entry[k]:errors.append(f'{name}: {k} mismatch')
        # Domain plugins (uatop-*) carry UATOP rules and enforced guard hooks instead of the
        # specialty reference/template set; their reviewers may run read-only commands (lint,
        # validate), so the Read/Grep/Glob-only rule applies to role plugins.
        domain=entry.get('category')=='domain'
        if domain and not (p/'hooks/hooks.json').is_file():errors.append(f'{name}: domain plugin without hooks/hooks.json')
        skills=list((p/'skills').glob('*/SKILL.md'));agents=list((p/'agents').glob('*.md'))
        if not skills or not agents:errors.append(f'{name}: missing skills/agents')
        for file in skills+agents:
            s=file.read_text(encoding='utf-8');fname=file.parent.name if file.name=='SKILL.md' else file.stem
            if not s.startswith('---\n') or '\n---\n' not in s[4:]:errors.append(f'{file}: frontmatter');continue
            front=s.split('\n---\n',1)[0]
            if f'\nname: {fname}\n' not in front+'\n' or not re.search(r'\ndescription: .+',front):errors.append(f'{file}: missing name or description')
            if re.search(r'\bTODO\b',s):errors.append(f'{file}: unfinished TODO')
            for ref in re.findall(r'`(\.\./\.\./[^`]+)`',s):
                dest=(file.parent/ref).resolve()
                if not dest.is_relative_to(p) or not dest.exists():errors.append(f'{file}: missing/unsafe reference {ref}')
            if not domain and file.parent.name=='agents' and ('reviewer' in fname) and 'tools: Read, Grep, Glob\n' not in front+'\n':errors.append(f'{file}: reviewer not read-only')
        if name=='nuvoros-core':
            policy=json.loads((p/'policy/gates.json').read_text(encoding='utf-8'))
            for profile,cfg in policy['profiles'].items():
                positions={g:i for i,g in enumerate(cfg['gates'])}
                for g,dep in cfg['dependencies'].items():
                    if g not in positions or any(d not in positions or positions[d]>=positions[g] for d in dep):errors.append(f'{profile}: invalid gate dependency')
        elif not domain:
            for rel in ['references/standards.md','references/field-guide.md','references/handoff-contract.md','templates/handoff.json','templates/specialty-output.md']:
                if not (p/rel).is_file():errors.append(f'{name}: missing {rel}')
        skill_total+=len(skills);agent_total+=len(agents)
        print(f'{name} {manifest["version"]}: {len(skills)} skills, {len(agents)} agents')
    actual={p.name for p in (ROOT/'plugins').iterdir() if p.is_dir()}
    if seen!=actual:errors.append('marketplace and actual plugin inventory differ')
    catalog=json.loads((ROOT/'docs/specialty-catalogue.json').read_text(encoding='utf-8'))
    for p in catalog['specialties']:
        root=ROOT/'plugins'/p['plugin']; actual_names={x.parent.name for x in (root/'skills').glob('*/SKILL.md')}
        if actual_names!={s['name'] for s in p['skills']}:errors.append(f'{p["plugin"]}: catalogue mismatch')
        if {a.stem for a in (root/'agents').glob('*.md')}!={p['creator'],p['reviewer']}:errors.append(f'{p["plugin"]}: agent catalogue mismatch')
    for e in errors:print(e,file=sys.stderr)
    print(f'Total {len(seen)} plugins, {skill_total} skills, {agent_total} agents; errors {len(errors)}')
    return 1 if errors else 0
if __name__=='__main__':raise SystemExit(main())
