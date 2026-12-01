// Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plugin from "../plugin/opc-history.js";

test("appends tool history to one private file, including complete multiline commands", async () => {
  const home = mkdtempSync(join(tmpdir(), "opencode-history-"));
  const originalHome = process.env.HOME;
  const originalTZ = process.env.TZ;
  process.env.HOME = home;
  process.env.TZ = "Pacific/Honolulu";
  try {
    const started = Math.floor(Date.now() / 1000) * 1000;
    const hooks = await plugin({ directory: "/project" });
    await hooks["tool.execute.before"]({ tool: "bash", sessionID: "ses_abc123def456XYZ789" }, { args: { command: "git status\nnpm test" } });
    await hooks["tool.execute.before"]({ tool: "read", sessionID: "ses_other00000000QRS456" }, { args: { filePath: "/project/package.json" } });
    const restarted = await plugin({ directory: "/other" });
    await restarted["tool.execute.before"]({ tool: "grep" }, { args: { pattern: "TODO" } });

    const file = join(home, ".opc_history.log");
    const lines = readFileSync(file, "utf8").trimEnd().split("\n");
    assert.deepEqual(readdirSync(home), [".opc_history.log"]);
    assert.equal(lines.length, 3);
    assert.match(lines[0], /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} XYZ789 \[bash\] \/project \| git status\\nnpm test$/);
    const timestamp = Date.parse(lines[0].slice(0, 19));
    assert.ok(timestamp >= started && timestamp <= Date.now());
    assert.match(lines[1], / QRS456 \[read\]/);
    assert.ok(lines[1].endsWith("[read] /project | /project/package.json"));
    assert.match(lines[2], / ------ \[grep\]/);
    assert.ok(lines[2].endsWith('[grep] /other | {"pattern":"TODO"}'));
    assert.equal(statSync(file).mode & 0o777, 0o600);
  } finally {
    if (originalHome === undefined) delete process.env.HOME;
    else process.env.HOME = originalHome;
    if (originalTZ === undefined) delete process.env.TZ;
    else process.env.TZ = originalTZ;
    rmSync(home, { recursive: true });
  }
});

test("keeps only the newest OPC_HISTORY_SIZE entries when set, and everything otherwise", async () => {
  const home = mkdtempSync(join(tmpdir(), "opencode-history-"));
  const originalHome = process.env.HOME;
  process.env.HOME = home;
  process.env.OPC_HISTORY_SIZE = "3";
  try {
    const file = join(home, ".opc_history.log");
    writeFileSync(file, Array.from({ length: 10 }, (_, i) => `old ${i + 1}\n`).join(""), { mode: 0o600 });
    await plugin({ directory: "/project" });
    assert.equal(readFileSync(file, "utf8"), "old 8\nold 9\nold 10\n");
    assert.equal(statSync(file).mode & 0o777, 0o600);
    delete process.env.OPC_HISTORY_SIZE;
    writeFileSync(file, "a\nb\nc\nd\n");
    await plugin({ directory: "/project" });
    assert.equal(readFileSync(file, "utf8"), "a\nb\nc\nd\n");
  } finally {
    if (originalHome === undefined) delete process.env.HOME;
    else process.env.HOME = originalHome;
    delete process.env.OPC_HISTORY_SIZE;
    rmSync(home, { recursive: true });
  }
});

test("logs only the tools listed in OPC_HISTORY_TOOLS when set, and every tool otherwise", async () => {
  const home = mkdtempSync(join(tmpdir(), "opencode-history-"));
  const originalHome = process.env.HOME;
  process.env.HOME = home;
  process.env.OPC_HISTORY_TOOLS = "bash, Edit";
  try {
    const file = join(home, ".opc_history.log");
    const hooks = await plugin({ directory: "/project" });
    for (const tool of ["bash", "read", "edit", "grep"]) {
      await hooks["tool.execute.before"]({ tool }, { args: { command: tool } });
    }
    assert.deepEqual(readFileSync(file, "utf8").trimEnd().split("\n").map((l) => l.match(/\[(\w+)\]/)[1]), ["bash", "edit"]);
    delete process.env.OPC_HISTORY_TOOLS;
    const all = await plugin({ directory: "/project" });
    await all["tool.execute.before"]({ tool: "read" }, { args: { filePath: "/f" } });
    assert.match(readFileSync(file, "utf8"), /\[read\]/);
  } finally {
    if (originalHome === undefined) delete process.env.HOME;
    else process.env.HOME = originalHome;
    delete process.env.OPC_HISTORY_TOOLS;
    rmSync(home, { recursive: true });
  }
});
