import ReactParserDynamic from "@/components/common/reactParser/ReactParserDynamic";
import apiFetch from "@/lib/api";
import { notFound } from "next/navigation";
import BackBtn from "@/components/common/BackBtn";
import NewsDetailActions from "@/app/news-events/[slug]/NewsDetailActions";
import NoData from "@/components/ui/NoData";
import Header from "@/components/header/Header";
import MainWrapper from "@/components/MainWrapper";
import RelatedNews from "@/components/parser/RelatedNews";
import CmsEnhancer from "@/components/common/CmsEnhancer";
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

export default async function WebinarsDetailPage({
  searchParams,
  params,
}: PageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const { data, error } = await apiFetch(`webinars/${slug}`);

  if (error || !data?.status) notFound();

  const webinarData = data?.alumniMeet ?? data?.webinar;
  const cmsData = webinarData?.cms ?? [];
  const combinedHTML = Object.values(cmsData).join("") || "";
  const headData = webinarData?.detail ?? {};
  const detailHTML = combinedHTML || headData?.description || "";
  const relatedWebinars = (data?.relatedWebinar ?? []).map(
    (item: {
      title?: string;
      name?: string;
      [key: string]: unknown;
    }) => ({
      ...item,
      name: item.name ?? item.title ?? "",
    }),
  );

  return (
    <>
      <Header />
      <MainWrapper>
        <main className="site_main">
          <section className="inner_head">
            <div className="container">
              <div className="news_detail_header">
                {headData?.date && <p>{formatDate(headData.date)}</p>}
                {headData?.title && (
                  <h1 dangerouslySetInnerHTML={{ __html: headData.title }} />
                )}
                <NewsDetailActions title={headData?.title} />
              </div>
            </div>
          </section>

          <section className="news_event_detail_sec">
            <div className="container">
              <div className="news_event_grid">
                <div className="news_detail">
                  {detailHTML === "" ? (
                    <NoData />
                  ) : combinedHTML === "" ? (
                    <>
                      <div
                        id="webinar-fallback-content"
                        dangerouslySetInnerHTML={{ __html: detailHTML }}
                      />
                      <CmsEnhancer containerId="webinar-fallback-content" />
                      <BackBtn />
                    </>
                  ) : (
                    <>
                      <ReactParserDynamic
                        html={detailHTML}
                        searchParams={resolvedSearchParams}
                      />
                      <BackBtn />
                    </>
                  )}
                </div>

                <div className="related_news_sec">
                  <h2>Related Webinars</h2>
                  <RelatedNews
                    data={relatedWebinars}
                    parentSlug="webinars"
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
