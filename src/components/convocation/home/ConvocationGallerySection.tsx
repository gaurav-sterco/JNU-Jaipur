"use client";

import Image from "next/image";
import { useEffect } from "react";
import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "@fancyapps/ui/dist/fancybox/fancybox.css";
import "swiper/css";
import "swiper/css/navigation";

const galleryImages = Array.from(
  { length: 12 },
  (_, index) => `/images/event-${index + 1}.webp`,
);

export default function ConvocationGallerySection({data}:{data:any}) {
  useEffect(() => {
    let cancelled = false;
    let unbind: (() => void) | undefined;

    void import("@fancyapps/ui")
      .then(({ Fancybox }) => {
        if (cancelled) return;

        const selector = '[data-fancybox="event-gallery"]';
        Fancybox.bind(selector, {
          Carousel: {
            infinite: true,
            Thumbs: false,
            Toolbar: {
              display: {
                left: ["counter"],
                right: ["fullscreen", "close"],
              },
            },
          },
        });
        unbind = () => Fancybox.unbind(selector);
      })
      .catch((error: unknown) => {
        console.error("Failed to initialize the Convocation gallery:", error);
      });

    return () => {
      cancelled = true;
      unbind?.();
    };
  }, []);

  return (
    <div className="full-width">
        <div className="max-content-lg pe-lg-0 me-lg-0">
          <div className="alumni_slider_section">
            <Swiper
              className="alumni_swiper"
              modules={[Navigation]}
              navigation={{
                nextEl: ".alumni-next",
                prevEl: ".alumni-prev",
              }}
              slidesPerView={1.15}
              spaceBetween={12}
              breakpoints={{
                576: { slidesPerView: 2, spaceBetween: 12 },
                992: { slidesPerView: 3, spaceBetween: 3 },
                1200: { slidesPerView: 3.7, spaceBetween: 3 },
              }}
            >
              {galleryImages.map((image, index) => (
                <SwiperSlide key={image}>
                  <figure className="gallery_boxx">
                    <a
                      href={image}
                      data-fancybox="event-gallery"
                      aria-label={`Open convocation gallery image ${index + 1}`}
                    >
                      <Image
                        src={image}
                        alt={`Convocation gallery image ${index + 1}`}
                        width={900}
                        height={650}
                        className="img-fluid w-100"
                      />
                    </a>
                  </figure>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
  );
}
