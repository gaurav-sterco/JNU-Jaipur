"use client";

import { createContext, useContext, useState } from "react";

export interface ProgramFilters {
  search?: string;
  duration?: string;
  degree?: string;
  specialization?: string;
}

interface SchoolProgramsValue {
  schoolId: string;
  filters: ProgramFilters;
  setFilters: React.Dispatch<React.SetStateAction<ProgramFilters>>;
}

const SchoolProgramsContext = createContext<SchoolProgramsValue | null>(null);

export function SchoolProgramsProvider({
  schoolId,
  children,
}: {
  schoolId: string;
  children: React.ReactNode;
}) {
  const [filters, setFilters] = useState<ProgramFilters>({});

  return (
    <SchoolProgramsContext.Provider value={{ schoolId, filters, setFilters }}>
      {children}
    </SchoolProgramsContext.Provider>
  );
}

export function useSchoolPrograms() {
  return useContext(SchoolProgramsContext);
}