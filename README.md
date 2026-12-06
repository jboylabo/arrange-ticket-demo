# Ticket Desk (arrange-ticket-demo)

小さなチケット起票アプリ。`e2e` + コミュニティプラグイン [`e2e-arrange`](https://github.com/tsuemura/e2e-arrange) の検証用デモ。

## e2e-arrange とは（目的と仕組み）

E2Eテストは **arrange（事前条件＝テストデータ準備）→ act（操作）→ assert（検証）** の形をしている。例:「詳細画面のテスト」をするには、先にチケットが存在しないと始まらない。この事前条件づくりが一番コストがかかる。

従来の方法とその問題:

- **UIを操作して作る**: 毎回遅い。AIエージェントがやると毎回モデル呼び出し（このアプリなら約20秒 + 料金がテストごとに発生）
- **APIやDBを叩く種まきコードを手で書く**: 速いが保守が必要。アプリのAPIが変わると静かに壊れる

`agent.arrange('起票者名○○でチケットを起票する')` と書くと:

1. **初回**: agentが実際にUIを操作。裏で発生した同一オリジンのHTTPリクエストをすべて記録する（画面操作の録画ではなく、**ネットワーク層の記録**）
2. **設計**: designer（モデル）が記録を読み「同じサーバー状態を作る最小のリクエスト列 + 終了後に開くページ + 確認すべきテキスト」のplanを書き、`.e2e/arrange/` に保存
3. **2回目以降**: planのリクエストを `fetch` で直接送るだけ。モデル呼び出し0、約1秒
4. **壊れたら自動修復**: リプレイが失敗（APIが変わった等）するとUI経由に戻り、新しいplanを設計し直す

つまり「**テストデータ準備を自然言語で書けて、2回目以降は安く速く再現できる**」プラグイン。ログイン再現には使わない（それはe2eの `session` 機能の領域。リクエストを送り直してもブラウザのログイン状態は復元しないため）。

## 画面・API

| パス | 内容 |
| --- | --- |
| `/` | 起票フォーム（起票者名 `requesterName` / 問い合わせ内容 `summary` / 「起票する」ボタン）。送信で `POST /api/tickets` を呼び、返ってきた `id` で `/tickets/<id>` へ遷移 |
| `/tickets/[id]` | チケット詳細。`ticketCode`（例: `TKT-101`）、`requesterName`、`summary` を表示。「起票フォームへ戻る」リンクあり |
| `POST /api/tickets` | `{requesterName, summary}` を受け取り、`id`（UUID）と `ticketCode`（`TKT-101` からの連番）を発行して `201` で返す |
| `GET /api/tickets/[id]` | チケットを返す。なければ `404` |

データは `.data/tickets.json` に永続化（gitignore済み）。テストを回すとチケットが実際に作られ連番が進みます。

## 起動

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## e2e テスト

```bash
pnpm test:e2e                              # 全テスト実行（起動中の dev サーバーを再利用）
pnpm exec e2e run tests/tickets.e2e.ts     # 英語テストのみ
pnpm exec e2e run tests/tickets.ja.e2e.ts  # 日本語テストのみ
pnpm exec e2e run --headed                 # ブラウザを表示して実行
E2E_ARRANGE=off pnpm test:e2e              # arrange のリプレイを無効化（常にUI経由）
```

- agent steps は `@e2e-dev/acp` の `claudeCode()` executor が担当。ログイン済みの `claude` CLI を使うため API キー不要（`e2e.config.ts`）。
- `agent.arrange` の designer は `tests/fixtures.ts` で `claude -p` にプロンプトを投げる独自実装（`ai` パッケージ不要）。

## e2e-arrange の確認ポイント

1. **初回（plan無し）**: `arrange:` ステップの子行に `agent.act "…"` が出る = UIを実際に操作して起票。発生した `POST /api/tickets` を記録し、designer がリプレイ用 plan を設計して `.e2e/arrange/<hash>.json` に保存。
2. **2回目以降（plan有り）**: `arrange:` の子行が出ない = HTTPリプレイ。`POST /api/tickets` を `fetch` で直接送り、レスポンスの `id` を使って `/tickets/<id>` を開き、goal（`TKT-###`・起票者名・summary の表示）を確認。モデル呼び出し 0。
3. plan の中身: `.e2e/arrange/*.json` に `steps`（`POST /api/tickets`、`capture: {id, ticketCode}`）、`open`（`/tickets/{{capture:id}}`）、`goal.texts` が保存される。`unique()` で包んだ param だけ `{{param:name}}` プレースホルダになり、実行ごとに差し替わる。
4. plan を消して再実行すると再び UI 経由 + 設計になる（`failures` が 2 になると plan 設計を諦める仕様）。
