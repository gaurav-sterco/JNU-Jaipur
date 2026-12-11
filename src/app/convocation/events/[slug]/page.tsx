import apiFetch from "@/lib/api";
import BackBtn from "@/components/common/BackBtn";
import NoData from "@/components/ui/NoData";
import { notFound } from "next/navigation";
import NewsDetailActions from "@/app/news-events/[slug]/NewsDetailActions";
import Image from "next/image";
import Link from "next/link";
import parse, { Element } from "html-react-parser";
import "@/components/header/InnerHead/innerHead.css";
import "@/app/(common)/(inner)/(happenings)/happenings.css";
import RelatedNews from "@/components/parser/RelatedNews";

const formatDate = (date: string) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short" });
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
};

export default async function ConvocationEventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, error } = await apiFetch(`convocation-news-events/${slug}`);

  if (error || !data?.status) notFound();

  const event = data?.newsAndEvent?.detail;
  if (!event) notFound();
  const cmsHtml = Object.values(data?.newsAndEvent?.cms ?? {}).join("");
  const description = cmsHtml || event.short_description || "";
  const relatedNews = data?.relatedNews ?? [];

  return (
    <>
      <section className="inner_head">
        <div className="container">
          <div className="news_detail_header">
            {event.date && (
              <p>
                {new Date(event.date)
                  .toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                  .replace(/ /g, ".")}
              </p>
            )}
            {event.name && (
              <h1 dangerouslySetInnerHTML={{ __html: event.name }} />
            )}
            <NewsDetailActions title={event.name} />
          </div>
        </div>
      </section>
      <section className="news_event_detail_sec">
        <div className="container">
          <div className="news_event_grid">
            <div className="news_detail">
              {/* {event.image ? (
                <div className="news_detail_image">
                  <Image
                    src={event.image}
                    alt={event.name ?? "Convocation event"}
                    width={1200}
                    height={700}
                  />
                </div>
              ) : (
                <NoData />
              )} */}

              {description && (
                <div className="details_data">
                  {cmsHtml ? (
                    <div>
                      {parse(cmsHtml, {
                        replace: (domNode) =>
                          domNode instanceof Element &&
                          domNode.attribs?.id === "sidebar_related_news" ? (
                            <></>
                          ) : undefined,
                      })}
                    </div>
                  ) : (
                    <p dangerouslySetInnerHTML={{ __html: description }} />
                  )}
                </div>
              )}

              <BackBtn />
            </div>

            <div className="related_news_sec">
              <h2>Related News</h2>
              <RelatedNews data={relatedNews} parentSlug="convocation/events" />
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
