// marketplace とプラグインの整合性を検証する。
// - marketplace.json の各エントリの source が存在し、plugin.json の name と一致すること
// - `claude plugin validate` が marketplace ルートと plugins/ 以下の全プラグインで通ること
//   （marketplace に掲載しない example なども検証対象に含める）

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

type MarketplaceEntry = { name: string; source: string | Record<string, unknown> };
type Marketplace = { name: string; plugins: MarketplaceEntry[] };
type PluginManifest = { name: string };

const root = path.resolve(import.meta.dirname, "..");
const pluginsDir = path.join(root, "plugins");
const errors: string[] = [];

const readJson = async <T>(file: string): Promise<T> =>
  JSON.parse(await readFile(file, "utf8")) as T;

const marketplace = await readJson<Marketplace>(
  path.join(root, ".claude-plugin", "marketplace.json"),
);

for (const entry of marketplace.plugins) {
  if (typeof entry.source !== "string") continue;
  const pluginRoot = path.join(root, entry.source);
  const manifestPath = path.join(pluginRoot, ".claude-plugin", "plugin.json");
  if (!existsSync(manifestPath)) {
    errors.push(`${entry.name}: ${manifestPath} が見つかりません`);
    continue;
  }
  const manifest = await readJson<PluginManifest>(manifestPath);
  if (manifest.name !== entry.name) {
    errors.push(
      `${entry.name}: marketplace のエントリ名と plugin.json の name (${manifest.name}) が一致しません`,
    );
  }
}

const pluginDirs = (await readdir(pluginsDir, { withFileTypes: true }))
  .filter((dirent) => dirent.isDirectory())
  .map((dirent) => path.join("plugins", dirent.name));

// 掲載プラグインが 0 件だと "Marketplace has no plugins defined" 警告が出るため、その間だけ非 strict にする
const targets = [
  { target: ".", strict: marketplace.plugins.length > 0 },
  ...pluginDirs.map((target) => ({ target, strict: true })),
];

for (const { target, strict } of targets) {
  const args = ["plugin", "validate", ...(strict ? ["--strict"] : []), target];
  console.log(`\n> claude ${args.join(" ")}`);
  const result = spawnSync("claude", args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    errors.push(`claude CLI を実行できません: ${result.error.message}`);
    break;
  }
  if (result.status !== 0) errors.push(`${target}: claude plugin validate が失敗しました`);
}

if (errors.length > 0) {
  console.error(`\n検証に失敗しました:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log("\n検証に成功しました");
