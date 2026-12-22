import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
        404 Not Found
      </p>
      <h1 className="mt-2 text-2xl font-black text-slate-900">
        ページが見つかりませんでした
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        URLが変更されたか、削除された可能性があります。トップページの料金シミュレーターからお探しください。
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
      >
        トップページへ戻る
      </Link>
    </div>
  );
}
