import "@/styles/inner.css";
import "@/app/(common)/(inner)/(happenings)/happenings.css";
import apiFetch from "@/lib/api";
import notFound from "../not-found";

export default async function ExtraCurricularLayout({children}: {children: React.ReactNode}) {
    const {data, error} = await apiFetch(`cms/extra-curricular`);
    if(error) notFound();
    return children;
}
