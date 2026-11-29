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
      const offset = -now.getTimezoneOffset();
      const local = new Date(now.getTime() + offset * 60000).toISOString().slice(0, -1);
      const pad = (value) => String(value).padStart(2, "0");
      const zone = `${offset >= 0 ? "+" : "-"}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
      const session = sessionID ? String(sessionID).slice(-6) : "------";
      const line = `${local}${zone} ${session} [${tool}] ${directory} | ${details}`;
      appendFileSync(logFile, line.replace(/\r/g, "\\r").replace(/\n/g, "\\n") + "\n", { mode: 0o600 });
    },
  };
}
