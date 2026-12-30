import NoData from "@/components/ui/NoData";
import MediaGrid from "@/components/media-coverage/MediaGrid";
import apiFetch from "@/lib/api";

interface MediaInterface {
  title: string;
  image: string;
  date: string;
  slug: string;
  id: number;
}

interface MediaCoverageInterface {
  data: {
    data: MediaInterface[];
    next_page_url: string | null;
  };
}

interface SchoolNavigationResponse {
  schoolId?: string | number;
}

interface PageProps {
  params: Promise<{ school: string }>;
}

export default async function SchoolMediaCoveragePage({
  params,
}: PageProps) {
  const { school } = await params;
  const { data: navigationData, error: navigationError } = await apiFetch(
    `school/${school}/navigation?q=header`,
  );

  if (navigationError) {
    throw new Error("Failed to load school information for media coverage");
  }

  const schoolId = (navigationData as SchoolNavigationResponse | null)?.schoolId;
  if (
    schoolId === undefined ||
    schoolId === null ||
    String(schoolId) === ""
  ) {
    throw new Error(`School ID is missing for "${school}"`);
  }

  const { data, error } = await apiFetch(
    `media-coverage?school=${String(schoolId)}`,
  );

  if (error) {
    throw new Error("Failed to load school media coverage");
  }

  const mediaData = (data as MediaCoverageInterface)?.data ?? {
    data: [],
    next_page_url: null,
  };

  return (
    <div className="gallery_sec leadership_detail_section">
      <div className="container">
        {mediaData.data.length === 0 && <NoData />}
        {mediaData.data.length > 0 && (
          <MediaGrid
            mediaData={mediaData.data}
            hasMoreInitially={Boolean(mediaData.next_page_url)}
            schoolId={String(schoolId)}
          />
        )}
      </div>
    </div>
  );
}
