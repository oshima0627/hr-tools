# 採用・人事ツール見積もり帳（hr-tools）

採用管理（ATS）・労務管理・人事評価・タレントマネジメント・給与計算ツールの月額・年額コストを、従業員数・月間候補者数で即試算・比較できる公式料金ベースのシミュレーターサイトです。

- 本番予定URL: https://hr-tools.nexeed-lab.com/
- 技術スタック: Next.js (App Router / Static Export) + TypeScript + Tailwind CSS 4 + zod + Cloudflare Workers Static Assets

## 開発・検証コマンド

```bash
npm install
npm run dev        # ローカル開発サーバー
npx tsc --noEmit   # 型チェック
npm run validate   # zodスキーマ検証（pricingUrl / checkedAt / アフィリエイト規約）
npm test           # 計算エンジン・データ整合性テスト
npm run build      # validate → 静的書き出し（out/ 生成）
npm run deploy     # build → Cloudflare Workers デプロイ
```

## データ構成
詳細は [docs/data-schema.md](./docs/data-schema.md) を参照してください。
