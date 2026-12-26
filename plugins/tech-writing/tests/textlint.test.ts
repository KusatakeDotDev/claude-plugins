// .mcp.json の定義どおりに textlint の MCP サーバーを起動し、ルールの効き方を検証する。
// 実行にはプラグインの依存パッケージが必要（リポジトリルートの pnpm install で入る）。

import assert from "node:assert/strict";
import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import { after, before, describe, it } from "node:test";

type Message = { ruleId: string; message: string; line: number };
type LintResult = { messages: Message[]; filePath: string };
type Response = { id: number; result?: any; error?: { message: string } };

const pluginRoot = path.resolve(import.meta.dirname, "..");
const readJson = (file: string) => JSON.parse(readFileSync(path.join(pluginRoot, file), "utf8"));

const [serverName, server] = Object.entries(readJson(".mcp.json").mcpServers)[0] as [
  string,
  { command: string; args: string[] },
];

let child: ChildProcessWithoutNullStreams;
let lastId = 0;
const pending = new Map<number, (response: Response) => void>();

const send = (message: object) =>
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);

const request = async (method: string, params: object) => {
  const id = ++lastId;
  const response = await new Promise<Response>((resolve) => {
    pending.set(id, resolve);
    send({ id, method, params });
  });
  assert.ok(!response.error, response.error?.message);
  return response.result;
};

const callTool = async (name: string, args: object) => {
  const result = await request("tools/call", { name, arguments: args });
  assert.ok(!result.isError, JSON.stringify(result.content));
  return result.structuredContent;
};

const lintText = async (text: string): Promise<Message[]> =>
  (await callTool("lintText", { text, stdinFilename: "draft.md" })).messages;

// ai-tech-writing-guideline は severity の設定が効かず常にエラーで返るため、SKILL.md と同じく提案として除く
const mustFix = (messages: Message[]) =>
  messages.filter((message) => !message.ruleId.endsWith("/ai-tech-writing-guideline"));

const mustFixRules = (messages: Message[]) => mustFix(messages).map((message) => message.ruleId);

describe("textlint MCP サーバー", { timeout: 30_000 }, () => {
  before(async () => {
    assert.ok(
      existsSync(path.join(pluginRoot, "node_modules")),
      "依存パッケージがありません。リポジトリルートで pnpm install を実行してください",
    );
    // 利用者のプロジェクトで起動されるため、プラグインの外を作業ディレクトリにする
    child = spawn(
      server.command,
      server.args.map((arg) => arg.replaceAll("${CLAUDE_PLUGIN_ROOT}", pluginRoot)),
      { cwd: tmpdir() },
    );
    createInterface({ input: child.stdout }).on("line", (line) => {
      const response = JSON.parse(line) as Response;
      pending.get(response.id)?.(response);
      pending.delete(response.id);
    });
    await request("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "tech-writing-test", version: "0.0.0" },
    });
    send({ method: "notifications/initialized" });
  });

  after(() => {
    child?.kill();
  });

  it("SKILL.md の allowed-tools が、実在するツールの名前と一致する", async () => {
    const skill = readFileSync(path.join(pluginRoot, "skills/write/SKILL.md"), "utf8");
    const allowed = /^allowed-tools: (.+)$/m.exec(skill)?.[1]?.split(/,\s*/) ?? [];
    const { tools } = (await request("tools/list", {})) as { tools: { name: string }[] };
    const prefix = `mcp__plugin_${readJson(".claude-plugin/plugin.json").name}_${serverName}__`;
    const available = tools.map((tool) => prefix + tool.name);

    assert.ok(allowed.length > 0);
    assert.deepEqual(allowed.filter((name) => !available.includes(name)), []);
  });

  it("AI が書きがちな表現を指摘する", async () => {
    const rules = mustFixRules(await lintText("# 概要\n\n- **重要**: 革命的な技術です\n"));
    assert.ok(rules.includes("@textlint-ja/ai-writing/no-ai-list-formatting"), rules.join());
    assert.ok(rules.includes("@textlint-ja/ai-writing/no-ai-hype-expressions"), rules.join());
  });

  it("日本語の技術文書として読みにくい文を指摘する", async () => {
    const rules = mustFixRules(await lintText("設定を変更することができます。\n"));
    assert.ok(rules.includes("ja-technical-writing/ja-no-redundant-expression"), rules.join());
  });

  it("である調の文書を受け入れ、文体の混在だけを指摘する", async () => {
    const rule = "ja-technical-writing/no-mix-dearu-desumasu";
    const dearu = "Redis を採用する。追加の学習が不要である。\n";
    assert.deepEqual(mustFixRules(await lintText(dearu)), []);
    assert.ok(mustFixRules(await lintText(`${dearu}\n運用は簡単です。\n`)).includes(rule));
  });

  it("GitHub で使う Alerts と Conventional Comments の記法を受け入れる", async () => {
    const text = [
      "> [!WARNING]",
      "> 既存のトークンは無効になります。",
      "",
      "question (non-blocking): この分岐は、どの場合に通りますか？",
      "",
    ].join("\n");
    assert.deepEqual(mustFixRules(await lintText(text)), []);
  });

  it("このプラグインの文書に、直すべき指摘がない", async () => {
    const filePaths = globSync(["README.md", "skills/**/*.md"], { cwd: pluginRoot }).map((file) =>
      path.join(pluginRoot, file),
    );
    const { results } = (await callTool("lintFile", { filePaths })) as { results: LintResult[] };
    assert.equal(results.length, filePaths.length);
    const errors = results.flatMap(({ filePath, messages }) =>
      mustFix(messages).map(
        (m) => `${path.relative(pluginRoot, filePath)}:${m.line} ${m.ruleId} ${m.message}`,
      ),
    );
    assert.deepEqual(errors, []);
  });
});
