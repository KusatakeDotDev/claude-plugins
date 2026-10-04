// SessionStart hook のサンプル。
// stdin で受け取った hook 入力を読み、追加コンテキストを stdout に JSON で返す。
// Node.js の type stripping で .ts をそのまま実行するため、enum など消去できない構文は使わない。

import { text } from "node:stream/consumers";

type SessionStartInput = {
  session_id: string;
  cwd: string;
  source: "startup" | "resume" | "clear" | "compact";
};

const input = JSON.parse(await text(process.stdin)) as SessionStartInput;

const output = {
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: `example プラグインが有効です（source: ${input.source}）。`,
  },
};

process.stdout.write(JSON.stringify(output));
