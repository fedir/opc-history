// Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
import { appendFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export default async function OpcHistoryPlugin({ directory }) {
  const logFile = join(homedir(), ".opc_history.log");
  appendFileSync(logFile, "", { mode: 0o600 });

  return {
    "tool.execute.before": async ({ tool }, { args }) => {
      const details = args?.command ?? args?.filePath ?? args?.path ?? JSON.stringify(args ?? {});
      const line = `${new Date().toISOString()} [${tool}] ${directory} | ${details}`;
      appendFileSync(logFile, line.replace(/\r/g, "\\r").replace(/\n/g, "\\n") + "\n", { mode: 0o600 });
    },
  };
}
