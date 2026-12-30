import NoData from "@/components/ui/NoData";
import apiFetch from "@/lib/api";
import NewsFilter from "@/app/news-events/NewsFilter";
import GalleryGrid from "@/app/(common)/(inner)/(happenings)/gallery/GalleryGrid";

interface GalleryDataInterface {
  title: string;
  thumbnail: string;
  date: string;
  slug: string;
  id: number;
  mapping_items?: {
    images?: { image: string }[];
  };
}

interface GalleryResponseInterface {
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
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SchoolGalleryPage({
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

  if (navigationError) {
    throw new Error("Failed to load school information for gallery");
  }
  if (departmentError) {
    throw new Error("Failed to load departments for gallery");
  }

  const schoolId = (navigationData as SchoolNavigationResponse | null)?.schoolId;
  if (
    schoolId === undefined ||
    schoolId === null ||
    String(schoolId) === ""
  ) {
    throw new Error(`School ID is missing for "${school}"`);
  }

  const query = new URLSearchParams({ school: String(schoolId) });
  if (department) query.set("department", department);
  if (date) query.set("date", date);

  const { data, error } = await apiFetch(`gallery?${query.toString()}`);
  if (error) {
    throw new Error("Failed to load school gallery");
  }

  const galleryData =
    (data as GalleryResponseInterface)?.gallery ?? {
      data: [],
      next_page_url: null,
    };

  return (
    <div className="gallery_sec leadership_detail_section">
      <div className="container">
        <NewsFilter
          departments={departmentData?.data ?? []}
          departmentYearOnly
        />
        {galleryData.data.length === 0 && <NoData />}
        {galleryData.data.length > 0 && (
          <GalleryGrid
            galleryData={galleryData.data}
            filters={{
              school: String(schoolId),
              department,
              date,
            }}
            hasMoreInitially={Boolean(galleryData.next_page_url)}
          />
        )}
      </div>
    </div>
  );
}
