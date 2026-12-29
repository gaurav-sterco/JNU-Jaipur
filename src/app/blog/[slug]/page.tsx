import apiFetch from "@/lib/api";
import { notFound } from "next/navigation";
import BackBtn from "@/components/common/BackBtn";
import NewsDetailActions from "@/app/news-events/[slug]/NewsDetailActions";
import NoData from "@/components/ui/NoData";
import Header from "@/components/header/Header";
import MainWrapper from "@/components/MainWrapper";
import Image from "next/image";
import { getImageProxyUrl, proxyBlogHtmlImages } from "@/lib/imageProxy";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogDetailPage({
  params,
}: BlogDetailPageProps) {
  const { slug } = await params;
  const { data, error } = await apiFetch(`blog/${slug}`);

  if (error || !data?.status) notFound();

  const blog = data?.data?.detail;
  if (!blog) notFound();
  const blogImage = getImageProxyUrl(blog.image);
  const description = proxyBlogHtmlImages(blog.description);

  return (
    <>
      <Header />
      <MainWrapper>
        <main className="site_main">
          <section className="inner_head">
            <div className="container">
              <div className="news_detail_header">
                {blog.date && <p>{blog.date}</p>}
                {blog.title && (
                  <h1 dangerouslySetInnerHTML={{ __html: blog.title }} />
                )}
                <NewsDetailActions title={blog.title} />
              </div>
            </div>
          </section>

          <section className="news_event_detail_sec">
            <div className="container">
              <div className="news_event_grid">
                <div className="news_detail">
                  {blogImage && (
                    <div className="news_detail_image">
                      <Image
                        src={blogImage}
                        alt={blog.title || "Blog"}
                        width={1200}
                        height={700}
                      />
                    </div>
                  )}
                  {description ? (
                    <div
                      className="details_data"
                      dangerouslySetInnerHTML={{ __html: description }}
                    />
                  ) : (
                    <NoData />
                  )}
                  <BackBtn />
                </div>
              </div>
            </div>
          </section>
        </main>
      </MainWrapper>
    </>
  );
}
