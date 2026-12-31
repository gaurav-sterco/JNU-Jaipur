import NoData from "@/components/ui/NoData";
import apiFetch from "@/lib/api";
import MediaGrid from "@/components/media-coverage/MediaGrid";
import NewsFilter from "@/app/news-events/NewsFilter";

interface MediaInterface {
  title: string;
  image: string;
  date: string;
  slug: string;
  id: number;
}

interface MediaCoverageInterface {
  data:{
    data:MediaInterface[],
    next_page_url : null | string;
  }
}

interface PageProps {
  searchParams: Promise<{ school?: string; department?: string; date?: string }>;
}

export default async function MediaCoveragePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const school = typeof params.school === "string" ? params.school : undefined;
  const department =
    typeof params.department === "string" ? params.department : undefined;
  const date = typeof params.date === "string" ? params.date : undefined;

  const query = new URLSearchParams();
  if (school) query.set("school", school);
  if (department) query.set("department", department);
  if (date) query.set("date", date);

  const [
    { data, error },
    { data: schoolData, error: schoolError },
    { data: departmentData, error: departmentError },
  ] = await Promise.all([
    apiFetch(`media-coverage${query.toString() ? `?${query.toString()}` : ""}`),
    apiFetch("schools"),
    apiFetch("departments"),
  ]);

  if (error) {
    throw new Error("Failed to load Galleries");
  }
  if (schoolError || departmentError) {
    throw new Error("Failed to load media coverage filters");
  }

  const mediaData = (data as MediaCoverageInterface)?.data ?? {
    data: [],
    next_page_url: null,
  };

  return (
    <div className="gallery_sec leadership_detail_section">
      <div className="container">
        <NewsFilter
          schools={schoolData?.data ?? []}
          departments={departmentData?.data ?? []}
        />
        {mediaData?.data?.length === 0 && <NoData />}
        {mediaData?.data?.length > 0 && (
          <MediaGrid
            key={`${school ?? ""}-${department ?? ""}-${date ?? ""}`}
            mediaData={mediaData.data}
            hasMoreInitially={Boolean(mediaData?.next_page_url)}
            filters={{ school, department, date }}
            filterDate={date}
          />
        )}
      </div>
    </div>
  );
}
