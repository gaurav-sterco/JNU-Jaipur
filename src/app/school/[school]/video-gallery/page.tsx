import NoData from "@/components/ui/NoData";
import apiFetch from "@/lib/api";
import GalleryGrid from "@/app/(common)/(inner)/(happenings)/video-gallery/GalleryGrid";

interface GalleryDataInterface {
  name: string;
  thumbnail_image: string;
  date: string;
  slug: string;
  id: number;
  mapping_items?: {
    video_links?: { video_link: string; video_title?: string | null }[];
  };
}

interface ResponseInterface {
  gallery: {
    data: GalleryDataInterface[];
    next_page_url: string | null;
  };
}

interface SchoolNavigationResponse {
  schoolId?: string | number;
}

interface PageProps {
  params: Promise<{ school: string }>;
}

export default async function SchoolVideoGalleryPage({ params }: PageProps) {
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
    `video-gallery?school=${String(schoolId)}`,
  );
  if (error) throw new Error("Failed to load school video gallery");

  const galleryData = (data as ResponseInterface)?.gallery ?? {
    data: [],
    next_page_url: null,
  };

  return (
    <div className="gallery_sec leadership_detail_section">
      <div className="container">
        {galleryData.data.length === 0 && <NoData />}
        {galleryData.data.length > 0 && (
          <GalleryGrid
            galleryData={galleryData.data}
            filters={{ school: String(schoolId) }}
            hasMoreInitially={Boolean(galleryData.next_page_url)}
          />
        )}
      </div>
    </div>
  );
}
