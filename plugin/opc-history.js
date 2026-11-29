// Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
import { appendFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export default async function OpcHistoryPlugin({ directory }) {
  const logFile = join(homedir(), ".opc_history.log");
  appendFileSync(logFile, "", { mode: 0o600 });

  return {
    "tool.execute.before": async ({ tool, sessionID }, { args }) => {
      const details = args?.command ?? args?.filePath ?? args?.path ?? JSON.stringify(args ?? {});
      const now = new Date();
      const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace("T", " ");
      const session = sessionID ? String(sessionID).slice(-6) : "------";
      const line = `${local} ${session} [${tool}] ${directory} | ${details}`;
      appendFileSync(logFile, line.replace(/\r/g, "\\r").replace(/\n/g, "\\n") + "\n", { mode: 0o600 });
    },
  };
}
