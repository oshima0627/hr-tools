# HANDOFF.md — 採用・人事ツール見積もり帳 引き継ぎ状況

- **最終更新日**: 2026-12-23 (JST)
- **ステータス**: 本番公開済み・Amazonアソシエイト有効化・もしも「弥生給与 Next」提携リンク反映

## 公開情報
- 本番URL: https://hr-tools.nexeed-lab.com/ （Cloudflare Workers Static Assets、Worker名 `hr-tools`）
- GitHub: https://github.com/oshima0627/hr-tools （public、`main`）
- Search Console: `sc-domain:nexeed-lab.com` に `https://hr-tools.nexeed-lab.com/sitemap.xml` 送信済み

## 収録データ
- Next.js（App Router・静的書き出し）+ TypeScript + Tailwind CSS 4 + zod
- 4領域・22サービス・44プラン（すべて2026-12-23時点の一次情報確認済み）
  - 採用管理（ATS）: 5サービス
  - 労務管理: 6サービス
  - 人事評価・タレントマネジメント: 7サービス
  - 給与計算: 5サービス（freee人事労務［労務兼載］を含む）

## 収益化状況
- **Amazonアソシエイト**: ストアID `sunpou-22` に本サイトURLを登録済み。専用トラッキングID `nexeedhr-22` を発行済みで、`data/amazon-associates.json` の `affiliateEnabled` を `true` に切替済み（書籍検索リンクに `tag=nexeedhr-22` を付与）。
- **もしもアフィリエイト**: サイト登録済み（`shop_site_id=711434`、媒体審査中）。「弥生シリーズ（弥生給与 Next）」は即時提携済みで、`data/affiliate-links.json` の `yayoi-kyuyo-next` スロットにもしもクリックURL・1×1インプレッション計測URLを設定済み（p_id=914 / 2026-12-23確認、PPC・ポイントサイト不可）。他21スロットは `null`（公式料金ページへ直接リンク）。
- **A8.net**: 副サイト登録済み（サイトID `005`）。収録HRツール専用の案件はなく、既存提携は会計系のみのため、誤誘導を避けて `affiliate-links.json` には未設定。

## 次のステップ
1. もしも媒体審査の承認後、採用・労務・人事評価領域の追加案件があれば提携申請し、該当スロットを更新
2. A8.netでHRツール専用案件が追加されたら提携申請を検討
