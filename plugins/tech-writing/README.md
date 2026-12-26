# tech-writing

日本語の技術文書を書くためのプラグインです。文書の種類ごとの指示をスキルが読み込み、書いた文章を textlint の MCP サーバーで検査します。

## 使い方

```sh
claude plugin install tech-writing@kusatake-dot-dev
```

「README を書いて」のように頼むと、スキルが自動で使われます。`/tech-writing:write` で明示的に呼び出すこともできます。

利用する環境には、Node.js 22+ と npm が必要です。textlint とルールは、プラグインのインストール時に Claude Code が `package-lock.json` のとおりに取得します。

## 対応する文書

- README
- チュートリアル、ハウツー、リファレンス、解説
- 手順書・Runbook、ポストモーテム
- リリースノート・CHANGELOG
- GitHub の Issue、PR の説明、PR レビューのコメント

Design Doc と ADR は、独立した文書としては扱いません。提案は Issue、決めた経緯は PR の説明、今も効いている理由と制約は解説に書きます。

## textlint のルール

| プリセット | 役割 |
|---|---|
| [preset-ai-writing](https://github.com/textlint-ja/textlint-rule-preset-ai-writing) | AI が書きがちな強調、誇張、箇条書きの検出 |
| [preset-ja-technical-writing](https://github.com/textlint-ja/textlint-rule-preset-ja-technical-writing) | 一文の長さ、助詞の重複、冗長な表現などの検出 |

既定値から変えた点は 3 つです。

- `no-mix-dearu-desumasu` は、文体を指定せず混在だけを検出する。既存の「である調」の文書を直すときに、全文が指摘されるのを避けるため
- `no-exclamation-question-mark` は、全角の「？」を許可する。PR レビューの `question` など、読み手に問いかける文を書けるようにするため
- `ai-tech-writing-guideline` は、文書全体への総評を出さない。個別の指摘と内容が重複するため

`ai-tech-writing-guideline` の指摘は、必須ではなく提案として扱うようスキルで指示しています。preset-ai-writing 1.7.2 では、このルールに `severity: "info"` を設定しても、結果がエラーのまま返るためです。

検査はスキルの指示に沿って Claude が実行します。hook による強制はしていないため、スキルを使わない Markdown の編集には影響しません。

## 開発

プラグインの構成、文書の種類の追加方法、依存の更新方法は [CONTRIBUTING.md](CONTRIBUTING.md) を参照してください。
