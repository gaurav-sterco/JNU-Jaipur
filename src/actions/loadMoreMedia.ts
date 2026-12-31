"use server"

import apiFetch from "@/lib/api"

interface LoadMoreParams {
    page: number
    school?: string
    department?: string
    date?: string
    endpoint?: "media-coverage" | "print-ads"
}

export async function loadMoreMedia({page, school, department, date, endpoint = "media-coverage"}:LoadMoreParams){
    const query = new URLSearchParams();
    query.set('page', String(page));
    if (school) query.set('school', school)
    if (department) query.set('department', department)
    if (date) query.set('date', date)

    const {data, error} = await apiFetch(`${endpoint}?${query.toString()}`)

    if (error) {
        return { data: [], hasMore: false, error: true }
    }

    const mediaData = endpoint === "print-ads" ? data?.printAds : data?.data

    return{
        data:mediaData?.data ?? [],
        hasMore:Boolean(mediaData?.next_page_url),
        currentPage: mediaData?.current_page ?? page,
    }
} 