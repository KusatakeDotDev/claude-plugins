// SKILL.md は参照ファイルの索引なので、索引と references/ の実体が一致していることを検証する。

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const skillDir = path.resolve(import.meta.dirname, "../skills/write");
const skill = readFileSync(path.join(skillDir, "SKILL.md"), "utf8");

const uniqueSorted = (values: Iterable<string>) => [...new Set(values)].sort();

describe("SKILL.md", () => {
  it("索引のリンクと references/ のファイルが過不足なく一致する", () => {
    const linked = [...skill.matchAll(/\]\(references\/([^)#]+)\)/g)].map((match) => match[1]!);
    assert.deepEqual(uniqueSorted(linked), readdirSync(path.join(skillDir, "references")).sort());
  });
});
