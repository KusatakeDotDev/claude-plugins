# tech-writing

日本語の技術文書を書くためのプラグインです。文書の種類ごとの指示をスキルが読み込み、書いた文章を textlint の MCP サーバーで検査します。

## 使い方

```sh
claude plugin install tech-writing@kusatake-dot-dev
```

「この機能の Design Doc を書いて」のように頼むと、スキルが自動で使われます。`/tech-writing:write` で明示的に呼び出すこともできます。

利用する環境には、Node.js 22.12 以降と npm が必要です。textlint とルールは、プラグインのインストール時に Claude Code が `package-lock.json` のとおりに取得します。

## 対応する文書

- README
- チュートリアル、ハウツー、リファレンス
- Design Doc、ADR
- 手順書・Runbook、ポストモーテム
- PR の説明、Issue、リリースノート・CHANGELOG

## 構成

```text
plugins/tech-writing/
├── .mcp.json              # textlint の MCP サーバー
├── .textlintrc.json       # 検査するルール
├── package.json           # textlint とルールの依存
├── package-lock.json      # インストール時に使われる（npm 形式が必須）
├── skills/write/
│   ├── SKILL.md           # 進め方、参照ファイルの索引、検査の手順
│   └── references/*.md    # 文書の種類ごとの指示
└── tests/
```

## textlint のルール

| プリセット | 役割 |
|---|---|
| [preset-ai-writing](https://github.com/textlint-ja/textlint-rule-preset-ai-writing) | AI が書きがちな強調、誇張、箇条書きの検出 |
| [preset-ja-technical-writing](https://github.com/textlint-ja/textlint-rule-preset-ja-technical-writing) | 一文の長さ、助詞の重複、冗長な表現などの検出 |

既定値から変えた点は 2 つです。

- `no-mix-dearu-desumasu` は、文体を指定せず混在だけを検出する。既存の「である調」の文書を直すときに、全文が指摘されるのを避けるため
- `ai-tech-writing-guideline` は、文書全体への総評を出さない。個別の指摘と内容が重複するため

`ai-tech-writing-guideline` の指摘は、必須ではなく提案として扱うようスキルで指示しています。preset-ai-writing 1.7.2 では、このルールに `severity: "info"` を設定しても、結果がエラーのまま返るためです。

検査はスキルの指示に沿って Claude が実行します。hook による強制はしていないため、スキルを使わない Markdown の編集には影響しません。

## 文書の種類を追加する

1. `skills/write/references/` にファイルを作る
2. `skills/write/SKILL.md` の表に行を足し、`description` にも種類の名前を加える
3. リポジトリルートで `pnpm run check` を実行する

表とファイルの対応、プラグイン内の文書への textlint は、テストで検証しています。

## 依存を更新する

`plugins/tech-writing` で `npm update` を実行し、`package-lock.json` をコミットします。Claude Code は `pnpm-lock.yaml` を読まないため、このディレクトリでは npm を使います。
