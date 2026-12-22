# 料金データスキーマと計算モデル（docs/data-schema.md）

正データは `data/pricing-data.json`、アフィリエイト設定は `data/affiliate-links.json`、Amazon設定は `data/amazon-associates.json` です。スキーマ定義は `src/lib/schema.ts` にあり、`npm run validate` でビルド前に自動検証されます。

## 1. 料金データ（`data/pricing-data.json`）
- 全ツール・全プランに `pricingUrl`（`https://`）および `checkedAt`（`YYYY-MM-DD`）が必須です。
- `checkedAt` から90日を超過すると、UI上に「情報が古い可能性があります」と自動表示します。

### 計算モデル（`plan.model`）
| model | 計算式 | 主な該当サービス |
|---|---|---|
| `free` | 上限以内は0円、超過時は上位プラン対象として要見積もり扱い | ジョブカン無料、SmartHR ¥0プラン、HERP Hire Free |
| `per_user` | `unitPrice × max(employees, minUsers)` | 1名単価型 |
| `per_user_with_minimum` | `max(minMonthly, unitPrice × employees)` | freee人事労務、ジョブカン労務HR/給与計算、オフィスステーション労務 |
| `base_plus_extra_users` | `base + max(0, employees - includedUsers) × extraUserPrice` | マネーフォワード各サービス、弥生給与 Next |
| `flat` | 上限以内は固定月額 | ジョブカン採用管理 LITE |
| `tiered_flat` | 人数帯・候補者数帯ごとの定額または単価 | ジョブカン採用管理 STANDARD、オフィスステーション給与明細 |
| `quote` | 推測月額を作らず「要見積もり」表示（公式下限がある場合のみ注記） | HRMOS、HRBrain、カオナビ、タレントパレット、SmartHR有料等 |

### 税表示ルール（`plan.tax`）
- `excluded`（公式税抜）: 10%税込換算額を主表示し、公式税抜額を併記します。
- `included`（公式税込）: 公式金額をそのまま表示します（1.1倍しません）。
- `not_stated`（税区分未記載）: 公式金額をそのまま表示し、「公式ページに税区分記載なし」と明記します。

## 2. アフィリエイト設定（`data/affiliate-links.json`）
- 初期状態は全スロット `null` です。`null` の間は公式料金URLへ直接リンクし、PR表記を付けません。
- 提携後は `{ "url": "https://...", "asp": "moshimo" | "a8", "verifiedAt": "YYYY-MM-DD", "impressionUrl"?: "https://..." }` を設定します。
- `http://` やプレースホルダURLは `npm run validate` で拒否されます。

## 3. Amazonアソシエイト設定（`data/amazon-associates.json`）
- `trackingId`: `nexeedhr-22`
- `affiliateEnabled`: 初期値 `false`（トラッキングID発行後に `true` に切替）
- リンク形式は `https://www.amazon.co.jp/s?k=<検索語>` のみ（ASIN・静的価格は保持しません）。
