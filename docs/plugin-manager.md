# Plugin Manager

The Plugin Manager prepares HesabYaar for an enterprise plugin ecosystem
and future marketplace.

## Capabilities (Roadmap)

- Enable / Disable Plugin
- Plugin Dependencies
- Plugin Version
- Plugin Status
- Plugin Health
- Marketplace (curated + private)

## Constraints

- Plugins must declare a manifest describing capabilities, required
  permissions and dependencies.
- Plugins may extend navigation, dashboards, reports, workflows and
  integrations — never the certified accounting engine.
- Plugin execution is sandboxed; RLS is enforced against the current
  user context.
