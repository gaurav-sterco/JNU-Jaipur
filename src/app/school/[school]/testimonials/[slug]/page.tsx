import { redirect } from "next/navigation";

export default async function SchoolTestimonialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/testimonials/${encodeURIComponent(slug)}`);
}