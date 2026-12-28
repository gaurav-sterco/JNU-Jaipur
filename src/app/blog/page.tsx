import apiFetch from "@/lib/api";
import { getSlug } from "@/lib/getSlug";
import NewsList from "@/app/news-events/NewsList";
import HappeningsWrapper from "@/app/(common)/(inner)/(happenings)/HappeningsWrapper";
import InnerHead from "@/components/header/InnerHead/InnerHead";
import Header from "@/components/header/Header";
import { hasNextPage, type PaginationMetadata } from "@/lib/pagination";
import { getImageProxyUrl } from "@/lib/imageProxy";

interface BlogInterface {
  id: number;
  title: string;
  image: string;
  short_description: string;
  category: string;
  description: string;
  date: string;
  slug: string;
}

export default async function BlogPage() {
  const { data, error } = await apiFetch("blog");

  if (error) {
    throw new Error("Failed to load blogs");
  }

  const blog = data?.data as
    | ({ data: BlogInterface[] } & PaginationMetadata)
    | undefined;
  const slug = await getSlug();
  const items =
    blog?.data?.map((item) => ({
      id: item.id,
      name: item.title,
      date: item.date,
      image: getImageProxyUrl(item.image),
      slug: item.slug,
    })) ?? [];

  return (
    <>
      <Header />
      <main className="site_main">
        <InnerHead headData={{ name: "Blog" }} />

        <HappeningsWrapper filters={null}>
          {items.length === 0 ? (
            <div className="news_empty_state">
              <p>No blogs found.</p>
            </div>
          ) : (
            <NewsList
              initialData={items}
              slug={slug}
              filters={{}}
              hasMoreInitially={hasNextPage(blog)}
              endpoint="blog"
            />
          )}
        </HappeningsWrapper>
      </main>
    </>
  );
}
