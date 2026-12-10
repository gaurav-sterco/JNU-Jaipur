"use client"
import PaginationWrapper from "@/components/pagination/PaginationWrapper";
import Image from "next/image";
// import Lightbox2 from "@/components/common/Lightbox2";

interface DataInterface {
    id: number
    image: string;
    thumbnail:string;
}

interface GalleryListProps {
    galleryData:{
        data: DataInterface[];
        current_page:number;
        last_page:number;
    }
}

export default function GalleryGrid({ galleryData }: GalleryListProps) {
    return (
        <>
            {/* <Lightbox2 /> */}
            <div className="gallery_grid">
                {galleryData?.data?.map((item, index) => (
                    <a
                        key={item.id}
                        className="gallery_boxx"
                        href={item.thumbnail}
                        data-lightbox="event-gallery-page"
                        aria-label={`Open gallery image ${index + 1}`}
                    >
                        <Image
                            src={item.thumbnail}
                            alt="Gallery image"
                            width={760}
                            height={600}
                            loading="lazy"
                        />
                    </a>
                ))}
            </div>
            <PaginationWrapper
                currentPage={galleryData?.current_page || 1}
                totalPages={galleryData?.last_page || 1}
            />
        </>
    );
}