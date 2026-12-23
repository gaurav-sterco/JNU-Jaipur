import apiFetch from '@/lib/api'
import NewsFilter from './NewsFilter';
import FeaturedNews from '@/components/news/FeaturedNews';
import NewsList from './NewsList';
import "@/app/(common)/(inner)/(happenings)/happenings.css";
import { BASE_URL } from '@/config/config';
import { hasNextPage, type PaginationMetadata } from '@/lib/pagination';
import { filterNews } from '@/actions/loadMoreNews';
import SchoolNewsSection from './SchoolNewsSection';

interface DataInterface {
    name: string;
    date: string;
    id: number;
    image: string;
    slug: string;
}

interface FeaturedNewsInterface {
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

interface NewsResponseInterface {
    newsAndEvents: {
        data: DataInterface[];
    } & PaginationMetadata;
    featuredNewsAndEvents: FeaturedNewsInterface[]
}

interface PageProps {
    params: Promise<{ school: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

interface SchoolNavigationResponse {
    schoolId?: string | number
}

export default async function NewsEventsPage({ params, searchParams }: PageProps) {
    const { school } = await params;
    const resolvedSearchParams = await searchParams;

    const department = typeof resolvedSearchParams.department === 'string' ? resolvedSearchParams.department : undefined;
    const date = typeof resolvedSearchParams.date === 'string' ? resolvedSearchParams.date : undefined;

    const [{ data: navigationData, error: navigationError }, { data: departmentData, error: departmentError }] = await Promise.all([
        apiFetch(`school/${school}/navigation?q=header`),
        apiFetch('departments'),
    ]);

    if (navigationError) {
        throw new Error('Failed to load school information for news and events');
    }

    if (departmentError) {
        throw new Error('Failed to load departments for news and events');
    }

    const schoolId = (navigationData as SchoolNavigationResponse | null)?.schoolId;
    if (schoolId === undefined || schoolId === null || String(schoolId) === '') {
        throw new Error(`School ID is missing for "${school}"`);
    }

    const query = new URLSearchParams({ school: String(schoolId) });
    if (department) query.set('department', department);
    if (date) query.set('date', date);

    const { data, error } = await apiFetch(`news-events?${query.toString()}`);

    if (error) {
        throw new Error('Failed to load news and events')
    }

    const newsAndEvents = (data as NewsResponseInterface)?.newsAndEvents;
    const featuredNews = (data as NewsResponseInterface)?.featuredNewsAndEvents ?? [];

    const initial = await filterNews({ school: String(schoolId) });

    return (
        <div className="gallery_sec leadership_detail_section">
            <div className="container">
                <SchoolNewsSection
                    schoolId={String(schoolId)}
                    departments={departmentData?.data ?? []}
                    initial={initial}
                />
            </div>
        </div>
    )
}