---
name: write
description: 日本語の技術文書を新しく書く、または直すときに使う。対象は README、チュートリアル、ハウツー、リファレンス、仕組みや設計理由の解説、手順書・Runbook、障害の振り返り（ポストモーテム）、リリースノート・CHANGELOG。設計を提案するとき、決定を記録するとき、GitHub で Issue や PR を作るとき、PR をレビューしてコメントするときも、その文章を書くために使う。コード内コメントやコミットメッセージだけを書く作業には使わない。
allowed-tools: mcp__plugin_tech-writing_textlint__lintFile, mcp__plugin_tech-writing_textlint__lintText
---

# 技術文書を書く

次をすべて満たしたら完了とする。

- 該当する参照ファイルを読み、その指示に沿っている
- コマンド、値、挙動を、コードか実行結果で確かめている
- コミットする文書に、確かめられなかったことや決まっていないことを載せていない。それらは判断事項としてユーザーに示し、後回しにすると決まったものは Issue にする
- 同じ情報を 2 か所に書かず、正式な置き場所へリンクしている
- textlint の指摘が、残すと決めたものを除いてなくなっている

リポジトリに執筆ガイドがあれば、それを最優先する。ガイドに定めがないことは参照ファイルに従い、見出し、文体、用語は、既存のテンプレートや同種の文書に合わせる。足りない観点は、見出しを増やさず、近い見出しの中に書く。

設計や決定に関することは、次の場所に書く。リポジトリに決まった置き場所があれば、そちらに従う。

| 内容 | 置き場所 |
|---|---|
| 検討中の提案 | Issue |
| 決めた経緯と、選ばなかった案 | PR の説明 |
| 今も効いている理由と制約 | 解説 |
| 採用しないと決めたこと | 理由を添えて閉じる Issue |

次の表から、書くものに合うファイルを読む。

| 書くもの | 読むファイル |
|---|---|
| Issue、PR の説明、PR レビュー | [references/github.md](references/github.md) |
| README | [references/readme.md](references/readme.md) |
| チュートリアル、ハウツー、リファレンス、解説 | [references/user-guide.md](references/user-guide.md) |
| 手順書、Runbook | [references/runbook.md](references/runbook.md) |
| 障害の振り返り、ポストモーテム | [references/postmortem.md](references/postmortem.md) |
| リリースノート、CHANGELOG | [references/release-notes.md](references/release-notes.md) |

## textlint での検査

ファイルは `lintFile` に絶対パスを渡す。ファイルにしない文章は、投稿する前に `lintText` へ `stdinFilename: "draft.md"` を付けて渡す。どちらもこのプラグインの `textlint` MCP サーバーのツールである。

- `ruleId` が `ai-tech-writing-guideline` で終わる指摘は、`severity` にかかわらず提案として扱い、文章がよくなる場合だけ採る。ほかの指摘は直して再検査する
- 原文のまま残すべき箇所への指摘と誤検出は、直さずに残し、理由をユーザーに短く伝える。指摘を消すために意味を変えない
- 既存文書の一部だけを直す依頼では、自分が変えた範囲の指摘だけを直す
- リポジトリに独自の textlint 設定があれば、そのリポジトリの textlint を実行し、結果が食い違うときはそちらに従う
- 英語の文書は、日本語向けのルールが合わないため検査しない
- ツールが使えないときは、検査していないことをユーザーに伝える
