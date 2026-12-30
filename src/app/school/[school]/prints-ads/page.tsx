import NoData from "@/components/ui/NoData";
import apiFetch from "@/lib/api";
import MediaGrid from "@/components/media-coverage/MediaGrid";

interface MediaInterface {
  title: string;
  image: string;
  date: string;
  slug: string;
  id: number;
}

interface ResponseInterface {
  printAds: {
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

export default async function SchoolPrintsAdsPage({ params }: PageProps) {
  const { school } = await params;
  const { data: navigationData, error: navigationError } = await apiFetch(
    `school/${school}/navigation?q=header`,
  );
  if (navigationError) throw new Error("Failed to load school information");

  const schoolId = (navigationData as SchoolNavigationResponse | null)?.schoolId;
  if (schoolId === undefined || schoolId === null || String(schoolId) === "") {
    throw new Error(`School ID is missing for "${school}"`);
  }

  const { data, error } = await apiFetch(
    `print-ads?school=${String(schoolId)}`,
  );
  if (error) throw new Error("Failed to load school prints ads");

  const mediaData = (data as ResponseInterface)?.printAds ?? {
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
            endpoint="print-ads"
          />
        )}
      </div>
    </div>
  );
}
