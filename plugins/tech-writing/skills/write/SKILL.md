---
name: write
description: 日本語の技術文書を新しく書く、または直すときに使う。対象は README、チュートリアル、ハウツー、リファレンス、Design Doc、ADR、手順書・Runbook、障害の振り返り（ポストモーテム）、リリースノート・CHANGELOG。GitHub で Issue や PR を作るとき、PR をレビューしてコメントするときも、その文章を書くために使う。コード内コメントやコミットメッセージだけを書く作業には使わない。
allowed-tools: mcp__plugin_tech-writing_textlint__lintFile, mcp__plugin_tech-writing_textlint__lintText
---

# 技術文書を書く

次をすべて満たしたら完了とする。

- 下の表で該当するファイルを読み、その指示に沿っている
- コマンド、値、挙動を、コードか実行結果で確かめている
- コミットする文書に、確かめられなかったことや決まっていないことを載せていない。それらは判断事項としてユーザーに示し、後回しにすると決まったものは Issue にする
- textlint の指摘が、残すと決めたものを除いてなくなっている

リポジトリにテンプレートや同種の文書があれば、見出し、文体、用語をそれに合わせる。参照ファイルの指定と食い違うときは、参照ファイルを優先する。ただし見出しは、参照ファイルが既存より優先すると書いている場合を除いて既存の構成のままにし、足りない観点は近い見出しの中に書く。

| 書くもの | 読むファイル |
|---|---|
| Issue、PR の説明、PR レビュー | [references/github.md](references/github.md) |
| README | [references/readme.md](references/readme.md) |
| チュートリアル、ハウツー、リファレンス | [references/user-guide.md](references/user-guide.md) |
| Design Doc（実装前の設計の合意） | [references/design-doc.md](references/design-doc.md) |
| ADR（決定 1 件の記録） | [references/adr.md](references/adr.md) |
| 手順書、Runbook | [references/runbook.md](references/runbook.md) |
| 障害の振り返り、ポストモーテム | [references/postmortem.md](references/postmortem.md) |
| リリースノート、CHANGELOG | [references/release-notes.md](references/release-notes.md) |

## textlint での検査

ファイルは `lintFile` に絶対パスを渡す。Issue や PR の説明のようにファイルにしない文章は、投稿する前に `lintText` へ `stdinFilename: "draft.md"` を付けて渡す。どちらもこのプラグインの `textlint` MCP サーバーのツールである。

- `ruleId` が `ai-tech-writing-guideline` で終わる指摘は、`severity` にかかわらず提案として扱い、文章がよくなる場合だけ採る。ほかの指摘は直して再検査する
- 固有名詞、引用、ログ、画面の文言への指摘と誤検出は、直さずに残し、理由をユーザーに短く伝える。指摘を消すために意味を変えない
- 既存文書の一部だけを直す依頼では、自分が変えた範囲の指摘だけを直す
- リポジトリに独自の textlint 設定があれば、そのリポジトリの textlint を実行し、結果が食い違うときはそちらに従う
- 英語の文書は、日本語向けのルールが合わないため検査しない
- ツールが使えないときは、検査していないことをユーザーに伝える
