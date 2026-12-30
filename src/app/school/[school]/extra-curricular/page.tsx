import NoData from "@/components/ui/NoData";
import apiFetch from "@/lib/api";
import NewsFilter from "@/app/news-events/NewsFilter";
import FeaturedNews from "@/components/news/FeaturedNews";
import NewsList from "@/app/news-events/NewsList";
import { hasNextPage, type PaginationMetadata } from "@/lib/pagination";

interface DataInterface {
  name: string;
  date: string;
  id: number;
  image: string;
  slug: string;
}

interface ResponseInterface {
  extraCurricular: { data: DataInterface[] } & PaginationMetadata;
  featuredExtraCurricular: DataInterface[];
}

interface SchoolNavigationResponse {
  schoolId?: string | number;
}

interface PageProps {
  params: Promise<{ school: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SchoolExtraCurricularPage({
  params,
  searchParams,
}: PageProps) {
  const { school } = await params;
  const resolvedSearchParams = await searchParams;
  const department =
    typeof resolvedSearchParams.department === "string"
      ? resolvedSearchParams.department
      : undefined;
  const date =
    typeof resolvedSearchParams.date === "string"
      ? resolvedSearchParams.date
      : undefined;

  const [
    { data: navigationData, error: navigationError },
    { data: departmentData, error: departmentError },
  ] = await Promise.all([
    apiFetch(`school/${school}/navigation?q=header`),
    apiFetch("departments"),
  ]);
  if (navigationError) throw new Error("Failed to load school information");
  if (departmentError) throw new Error("Failed to load departments");

  const schoolId = (navigationData as SchoolNavigationResponse | null)?.schoolId;
  if (schoolId === undefined || schoolId === null || String(schoolId) === "") {
    throw new Error(`School ID is missing for "${school}"`);
  }

  const query = new URLSearchParams({ school: String(schoolId) });
  if (department) query.set("department", department);
  if (date) query.set("date", date);
  const { data, error } = await apiFetch(`extra-curricular?${query.toString()}`);
  if (error) throw new Error("Failed to load extra-curricular activities");

  const response = data as ResponseInterface;
  const extraCurricular = response?.extraCurricular;
  const featured = response?.featuredExtraCurricular ?? [];
  const detailSlug = "extra-curricular";

  return (
    <div className="gallery_sec leadership_detail_section">
      <div className="container">
        <NewsFilter departments={departmentData?.data ?? []} departmentYearOnly />
        {featured.length > 0 && <FeaturedNews data={featured} slug={detailSlug} />}
        {extraCurricular?.data?.length === 0 ? (
          <NoData />
        ) : (
          <NewsList
            key={`${schoolId}-${department ?? ""}-${date ?? ""}`}
            initialData={extraCurricular?.data ?? []}
            slug={detailSlug}
            filters={{ school: String(schoolId), department, date }}
            hasMoreInitially={hasNextPage(extraCurricular)}
            endpoint="extra-curricular"
          />
        )}
      </div>
    </div>
  );
}
