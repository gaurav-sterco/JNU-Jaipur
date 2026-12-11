"use server"

import apiFetch from "@/lib/api"
import { hasNextPage } from "@/lib/pagination"

interface LoadMoreParams {
    page: number
    school?: string
    department?: string
    date?: string
    endpoint?: "news-events" | "convocation-news-events"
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
        : data?.newsAndEvents

    return{
        data:newsAndEvents?.data ?? [],
        hasMore:hasNextPage(newsAndEvents),
        currentPage: newsAndEvents?.current_page ?? page,
    }
} 