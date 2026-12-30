"use server"

import apiFetch from "@/lib/api"
import { hasNextPage } from "@/lib/pagination"
import { getImageProxyUrl } from "@/lib/imageProxy"

interface LoadMoreParams {
    page: number
    school?: string
    department?: string
    date?: string
    endpoint?: "news-events" | "extra-curricular" | "industrial-visit" | "blog" | "convocation-news-events" | "webinars"
}

export async function loadMoreNews({page, school, department, date, endpoint = "news-events"}:LoadMoreParams){
    const query = new URLSearchParams();
    query.set('page', String(page));
    if (school) query.set('school', school)
    if (department) query.set('department', department)
    if (date) query.set('date', date)

    const {data, error} = await apiFetch(`${endpoint}?${query.toString()}`)

    if (error) {
        return { data: [], hasMore: false, error: true }
    }

    const newsAndEvents = endpoint === "convocation-news-events"
        ? data?.data
        : endpoint === "extra-curricular"
            ? data?.extraCurricular
            : endpoint === "industrial-visit"
                ? data?.industrialVisit
                : endpoint === "blog"
                    ? data?.data
                    : endpoint === "webinars"
                        ? data
                        : data?.newsAndEvents

    const dataItems = (newsAndEvents?.data ?? []).map((item: Record<string, unknown>) =>
        endpoint === "blog" || endpoint === "webinars"
            ? {
                id: item.id,
                name: item.title,
                date: item.date,
                image: getImageProxyUrl(item.image as string),
                slug: item.slug,
            }
            : item
    )

    return{
        data:dataItems,
        hasMore:hasNextPage(newsAndEvents),
        currentPage: newsAndEvents?.current_page ?? page,
    }
} 

export async function filterNews({ school, department, date }: { school: string; department?: string; date?: string }) {
    const query = new URLSearchParams({ school });
    if (department) query.set('department', department)
    if (date) query.set('date', date)

    const { data, error } = await apiFetch(`news-events?${query.toString()}`)

    if (error) throw new Error('Failed to load news and events')

    return {
        news: data?.newsAndEvents?.data ?? [],
        featured: data?.featuredNewsAndEvents ?? [],
        hasMore: hasNextPage(data?.newsAndEvents),
    }
}