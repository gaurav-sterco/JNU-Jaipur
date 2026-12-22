import { redirect } from "next/navigation";

export default async function SchoolTestimonialDetailPage({
  params,
}: {
  params: Promise<{ school: string; slug: string }>;
}) {
  const { school, slug } = await params;
  redirect(`/testimonials/${encodeURIComponent(slug)}?school=${encodeURIComponent(school)}`);
}
