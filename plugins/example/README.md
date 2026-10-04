# example

新しいプラグインを作るときの雛形となるサンプルプラグインです。
**marketplace には掲載していない**ため、`/plugin install` ではインストールできません。

## 構成

```text
plugins/example/
├── .claude-plugin/
│   └── plugin.json        # マニフェスト（name は marketplace のエントリ名と揃える）
├── skills/
│   └── hello/
│       └── SKILL.md       # /example:hello で呼び出せるスキル
├── hooks/
│   └── hooks.json         # SessionStart で scripts/session-start.ts を実行
├── scripts/
│   └── session-start.ts   # hook 本体（TypeScript をそのまま node で実行）
├── tests/
│   └── session-start.test.ts  # hook のテスト（pnpm run test で実行）
└── README.md
```

## ローカルで試す

```sh
claude --plugin-dir plugins/example
```

セッション内で `/example:hello 太郎` を実行すると挨拶が返ります。

## TypeScript の hook について

hook は **プラグインを利用する人のマシンの Node.js** で実行されます。
リポジトリの `devEngines` は開発環境の指定であり、利用者側の Node.js には効きません。
`.ts` を直接実行するには利用者側に Node.js 22.18 以降（24 系なら 24.3 以降推奨）が必要です。

また Node.js の type stripping は型を消すだけなので、`enum` / `namespace` / パラメータプロパティなど
JavaScript に変換が必要な構文は使えません（`tsconfig.json` の `erasableSyntaxOnly` で検出されます）。

## このサンプルから新しいプラグインを作る

1. `plugins/example` を `plugins/<プラグイン名>` にコピーする
2. `.claude-plugin/plugin.json` の `name` / `description` / `version` を書き換える
3. `.claude-plugin/marketplace.json`（リポジトリルート）の `plugins` にエントリを追加する

   ```json
   { "name": "<プラグイン名>", "source": "./plugins/<プラグイン名>", "description": "..." }
   ```

4. `pnpm run check` で検証する
