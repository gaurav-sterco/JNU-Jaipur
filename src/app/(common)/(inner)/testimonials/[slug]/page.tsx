import Image from "next/image";
import { notFound } from "next/navigation";
import apiFetch from "@/lib/api";
import SchoolHeader from "@/components/header/SchoolHeader";
import BackBtn from "@/components/common/BackBtn";
import "@/app/(common)/(inner)/leadership-management/[slug]/leadership.css";
import { cookies } from "next/headers";

interface TestimonialDetail {
  name: string;
  image: string | null;
  video: string | null;
  video_url: string | null;
  year: string | number | null;
  course: string | null;
  description: string | null;
  profile_image: string | null;
  type: string | null;
  detail_image: string | null;
}

interface TestimonialDetailResponse {
  status: boolean;
  testimonial_details: {
    detail: TestimonialDetail;
  };
}

export default async function TestimonialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieValue = (await cookies()).get("testimonialSchool")?.value;
  const school = cookieValue && /^[a-z0-9-]+$/.test(cookieValue) ? cookieValue : undefined;
  const { data, error } = await apiFetch(
    `testimonials/${encodeURIComponent(slug)}`,
  );

  if (error) {
    throw new Error("Failed to load testimonial details");
  }

  if (!data?.status || !data?.testimonial_details?.detail) {
    notFound();
  }

  const testimonial = (data as TestimonialDetailResponse).testimonial_details.detail;

  return (
    <>
    <div />
      {school && (
        <SchoolHeader
          parentSlug="school"
          slug={school}
          customClass="school_inner_header school_header testimonial_school_header"
        />
      )}
      <section className="testimonials_detail_section">
        <div className="container-fluid">
          <div className="testimonials_path">
            <div className="container">
              <div className="testimonials_main">
                <div className="testimonials_image_sec">
                  <figure>
                    {testimonial.detail_image ? (
                      <Image
                        src={testimonial.detail_image}
                        className="img-fluid"
                        alt={testimonial.name}
                        width={575}
                        height={675}
                        loading="lazy"
                      />
                    ) : null}
                  </figure>
                </div>
                <div className="testimonials_content_sec">
                  {testimonial.description && (
                    <p
                      className="content_16_26"
                      dangerouslySetInnerHTML={{ __html: testimonial.description }}
                    />
                  )}
                  <div className="author_details">
                    <h4>{testimonial.name}</h4>
                    {testimonial.course && (
                      <p className="designation">{testimonial.course}</p>
                    )}
                    {testimonial.year && (
                      <p className="designation">{testimonial.year}</p>
                    )}
                  </div>
                  <div className="bottom_line"></div>
                </div>
              </div>
            </div>
          </div>

          <BackBtn className="back_btn" />

        </div>
        
      </section>
      
    </>
  );
}
