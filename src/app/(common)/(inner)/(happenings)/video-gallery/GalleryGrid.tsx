"use client"
import { useState, useRef, useTransition } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { loadMoreGallery } from "@/actions/loadMoreGallery";
import "swiper/css";
import "swiper/css/pagination";

const getYouTubeEmbedUrl = (url: string) => {
    try {
        const parsed = new URL(url);
        let videoId = "";

        if (parsed.hostname === "youtu.be") {
            videoId = parsed.pathname.slice(1);
        } else if (parsed.hostname.includes("youtube.com")) {
            videoId = parsed.searchParams.get("v") || "";
            if (!videoId && parsed.pathname.startsWith("/embed/")) {
                videoId = parsed.pathname.split("/")[2] || "";
            }
            if (!videoId && parsed.pathname.startsWith("/shorts/")) {
                videoId = parsed.pathname.split("/")[2] || "";
            }
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        }
    } catch {
        return url;
    }

    return url;
};

const formatDate = (date: string) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
};

interface DataInterface {
    date: string
    id: number
    slug: string;
    thumbnail_image: string;
    name: string;
    mapping_items?: {
        video_links?: { video_link: string; video_title?: string | null }[];
    };
}

interface GalleryListProps {
    galleryData: DataInterface[]
    hasMoreInitially: boolean
    filters: { school?: string; department?: string; date?: string }
}

export default function GalleryGrid({ galleryData, hasMoreInitially, filters }: GalleryListProps) {
    const [updatedData, setUpdatedData] = useState(galleryData)
    const [page, setPage] = useState(1)
    const [isOpen, setIsOpen] = useState(false);
    const [hasMore, setHasMore] = useState(hasMoreInitially)
    const [activeIndex, setActiveIndex] = useState(0);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const swiperRef = useRef<SwiperType | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleLoadMore = () => {
        startTransition(async () => {
            const nextPage = page + 1;
            const result = await loadMoreGallery({ page: nextPage, ...filters, endpoint: "video-gallery" })

            setUpdatedData((prev) => [...prev, ...result.data])
            setHasMore(result.hasMore)
            setPage(nextPage)
        })
    }

    const openModal = (index: number) => {
        setActiveIndex(index);
        setActiveImageIndex(0);
        setIsOpen(true);
    };

    const closeModal = () => setIsOpen(false);

    const activeItem = updatedData[activeIndex];
    const activeVideos = activeItem?.mapping_items?.video_links
        ?.filter(({ video_link }) => Boolean(video_link)) ?? [];
    const slides = activeVideos;
    const activeVideoTitle =
        slides[activeImageIndex]?.video_title || activeItem?.name || "Video";
    const isPrevDisabled = activeImageIndex === 0;
    const isNextDisabled = activeImageIndex >= slides.length - 1;

    return (
        <>
            <div className="gallery_listing">
                {updatedData.map((item, index) => (
                    <div
                        key={item.id}
                        className="gallery_box cursor-pointer"
                        onClick={() => openModal(index)}
                    >
                        <Image
                            src={item?.thumbnail_image ? item.thumbnail_image : `/images/placeholders/hapennig_gallery_placeholder.webp`}
                            alt={item.name}
                            width={760}
                            height={600}
                            loading="lazy"
                        />
                        <div className="gallery_overlay">
                            {item?.date && <span>{formatDate(item.date)}</span>}
                            {item.name && <h4 dangerouslySetInnerHTML={{ __html: item.name }} />}
                        </div>
                    </div>
                ))}
            </div>

            {hasMore && (
                <div className="load_more_btn">
                    <button className="load_btn" onClick={handleLoadMore} disabled={isPending}>
                        {isPending ? 'Loading...' : 'Load More'}
                        <span>
                            <img src="/images/icons/nav-arrow-next.svg" className="img-fluid" alt="arrow" />
                        </span>
                    </button>
                </div>
            )}


            {isOpen && (
                <div className="gallery_modal" style={{ display: "flex" }}>
                    <div className="gallery_wrap">
                        <button className="gallery_close" onClick={closeModal}>
                            ✕
                        </button>

                        {slides.length === 0 ? (
                            <div className="gallery_info">No video available.</div>
                        ) : (
                        <Swiper
                            modules={[Pagination]}
                            loop={false}
                            initialSlide={0}
                            allowTouchMove={slides.length > 1}
                            pagination={slides.length > 1 ? {
                                el: ".gallery_pagination",
                                clickable: true,
                                bulletClass: "gallery_pagination_bullet",
                                bulletActiveClass: "gallery_pagination_bullet_active",
                            } : false}
                            onSwiper={(swiper) => {
                                swiperRef.current = swiper;
                            }}
                            onSlideChange={(swiper) => {
                                setActiveImageIndex(swiper.realIndex);
                            }}
                            className="gallerySwiper"
                        >
                            {slides.map((video, index) => (
                                <SwiperSlide key={`${video.video_link}-${index}`}>
                                    <iframe
                                        src={getYouTubeEmbedUrl(video.video_link)}
                                        title={video.video_title || activeItem?.name || "Video"}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        style={{ width: "100%", height: "70vh", border: 0 }}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                        )}

                        {slides.length > 1 && (
                            <div className="gallery_pagination" />
                        )}

                        <div className="gallery_info">
                            {activeItem?.date && (
                                <div className="gallery_date">{formatDate(activeItem.date)}</div>
                            )}
                            {activeVideoTitle && (
                                <div
                                    className="gallery_title"
                                    dangerouslySetInnerHTML={{ __html: activeVideoTitle }}
                                />
                            )}
                            {slides.length > 1 && (
                                <div className="gallery_nav">
                                    <button
                                        type="button"
                                        className="gallery_prev cursor-pointer"
                                        onClick={() => swiperRef.current?.slidePrev()}
                                        disabled={isPrevDisabled}
                                        aria-label="Previous image"
                                    >
                                        <img src="/images/icons/left_arrow.svg" alt="" />
                                    </button>
                                    <button
                                        type="button"
                                        className="gallery_next cursor-pointer"
                                        onClick={() => swiperRef.current?.slideNext()}
                                        disabled={isNextDisabled}
                                        aria-label="Next image"
                                    >
                                        <img src="/images/icons/right_arrow.svg" alt="" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}