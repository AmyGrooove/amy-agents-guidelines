# Diagnose Reconnecting

For troubleshooting request `amy_figma_check` with `{"diagnostics":true}`. If MCP cannot start, run `node figwright/runtime.mjs` from the plugin root in the host environment. Missing host data outside Codex leaves installation status unknown.

Read `connection.hop` and `connection.server` from that response. A failed listing leaves file state unknown. For `server-only` check the plugin in the intended file. For `role: conflicted` or `portConflict` verify the listener on 127.0.0.1 (default 3055, override `FIGWRIGHT_PORT`). Retry after leader election. A conflict alone cannot identify the cause or prove the owner is idle.

Only with explicit authorization to stop a stalled Windows leader, use [stop.ps1](../../../figwright/stop.ps1) from the launching plugin with `-TargetPid <listener PID> -Port <port>` for a dry run. Require a clean adapter disconnect and no other Figwright clients. Repeat with `-Stop -Instance <GUID from dry run>`. Respect refusals. Never kill by name or PID alone.

After recovery reconnect the client, require `hop: e2e`, list files again and verify the intended session, page and node before resuming.
