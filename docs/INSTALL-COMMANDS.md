# Install all plugins

In Claude Code, add the marketplace once, then install the domain plugins and the role plugins you need:

```
/plugin marketplace add dadhaniamanav/unified-agent-skills
/plugin install uatop-kit@unified-agent-skills
/plugin install uatop-design-system@unified-agent-skills
/plugin install nuvoros-core@unified-agent-skills
/plugin install nuvoros-product@unified-agent-skills
/plugin install nuvoros-ba@unified-agent-skills
/plugin install nuvoros-design@unified-agent-skills
/plugin install nuvoros-architecture@unified-agent-skills
/plugin install nuvoros-backend@unified-agent-skills
/plugin install nuvoros-frontend@unified-agent-skills
/plugin install nuvoros-database@unified-agent-skills
/plugin install nuvoros-qa@unified-agent-skills
/plugin install nuvoros-security@unified-agent-skills
/plugin install nuvoros-devops@unified-agent-skills
/plugin install nuvoros-ai@unified-agent-skills
/plugin install nuvoros-docs@unified-agent-skills
```
Restart Claude Code or run `/reload-plugins` so the domain plugins' guard hooks load. Verify commands and reviewer tools in the installed client.

## Upgrading from cloudops-kit / cloudops-design-system

The domain plugins were renamed in 0.3.0. Remove the old ones so the guards don't run twice:

```
/plugin marketplace update unified-agent-skills
/plugin uninstall cloudops-kit@unified-agent-skills
/plugin uninstall cloudops-design-system@unified-agent-skills
/plugin install uatop-kit@unified-agent-skills
/plugin install uatop-design-system@unified-agent-skills
```
Skill and agent names changed with them: `cloudops-kit:cloudops-architecture` is now `uatop-kit:uatop-architecture` (likewise `-feature-workflow`, `-security-review`, `-testing`, `-definition-of-done`), the agents `cloudops-architect`, `cloudops-security-auditor` and `cloudops-ui-developer` are `uatop-architect`, `uatop-security-auditor` and `uatop-ui-developer`. Update any `enabledPlugins` entry in a repo's `.claude/settings.json` and any `CLAUDE.md` that names them.
