// SessionStart hook を Claude Code と同じく `node <script>` で起動し、stdin / stdout の JSON を検証する。

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, it } from "node:test";

const script = path.resolve(import.meta.dirname, "../scripts/session-start.ts");

const runHook = (input: unknown) => {
  const result = spawnSync(process.execPath, [script], {
    input: JSON.stringify(input),
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout) as {
    hookSpecificOutput: { hookEventName: string; additionalContext: string };
  };
};

describe("session-start hook", () => {
  it("SessionStart の追加コンテキストを返す", () => {
    const output = runHook({ session_id: "test", cwd: ".", source: "startup" });
    assert.equal(output.hookSpecificOutput.hookEventName, "SessionStart");
    assert.match(output.hookSpecificOutput.additionalContext, /example プラグイン/);
  });

  it("source を追加コンテキストに含める", () => {
    const output = runHook({ session_id: "test", cwd: ".", source: "resume" });
    assert.match(output.hookSpecificOutput.additionalContext, /source: resume/);
  });
});
