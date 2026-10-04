# claude-plugins

KusatakeDotDev で使う Claude Code プラグイン集（plugin marketplace）

## 使い方

```sh
claude plugin marketplace add KusatakeDotDev/claude-pluginsclaude plugin install <プラグイン名>@kusatake-dot-dev
```

## リポジトリ構成

```text
.
├── .claude-plugin/
│   └── marketplace.json   # 配布するプラグインの一覧
├── plugins/
│   └── <プラグイン名>/     # 各プラグイン本体
├── scripts/               # リポジトリ管理用スクリプト（TypeScript）
├── package.json
└── tsconfig.json
```

`plugins/example` はプラグイン作成のサンプルで、marketplace には掲載していません。
新しいプラグインの作り方は [plugins/example/README.md](plugins/example/README.md) を参照してください。

## 開発

- Node.js 24（24.12 以降）
- pnpm 11

どちらも `package.json` の `devEngines` で宣言しており、pnpm が必要なバージョンを自動で取得します。
スクリプトは TypeScript で書き、Node.js の type stripping でコンパイルせずに実行します。

```sh
pnpm install
pnpm run typecheck   # tsc による型チェック
pnpm run validate    # marketplace とプラグインの検証（claude plugin validate）
pnpm run check       # 上記をまとめて実行
```
