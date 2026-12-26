# CONTRIBUTING

## 構成

```text
plugins/tech-writing/
├── .mcp.json              # textlint の MCP サーバー
├── .textlintrc.json       # 検査するルール
├── package.json           # textlint とルールの依存
├── package-lock.json      # インストール時に使われる（npm 形式が必須）
├── skills/write/
│   ├── SKILL.md           # 完了の条件、参照ファイルの索引、検査の方法
│   └── references/*.md    # 文書の種類ごとの指示
└── tests/
```

## 参照ファイルに書くこと

書くのは、Claude に任せると結果が割れる判断と、このプラグインの利用者の好みだけです。一般的な文章術や構成例は、書かなくても Claude が補えるため載せません。数値の指定や具体例は、一般化した言い方では足りないときだけ書きます。

同じ問題が繰り返し起きたら、それを防ぐ指示を足します。残すか迷ったら、その指示を外して同じ依頼を試し、結果が変わらなければ削ります。

## 文書の種類を追加する

1. `skills/write/references/` にファイルを作る
2. `skills/write/SKILL.md` の表に行を足し、`description` にも種類の名前を加える
3. リポジトリルートで `pnpm run check` を実行する

表とファイルの対応、プラグイン内の文書への textlint は、テストで検証しています。

## 依存を更新する

`plugins/tech-writing` で `npm update` を実行し、`package-lock.json` をコミットします。Claude Code は `pnpm-lock.yaml` を読まないため、このディレクトリでは npm を使います。
