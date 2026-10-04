// `claude plugin validate` を marketplace ルートと plugins/ 以下の全プラグインに対して実行する。
// （marketplace に掲載しない example なども検証対象に含める）
// marketplace.json と plugin.json の整合性は tests/marketplace.test.ts で検証する。

import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

type Marketplace = { plugins: unknown[] };

const root = path.resolve(import.meta.dirname, "..");

const marketplace = JSON.parse(
  await readFile(path.join(root, ".claude-plugin", "marketplace.json"), "utf8"),
) as Marketplace;

const pluginDirs = (await readdir(path.join(root, "plugins"), { withFileTypes: true }))
  .filter((dirent) => dirent.isDirectory())
  .map((dirent) => path.join("plugins", dirent.name));

// 掲載プラグインが 0 件だと "Marketplace has no plugins defined" 警告が出るため、その間だけ非 strict にする
const targets = [
  { target: ".", strict: marketplace.plugins.length > 0 },
  ...pluginDirs.map((target) => ({ target, strict: true })),
];

const failures: string[] = [];

for (const { target, strict } of targets) {
  const args = ["plugin", "validate", ...(strict ? ["--strict"] : []), target];
  console.log(`\n> claude ${args.join(" ")}`);
  const result = spawnSync("claude", args, { cwd: root, stdio: "inherit" });
  if (result.error) {
    console.error(`claude CLI を実行できません: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) failures.push(target);
}

if (failures.length > 0) {
  console.error(`\n検証に失敗しました: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("\n検証に成功しました");
