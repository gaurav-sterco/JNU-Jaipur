"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { loadMorePrograms } from "@/actions/loadMorePrograms";
import { useSchoolPrograms } from "@/context/SchoolProgramsContext";
import ProgramsLeftFilter from "./ProgramsLeftFilter";
import ProgramsListing from "./ProgramsListing";
import type { ProgramsDataInterface } from "./ProgramsOffered";
import ProgramSearch from "./ProgramSearch";

interface ProgramPropsInterface {
  search?: string;
  school?: string;
  duration?: string;
  degree?: string;
  specialization?: string;
  programsData: ProgramsDataInterface[];
  currentSlug: string;
  schoolSlug?: string;
  data: any;
}

export default function ProgramMainData({
  search,
  school,
  duration,
  degree,
  specialization,
  programsData,
  currentSlug,
  schoolSlug,
  data,
}: ProgramPropsInterface) {
  const [loading, isDataLoading] = useState(false);
  const [sidebarfilter, setsidebarfilter] = useState(false);

  const schoolPrograms = useSchoolPrograms();
  const filters = schoolPrograms
  ? { school: schoolPrograms.schoolId, ...schoolPrograms.filters }
  : { search, school, duration, degree, specialization };

  const hasContextFilters = Object.values(schoolPrograms?.filters ?? {}).some(Boolean);

  const filtered = useQuery({
    queryKey: ["school-programs", filters],
    queryFn: () => loadMorePrograms(1, filters),
    enabled: hasContextFilters,
  });

  const toggleSidebar = () => {
    setsidebarfilter((prev) => !prev);
  };

  return (
    <>
      <div className="prg_search">
        <ProgramSearch key={search ?? ""} isDataLoading={isDataLoading} />
        <div
          className={`progrm_filtersidebar ${sidebarfilter ? "active" : "hide"}`}
        > {sidebarfilter && (
        <div className="sidebar_overlay" onClick={toggleSidebar}></div>
    )}

          <button
    onClick={toggleSidebar}
    className={`toggle-btn ${sidebarfilter ? "hide_sidebar" : "show_sidebar"}`}
    aria-label={sidebarfilter ? "Hide Sidebar" : "Show Sidebar"}
></button>
          <aside className="sidebar">
            <div className="progrem_left">
              <ProgramsLeftFilter
                isDataLoading={isDataLoading}
                hideSchoolFilter={currentSlug === "school"}
              />
            </div>
          </aside>
        </div>
      </div>

      <div className="program_listing_grid">
        <div className="progrem_left">
          <ProgramsLeftFilter
            isDataLoading={isDataLoading}
            hideSchoolFilter={currentSlug === "school"}
          />
        </div>

        <ProgramsListing
            key={JSON.stringify(filters)}
            programsData={hasContextFilters ? (filtered.data?.data ?? []) : programsData}
            currentSlug={currentSlug}
            schoolSlug={schoolSlug}
            filters={filters}
            hasMoreInitially={hasContextFilters ? Boolean(filtered.data?.hasMore) : Boolean(data?.next_page_url)}
            loading={loading || filtered.isLoading}
        />
      </div>
    </>
  );
}
