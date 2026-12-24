# Third-party notices

WarungAgent's own code is intended for release under the MIT License in
`LICENSE` when Ahmad publishes it.

The following parts come from the official Open Agentic Web repository
`cognizant-ai-labs/agentic-web` at commit
`287d599e180256b79786e30e5a435ef6de88050e` and remain under the
Apache License 2.0:

- `runtime/` — copied unchanged from
  `skills/agentify-website/runtime/`, including its `LICENSE.txt` and
  `README.md`. The runtime README records its nsdeploy origin and local
  edits.
- `site.js` and `assistant.css` — adapted from
  `skills/agentify-website/templates/site.js` and
  `templates/assistant.css` for WarungAgent's greeting, confirmation dialog,
  review details, and palette.
- Generated `bridge/action-bridge.html` and `bridge/agent-manifest.json`,
  plus generated discovery files, are produced by the official
  `skills/agentify-website/scripts/build_network.mjs` from WarungAgent's
  HOCON and manifest.

Apache License 2.0 full text is in `runtime/LICENSE.txt` and in the upstream
repository `LICENSE`. No endorsement by Cognizant AI Lab, nsdeploy, Otari, or
the challenge sponsors is claimed.
