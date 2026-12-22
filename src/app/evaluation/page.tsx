import type { Metadata } from "next";
import { getCategoryMeta, siteConfig } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";
import { CategoryPageView } from "@/components/CategoryPageView";

const meta = getCategoryMeta("evaluation");

export const metadata: Metadata = buildPageMetadata(siteConfig, {
  title: meta.title,
  description: meta.description,
  path: `/${meta.slug}/`,
});

export default function Page() {
  return <CategoryPageView categoryId="evaluation" />;
}
