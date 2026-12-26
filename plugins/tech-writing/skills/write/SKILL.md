---
name: write
description: 日本語の技術文書を新しく書く、または直すときに使う。対象は README、チュートリアル、ハウツー、リファレンス、Design Doc、ADR、手順書・Runbook、障害の振り返り（ポストモーテム）、PR の説明、Issue、リリースノート・CHANGELOG。「README を書いて」「設計をまとめて」「ADR に残して」「PR の説明を書いて」「この文書を読みやすくして」などの依頼で使う。コード内コメントやコミットメッセージだけを書く作業には使わない。
allowed-tools: mcp__plugin_tech-writing_textlint__lintFile, mcp__plugin_tech-writing_textlint__lintText
---

# 技術文書を書く

## 進め方

1. 読み手と、読み終えた読み手ができるようになることを決める。依頼や既存の文書から判断できないときだけ、ユーザーに確認する
2. 下の表から参照ファイルを選び、書き始める前に読む
3. 事実を集める。コマンド、設定値、バージョン、挙動は、コードや実行結果で確かめる
4. 書く。同じリポジトリにテンプレートや同種の文書があれば、その構成、文体、用語を参照ファイルより優先する
5. textlint で検査し、指摘を直す

## 参照ファイル

| 書くもの | 読むファイル |
|---|---|
| README | [references/readme.md](references/readme.md) |
| チュートリアル、ハウツー、リファレンス | [references/user-guide.md](references/user-guide.md) |
| Design Doc（実装前の設計の合意） | [references/design-doc.md](references/design-doc.md) |
| ADR（決定 1 件の記録） | [references/adr.md](references/adr.md) |
| 手順書、Runbook | [references/runbook.md](references/runbook.md) |
| 障害の振り返り、ポストモーテム | [references/postmortem.md](references/postmortem.md) |
| PR の説明 | [references/pull-request.md](references/pull-request.md) |
| Issue | [references/issue.md](references/issue.md) |
| リリースノート、CHANGELOG | [references/release-notes.md](references/release-notes.md) |

表にない文書は、読み手と目的が最も近いファイルを読み、使える部分だけを採る。
1 つの依頼が複数の種類にまたがるときは、文書を分けて互いにリンクできないかを先に考える。

## どの文書にも共通すること

- 結論や、読み手が次に取る行動を先に書く。経緯は後に回す
- 「高速」「多数」ではなく、測った値や件数を書く。値がなければ、評価の言葉ごと削る
- 同じものは最後まで同じ語で呼ぶ。画面やコードに出る名前は、表記を変えない
- 確かめられなかったことは推測で埋めず、「未確認」と書いてユーザーに伝える
- 参照ファイルの構成例は上限として扱う。書く内容がない見出しは残さない
- 順序に意味があるときだけ番号付きリストを使い、理由や因果は文章で書く

## textlint での検査

ファイルは `lintFile` に絶対パスを渡す。PR の説明のようにファイルにしない文章は、`lintText` に `stdinFilename: "draft.md"` を付けて渡す。どちらもこのプラグインの `textlint` MCP サーバーのツールである。

- `ruleId` が `ai-tech-writing-guideline` で終わる指摘は、`severity` にかかわらず提案として読み、文章がよくなる場合だけ採る
- それ以外の指摘は直し、なくなるまで再検査する
- 指摘を消すために、意味を変えたり必要な情報を削ったりしない
- 固有名詞、引用、ログ、画面の文言への指摘は直さない。誤検出とあわせて、残した理由をユーザーに短く伝える
- 既存文書の一部だけを直す依頼では、自分が変えた範囲の指摘だけを直す

次の場合は扱いを変える。

- リポジトリに独自の textlint 設定があれば、そのリポジトリの textlint を実行し、結果が食い違うときはそちらに従う
- 英語の文書には、日本語向けのルールが合わないため検査をしない
- ツールが使えないときは、検査していないことをユーザーに伝える
