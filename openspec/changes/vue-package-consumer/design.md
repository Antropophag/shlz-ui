## Context

The user pre-authorized V34 and delegated API choices. Package manifests, packages/vue/src and existing consumer tests determine the supported surface. AGENTS.md requires Vue to remain optional.

## Goals / Non-Goals

Make private installation and component contracts discoverable. Do not expand the public API or infer support beyond tested environments.

## Decisions

Use the existing Vue smoke for external installation, type checking and SSR. Add Select there rather than creating a second project. Keep the framework-free package smoke separate so Vue cannot mask a dependency. Link the packed README to the detailed guide.

## Risks / Trade-offs

Pinned checks sample the peer range. Standalone asset and module checks do not prove application-specific PHP rendering.
