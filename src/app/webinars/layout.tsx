import "@/styles/inner.css";
import "@/app/(common)/(inner)/(happenings)/happenings.css";
import notFound from "../not-found";
import apiFetch from "@/lib/api";

export default async function WebinarsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, error } = await apiFetch(`cms/webinars`);
  if (error) notFound();
  return children;
}
