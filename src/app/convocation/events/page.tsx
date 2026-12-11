import apiFetch from "@/lib/api";
import FeaturedNews from "@/components/news/FeaturedNews";
import NewsFilter from "@/app/news-events/NewsFilter";
import NewsList from "@/app/news-events/NewsList";
import HappeningsWrapper from "@/app/(common)/(inner)/(happenings)/HappeningsWrapper";
import { hasNextPage, type PaginationMetadata } from "@/lib/pagination";
import InnerHead from "@/components/header/InnerHead/InnerHead";

interface ConvocationEvent {
  name: string;
  date: string | null;
  image: string;
  slug: string;
  id: number;
  featured?: string | null;
  schools?: string[] | null;
  departments?: string[] | null;
}

interface SearchParams {
  date?: string;
}

export default async function ConvocationEventsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const date = typeof params.date === "string" ? params.date : undefined;

  const query = new URLSearchParams();
  if (date) query.set("date", date);

  const [{ data, error }, { data: cmsData, error: cmsError }] =
    await Promise.all([
      apiFetch(
        `convocation-news-events${query.toString() ? `?${query.toString()}` : ""}`,
      ),
      apiFetch("cms/convocation-events"),
    ]);

  if (error) {
    throw new Error("Failed to load convocation events");
  }

  const events = (data?.data?.data ?? []) as ConvocationEvent[];
  const pagination = data?.data as PaginationMetadata | undefined;
  const featuredEvents = events.filter((item) => item.featured);

  return (
    <>
      {!cmsError && <InnerHead headData={cmsData?.data} />}
      <HappeningsWrapper
        filters={
          <NewsFilter yearOnly />
        }
      >
        {featuredEvents.length > 0 && (
          <FeaturedNews data={featuredEvents} slug="convocation/events" />
        )}

        {events.length === 0 ? (
          <div className="news_empty_state">
            <p>
              No convocation events found
              {date ? " for the selected year." : "."}
            </p>
          </div>
        ) : (
          <NewsList
            key={date ?? ""}
            initialData={events}
            slug="convocation/events"
            filters={{ date }}
            hasMoreInitially={hasNextPage(pagination)}
            endpoint="convocation-news-events"
          />
        )}
      </HappeningsWrapper>
    </>
  );
}