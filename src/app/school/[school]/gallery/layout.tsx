import MainWrapper from "@/components/MainWrapper";
import InnerHead from "@/components/header/InnerHead/InnerHead";
import SchoolHeader from "@/components/header/SchoolHeader";
import apiFetch from "@/lib/api";
import { notFound } from "next/navigation";
import "@/styles/protected/globals.css";
import "@/styles/inner.css";
import "@/app/(common)/(inner)/(happenings)/happenings.css";

export default async function SchoolGalleryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<unknown>;
}) {
  const { school } = (await params) as { school: string };
  const { data, error } = await apiFetch(`school/${school}/gallery`);

  if (error) notFound();

  return (
    <>
      <SchoolHeader
        parentSlug="school"
        slug={school}
        customClass="school_header school_inner_header"
      />
      <MainWrapper>
        <main className="site_main">
          <InnerHead headData={data?.data} parentSlug="school" />
          {children}
        </main>
      </MainWrapper>
    </>
  );
}
