// Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plugin from "../plugin/opc-history.js";

test("appends tool history to one private file, including complete multiline commands", async () => {
  const home = mkdtempSync(join(tmpdir(), "opencode-history-"));
  const originalHome = process.env.HOME;
  process.env.HOME = home;
  try {
    const hooks = await plugin({ directory: "/project" });
    await hooks["tool.execute.before"]({ tool: "bash" }, { args: { command: "git status\nnpm test" } });
    await hooks["tool.execute.before"]({ tool: "read" }, { args: { filePath: "/project/package.json" } });
    const restarted = await plugin({ directory: "/other" });
    await restarted["tool.execute.before"]({ tool: "grep" }, { args: { pattern: "TODO" } });

    const file = join(home, ".opc_history.log");
    const lines = readFileSync(file, "utf8").trimEnd().split("\n");
    assert.deepEqual(readdirSync(home), [".opc_history.log"]);
    assert.equal(lines.length, 3);
    assert.match(lines[0], /^\d{4}-\d{2}-\d{2}T\S+Z \[bash\] \/project \| git status\\nnpm test$/);
    assert.ok(lines[1].endsWith("[read] /project | /project/package.json"));
    assert.ok(lines[2].endsWith('[grep] /other | {"pattern":"TODO"}'));
    assert.equal(statSync(file).mode & 0o777, 0o600);
  } finally {
    if (originalHome === undefined) delete process.env.HOME;
    else process.env.HOME = originalHome;
    rmSync(home, { recursive: true });
  }
});
