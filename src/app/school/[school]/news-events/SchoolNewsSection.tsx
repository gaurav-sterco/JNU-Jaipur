"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { filterNews } from "@/actions/loadMoreNews";
import FeaturedNews from "@/components/news/FeaturedNews";
import { BASE_URL } from "@/config/config";
import NewsFilter from "./NewsFilter";
import NewsList from "./NewsList";

interface Props {
    schoolId: string;
    departments: { id: number; name: string }[];
    initial: Awaited<ReturnType<typeof filterNews>>;
}

export default function SchoolNewsSection({ schoolId, departments, initial }: Props) {
    const [filters, setFilters] = useState({ department: "", date: "" });
    const isFiltered = Boolean(filters.department || filters.date);

    const filtered = useQuery({
        queryKey: ["school-news", schoolId, filters],
        queryFn: () => filterNews({ school: schoolId, ...filters }),
        enabled: isFiltered,
    });

    const result = isFiltered ? filtered.data : initial;
    const key = `${schoolId}-${filters.department}-${filters.date}`;

    return (
        <>
            <NewsFilter
                departments={departments}
                department={filters.department}
                date={filters.date}
                onChange={(name, value) => setFilters((prev) => ({ ...prev, [name]: value }))}
            />

            {filtered.isError ? (
                <p>Failed to load news and events.</p>
            ) : !result ? (
                <p>Loading...</p>
            ) : (
                <>
                    {result.featured.length > 0 && (
                        <FeaturedNews key={key} data={result.featured} slug="news-events" />
                    )}

                    {result.news.length === 0 ? (
                        <div className="news_empty_state">
                            <p>No news or events found{isFiltered ? " for the selected filters." : "."}</p>
                        </div>
                    ) : (
                        <NewsList
                            key={key}
                            initialData={result.news}
                            slug={`${BASE_URL}news-events`}
                            filters={{ school: schoolId, ...filters }}
                            hasMoreInitially={result.hasMore}
                        />
                    )}
                </>
            )}
        </>
    );
}