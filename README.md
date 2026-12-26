# claude-plugins

KusatakeDotDev で使う Claude Code プラグイン集（plugin marketplace）

## 使い方

```sh
claude plugin marketplace add KusatakeDotDev/claude-plugins
claude plugin install <プラグイン名>@kusatake-dot-dev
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

- Node.js 26
- pnpm 12

どちらも `package.json` の `devEngines` で宣言しています。
pnpm は、必要なバージョンを自動で取得します。
Node.js は自分で用意してください。バージョンが合わないと `pnpm install` や `pnpm run` が失敗します。
常に 26 系の最新パッチを使えるよう、`pnpm-lock.yaml` には Node.js のバージョンを固定していません。

スクリプトは TypeScript で書き、Node.js の type stripping でコンパイルせずに実行します。

```sh
pnpm install
pnpm run typecheck   # tsc による型チェック
pnpm run test        # テスト
pnpm run validate    # marketplace とプラグインの検証（claude plugin validate）
pnpm run check       # 上記をまとめて実行
```

## テスト

| 置き場所 | 対象 |
|---|---|
| `tests/` | marketplace.json と各プラグインの整合性など、リポジトリ全体に関わるテスト |
| `plugins/<プラグイン名>/tests/` | そのプラグイン固有のテスト（プラグインをコピー・移動してもテストが付いてくる） |

ファイル名は `*.test.ts` とし、`pnpm run test` から実行します。ランナーは現状 Node.js 標準の `node:test` です。

将来 vitest などへ移行しやすいよう、テストは次の範囲で書いてください。

- `describe` / `it` / `before` / `after` / `beforeEach` / `afterEach` だけを `node:test` から import する
- アサーションは `node:assert/strict` を使う（vitest でもそのまま動く）
- テストコンテキスト `t`（`t.mock`、`t.assert.snapshot` など）や `mock` といった `node:test` 固有の API は使わない。
  必要になったら、ランナーの見直しを先に検討する
- テストの実行は必ず `pnpm run test` 経由にする（CI などからランナーを直接呼ばない）

この範囲であれば、移行は import 元を `node:test` から `vitest` に置き換え、`test` スクリプトを差し替えるだけで済みます。
