// Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export default async function OpcHistoryPlugin({ directory }) {
  const logFile = join(homedir(), ".opc_history.log");
  appendFileSync(logFile, "", { mode: 0o600 });

  // Unlimited unless OPC_HISTORY_SIZE is set; then keep the newest entries (trimmed once, at load).
  const maxLines = Number(process.env.OPC_HISTORY_SIZE);
  try {
    const lines = maxLines > 0 ? readFileSync(logFile, "utf8").split("\n").filter(Boolean) : [];
    if (lines.length > maxLines) writeFileSync(logFile, lines.slice(-maxLines).join("\n") + "\n");
  } catch {}

  // Every tool is logged unless OPC_HISTORY_TOOLS lists some (comma-separated, e.g. "bash,edit").
  const only = (process.env.OPC_HISTORY_TOOLS ?? "").split(",").map((name) => name.trim().toLowerCase()).filter(Boolean);

  return {
    "tool.execute.before": async ({ tool, sessionID }, { args }) => {
      if (only.length && !only.includes(String(tool).toLowerCase())) return;
      const details = args?.command ?? args?.filePath ?? args?.path ?? JSON.stringify(args ?? {});
      const now = new Date();
      const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace("T", " ");
      const session = sessionID ? String(sessionID).slice(-6) : "------";
      const line = `${local} ${session} [${tool}] ${directory} | ${details}`;
      appendFileSync(logFile, line.replace(/\r/g, "\\r").replace(/\n/g, "\\n") + "\n", { mode: 0o600 });
    },
  };
}
