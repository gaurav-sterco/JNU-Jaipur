import apiFetch from "@/lib/api";
import { getSlug } from "@/lib/getSlug";
import FeaturedNews from "@/components/news/FeaturedNews";
import NewsList from "@/app/news-events/NewsList";
import NewsFilter from "@/app/news-events/NewsFilter";
import HappeningsWrapper from "@/app/(common)/(inner)/(happenings)/HappeningsWrapper";
import InnerHead from "@/components/header/InnerHead/InnerHead";
import { notFound } from "next/navigation";
import Header from "@/components/header/Header";
import { hasNextPage, type PaginationMetadata } from "@/lib/pagination";

interface DataInterface {
  name: string;
  date: string;
  id: number;
  image: string;
  slug: string;
}

interface FeaturedExtraCurricularInterface {
  name: string;
  date: string;
  image: string;
  video?: string;
  featured: string;
  display_order?: string;
  schools?: string[] | null;
  departments?: string[] | null;
  slug: string;
  id: number;
}

interface ExtraCurricularResponseInterface {
  extraCurricular: {
    data: DataInterface[];
  } & PaginationMetadata;
  featuredExtraCurricular: FeaturedExtraCurricularInterface[];
}

interface PageProps {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}

export default async function ExtraCurricularPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  // Fetch CMS data for page header and banner
  const { data: cmsData, error: cmsError } = await apiFetch(
    `cms/extra-curricular`,
  );

  if (cmsError) notFound();

  const headData = cmsData?.data;

  // Get filter parameters
  const school =
    typeof params.school === "string"
      ? params.school
      : undefined;

  const department =
    typeof params.department === "string"
      ? params.department
      : undefined;

  const date =
    typeof params.date === "string"
      ? params.date
      : undefined;

  // Build filter query
  const query = new URLSearchParams();

  if (school) query.set("school", school);
  if (department) query.set("department", department);
  if (date) query.set("date", date);

  // Fetch extra-curricular activities
  const { data, error } = await apiFetch(
    `extra-curricular${query.toString() ? `?${query.toString()}` : ""}`,
  );

  if (error) {
    throw new Error("Failed to load extra-curricular activities");
  }

  // Fetch schools and departments
  const [
    { data: schoolData },
    { data: departmentData },
  ] = await Promise.all([
    apiFetch(`schools`),
    apiFetch(`departments`),
  ]);

  const slug = await getSlug();

  const extraCurricular = (
    data as ExtraCurricularResponseInterface
  )?.extraCurricular;

  const featuredExtraCurricular =
    (data as ExtraCurricularResponseInterface)
      ?.featuredExtraCurricular ?? [];

  return (
    <>
      <Header />

      <main className="site_main">
        <InnerHead headData={headData} />

        <HappeningsWrapper
          filters={
            <NewsFilter
              schools={schoolData?.data ?? []}
              departments={departmentData?.data ?? []}
            />
          }
        >
          {featuredExtraCurricular.length > 0 && (
            <FeaturedNews
              data={featuredExtraCurricular}
              slug={slug}
            />
          )}

          {extraCurricular?.data?.length === 0 ? (
            <div className="news_empty_state">
              <p>
                No extra-curricular activities found
                {school || department || date
                  ? " for the selected filters."
                  : "."}
              </p>
            </div>
          ) : (
            <NewsList
              key={`${school ?? ""}-${department ?? ""}-${date ?? ""}`}
              initialData={extraCurricular?.data ?? []}
              slug={slug}
              filters={{ school, department, date }}
              hasMoreInitially={hasNextPage(extraCurricular)}
              endpoint="extra-curricular"
            />
          )}
        </HappeningsWrapper>
      </main>
    </>
  );
}