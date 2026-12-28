import "@/styles/inner.css";
import "@/app/(common)/(inner)/(happenings)/happenings.css";
import notFound from "../not-found";
import apiFetch from "@/lib/api";

export default async function IndustrialVisitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, error } = await apiFetch(`cms/extra-curricular`);
  if (error) notFound();
  return children;
}
