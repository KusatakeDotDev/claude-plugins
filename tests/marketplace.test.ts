// marketplace.json と plugins/ 以下の各プラグインの整合性を検証する。

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

type MarketplaceEntry = {
  name: string;
  source: string | Record<string, unknown>;
  version?: string;
};
type Marketplace = { name: string; plugins: MarketplaceEntry[] };
type PluginManifest = { name: string; version?: string };

const root = path.resolve(import.meta.dirname, "..");

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, "utf8")) as T;
const manifestPath = (pluginRoot: string) =>
  path.join(pluginRoot, ".claude-plugin", "plugin.json");

const marketplace = readJson<Marketplace>(path.join(root, ".claude-plugin", "marketplace.json"));

const pluginNames = readdirSync(path.join(root, "plugins"), { withFileTypes: true })
  .filter((dirent) => dirent.isDirectory())
  .map((dirent) => dirent.name);

describe("marketplace.json", () => {
  it("エントリ名が重複していない", () => {
    const names = marketplace.plugins.map((entry) => entry.name);
    assert.deepEqual(names, [...new Set(names)]);
  });

  for (const entry of marketplace.plugins) {
    if (typeof entry.source !== "string") continue;
    const pluginRoot = path.join(root, entry.source);

    describe(entry.name, () => {
      it("source が plugins/ 以下を指している", () => {
        assert.equal(path.dirname(path.relative(root, pluginRoot)), "plugins");
      });

      it("plugin.json が存在し、name がエントリ名と一致する", () => {
        assert.ok(existsSync(manifestPath(pluginRoot)), `${manifestPath(pluginRoot)} がありません`);
        assert.equal(readJson<PluginManifest>(manifestPath(pluginRoot)).name, entry.name);
      });

      // version がないと commit ごとに更新が届き、タグとも対応しなくなる
      it("version を plugin.json だけに書いている", () => {
        assert.match(
          readJson<PluginManifest>(manifestPath(pluginRoot)).version ?? "",
          /^\d+\.\d+\.\d+$/,
        );
        assert.equal(entry.version, undefined);
      });
    });
  }
});

describe("plugins/", () => {
  for (const name of pluginNames) {
    it(`${name}: plugin.json の name がディレクトリ名と一致する`, () => {
      const file = manifestPath(path.join(root, "plugins", name));
      assert.ok(existsSync(file), `${file} がありません`);
      assert.equal(readJson<PluginManifest>(file).name, name);
    });
  }
});
