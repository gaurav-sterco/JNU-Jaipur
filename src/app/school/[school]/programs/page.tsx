import apiFetch from "@/lib/api";
import { notFound } from "next/navigation";
import ProgramsOffered from "@/components/parser/programs-offered/ProgramsOffered";
import { SchoolProgramsProvider } from "@/context/SchoolProgramsContext";
import "@/components/homepage/placement/placement.css";
import "@/components/homepage/research/research.css";
import "@/components/homepage/alumni/alumni.css";
import "@/components/homepage/happenings/happenings.css";
import "@/components/homepage/faqs/faq.css";
import "@/styles/common/statsWrapper.css";
import "../school.css";

export default async function SchoolPages({
  params,
}: {
  params: Promise<{ school: string }>;
}) {
  const { school } = await params;

  const { data, error } = await apiFetch(`schools`);

  if (error || !data.status) {
    return notFound();
  }

  const currentSchool = data.data.find(
    (item: { id: number; slug: string }) => item.slug === school,
  );

  if (!currentSchool) {
    return notFound();
  }

  const schoolId = String(currentSchool.id);

  return (
    <section className="program_section">
      <div className="container">
        <SchoolProgramsProvider key={schoolId} schoolId={schoolId}>
          <ProgramsOffered searchParams={{school:schoolId}} />
        </SchoolProgramsProvider>
      </div>
    </section>
  );
}
