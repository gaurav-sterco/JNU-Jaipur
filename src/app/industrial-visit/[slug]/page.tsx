import ReactParserDynamic from "@/components/common/reactParser/ReactParserDynamic";
import apiFetch from "@/lib/api";
import { notFound } from "next/navigation";
import BackBtn from "@/components/common/BackBtn";
import NewsDetailActions from "@/app/news-events/[slug]/NewsDetailActions";
import NoData from "@/components/ui/NoData";
import Header from "@/components/header/Header";
import MainWrapper from "@/components/MainWrapper";
import RelatedNews from "@/components/parser/RelatedNews";
import SchoolHeader from "@/components/header/SchoolHeader";
import { cookies } from "next/headers";
import "@/components/header/InnerHead/innerHead.css";

interface SearchParams {
  search?: string;
  duration?: string;
  school?: string;
}

interface PageProps {
  searchParams: Promise<SearchParams>;
  params: Promise<{ slug: string }>;
}

const formatDate = (date: string) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short" });
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
};

export default async function IndustrialVisitDetailPage({
  searchParams,
  params,
}: PageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const { data, error } = await apiFetch(`industrial-visit/${slug}`);

  if (error || !data?.status) notFound();

  const cmsData = data?.industrialVisit?.cms ?? [];
  const combinedHTML = Object.values(cmsData).join("") || "";
  const headData = data?.industrialVisit?.detail ?? {};
  const relatedIndustrialVisit =
    data?.relatedIndustrialVisit ?? [];
  const cookieValue = (await cookies()).get("industrialVisitSchool")?.value;
  const schoolSlug =
    cookieValue && /^[a-z0-9-]+$/.test(cookieValue)
      ? cookieValue
      : undefined;

  return (
    <>
      {schoolSlug ? (
        <SchoolHeader
          parentSlug="school"
          slug={schoolSlug}
          customClass="school_header school_inner_header"
        />
      ) : (
        <Header />
      )}
      <MainWrapper>
        <main className="site_main">
          <section className="inner_head">
            <div className="container">
              <div className="news_detail_header">
                {headData?.date && <p>{formatDate(headData.date)}</p>}
                {headData?.name && (
                  <h1 dangerouslySetInnerHTML={{ __html: headData.name }} />
                )}
                <NewsDetailActions title={headData?.name} />
              </div>
            </div>
          </section>

          <section className="news_event_detail_sec">
            <div className="container">
              <div className="news_event_grid">
                <div className="news_detail">
                  {combinedHTML === "" ? (
                    <NoData />
                  ) : (
                    <>
                      <ReactParserDynamic
                        html={combinedHTML}
                        searchParams={resolvedSearchParams}
                      />
                      <BackBtn />
                    </>
                  )}
                </div>

                <div className="related_news_sec">
                  <h2>Related Industrial Visits</h2>
                  <RelatedNews
                    data={relatedIndustrialVisit}
                    parentSlug="industrial-visit"
                  />
                </div>
              </div>
            </div>
          </section>
        </main>
      </MainWrapper>
    </>
  );
}
