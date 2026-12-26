# CONTRIBUTING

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
pnpm run versions    # version の上げ忘れの検出
pnpm run check       # 上記をまとめて実行
```

## プラグインのバージョンを上げる

プラグインの内容を変えたら、同じ PR で `plugins/<プラグイン名>/.claude-plugin/plugin.json` の `version` を上げます。
`version` が変わらない限り、[利用者に更新が届かない](https://code.claude.com/docs/en/plugins/loading#how-claude-code-computes-the-version)ためです。
上げ忘れは `pnpm run versions` が検出します。`README.md`、`CONTRIBUTING.md`、`tests/` だけの変更では、上げる必要はありません。

| 桁 | 上げる場面 |
|---|---|
| メジャー | 今までの使い方ができなくなる（スキル名の変更や削除、必要な Node.js の引き上げなど） |
| マイナー | スキルや対応する文書の種類が増える、指示の変更で出力が変わる |
| パッチ | 誤字や不具合の修正、依存の更新など、出力の方針が変わらない |

0.x の間は、使い方が壊れる変更もマイナーで上げます。

main にマージすると、CI が `<プラグイン名>--v<version>` のタグを付けます。タグは手で付けないでください。

## GitHub Actions のアクションを追加・更新する

アクションのコミットは `.github/workflows/actions.lock` で固定し、`uses:` には `v7.0.1` のような完全なバージョンのタグを書きます。
実行されるのは、タグが指す先ではなく、[ロックしたコミット](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles#how-does-the-lockfile-work)です。

ワークフローや `uses:` を追加・変更・削除したら、`actions.lock` を作り直し、同じコミットに含めます。

```sh
gh extension install github/gh-actions-lock   # 初回だけ
gh actions-lock            # actions.lock を作り直す
gh actions-lock --verify   # CI と同じ検査
```

作り直し忘れは、CI の `verify-lockfile` が検出します。`actions.lock` は手で編集しないでください。

バージョンの更新は、Dependabot が週に 1 回 PR を作ります。`actions.lock` も同じ PR で更新されるため、上のコマンドを実行する必要はありません。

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
