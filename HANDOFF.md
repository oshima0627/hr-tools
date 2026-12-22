# HANDOFF.md — 採用・人事ツール見積もり帳 引き継ぎ状況

- **最終更新日**: 2026-12-23 (JST)
- **ステータス**: 初期リリース版構築・検証・ビルド・初回gitコミット完了（本番デプロイ準備済み）

## 完了済み
- Next.js（App Router・静的書き出し）+ TypeScript + Tailwind CSS 4 + zod で構築
- 4領域・22サービス・44プラン（すべて2026-12-23時点の一次情報確認済み）を収録
  - 採用管理（ATS）: 5サービス（ジョブカン採用管理、HERP Hire、採用一括かんりくん、HRMOS採用、Talentio）
  - 労務管理: 6サービス（freee人事労務、マネーフォワード クラウド社会保険、ジョブカン労務HR、オフィスステーション 労務、SmartHR、ジンジャー）
  - 人事評価・タレントマネジメント: 7サービス（マネーフォワード クラウド人事管理、HRBrain、カオナビ、タレントパレット、あしたのクラウド、HRMOSタレントマネジメント、SmartHR 人事評価）
  - 給与計算: 5サービス（freee人事労務［労務兼載］、マネーフォワード クラウド給与、ジョブカン給与計算、弥生給与 Next、オフィスステーション 給与明細）
- `npx tsc --noEmit` / `npm run validate` / `npm test` / `npm run build` 全合格
- `out/` に全静的ページ・`sitemap.xml`・`robots.txt`・`404.html` 生成確認済み

## 次のステップ
1. GitHub リポジトリ `oshima0627/hr-tools` へ `git remote add origin` & `git push -u origin main`
2. Cloudflare Workers Static Assets へデプロイ（`npx wrangler deploy`）し `https://hr-tools.nexeed-lab.com/` 公開確認
3. Google Search Console へのサイトマップ（`https://hr-tools.nexeed-lab.com/sitemap.xml`）送信
4. ASP（もしも・A8.net等）提携承認後に `data/affiliate-links.json` の該当スロットを更新
5. AmazonアソシエイトでトラッキングID `nexeedhr-22` を発行後、`data/amazon-associates.json` の `affiliateEnabled` を `true` へ切替
