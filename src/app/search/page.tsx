export const dynamic = "force-dynamic";

import SearchPageListing from "./SearchPageListing";
import Header from "@/components/header/Header";
import InnerHead from "@/components/header/InnerHead/InnerHead";
import "@/styles/inner.css";
import './search.css'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQ = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = rawQ?.trim() ?? "";

  const headData = {
    tab_title:"Search"
  }

  return (
    <>
      <Header />
    <main className="site_main">
      <InnerHead headData={headData} />
      <SearchPageListing key={q} searchQuery={q} />
    </main>
    </>
  );
}