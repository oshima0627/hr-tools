# CLAUDE.md — 採用・人事ツール見積もり帳（hr-tools）

## プロジェクト概要
- **サイト名**: 採用・人事ツール見積もり帳（`https://hr-tools.nexeed-lab.com/`）
- **リポジトリ**: `oshima0627/hr-tools`
- **技術構成**: Next.js（App Router, `output: "export"`）+ TypeScript + Tailwind CSS 4 + `zod`
- **デプロイ先**: Cloudflare Workers Static Assets（`wrangler.jsonc`）

## 厳守ルール
1. **一次情報厳守・捏造厳禁**: すべてのツール・プランに公式料金ページURL（`pricingUrl`）と確認日（`checkedAt`）を必須とする。未確認の推測月額は絶対に入れない。
2. **税表示ルール**:
   - `excluded`（公式税抜）: 10%税込換算を主表示し、公式税抜額を併記する。
   - `included`（公式税込）: 公式税込額のまま表示（1.1倍しない）。
   - `not_stated`（税区分未記載）: 公式表記のまま表示し「公式ページに税区分記載なし」と明記する。
3. **アフィリエイト規約**:
   - `data/affiliate-links.json` のスロットが `null` の間は公式料金URLへ直接遷移し、PRラベルを付けない。
   - 提携時は `https://` のみ許可、プレースホルダ禁止。A8.net は `rel="noopener noreferrer nofollow sponsored"`、もしも等は `rel="sponsored noopener noreferrer"`、`referrerPolicy="no-referrer-when-downgrade"`、必要に応じて1×1計測画像を併設。
   - PRカードはシミュレーターより上に置かず、連続配置しない。
4. **Amazonアソシエイト**:
   - `data/amazon-associates.json` で `trackingId: "nexeedhr-22"` を管理。`affiliateEnabled: true` のときのみ `&tag=nexeedhr-22` を付与。検索URLのみ使用（ASIN・静的価格禁止）。

## 必須検証コマンド（変更後は必ずすべて通す）
```bash
npx tsc --noEmit
npm run validate
npm test
npm run build
```
