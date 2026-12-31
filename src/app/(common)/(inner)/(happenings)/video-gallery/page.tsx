import NoData from '@/components/ui/NoData';
import apiFetch from '@/lib/api'
import GalleryGrid from './GalleryGrid';

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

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

interface GalleryResponseInterface {
    gallery: {
        data: GalleryDataInterface[]
        next_page_url:string | null;
    }
}

export default async function VideoGalleryPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const school = typeof params.school === 'string' ? params.school : undefined;
    const query = new URLSearchParams();
    if (school) query.set('school', school);

    const { data, error } = await apiFetch(`video-gallery${query.toString()?`?${query.toString()}` : ''}`);

    if (error) {
        throw new Error('Failed to load Galleries')
    }

    const galleryData = (data as GalleryResponseInterface)?.gallery ?? { data: [], next_page_url:null };

    return (
        <>
            {galleryData?.data?.length === 0 && <NoData />}
            {galleryData?.data?.length > 0 && (
                <GalleryGrid
                    key={school ?? ""}
                    galleryData={galleryData.data}
                    filters={{ school }}
                    hasMoreInitially={Boolean(galleryData?.next_page_url)}
                />
            )}
        </>
    )
}