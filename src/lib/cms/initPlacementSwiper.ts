import Swiper from "swiper";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export function InitPlacementSwiper(root: HTMLElement): () => void {
  const instances: Swiper[] = [];
  const elements = Array.from(
    root.querySelectorAll<HTMLElement>(
      ".school_placement_logo_swiper:not([data-swiper-init])",
    ),
  );

  elements.forEach((el) => {
    const nextEl = el.querySelector<HTMLElement>(".swiper-button-next");
    const prevEl = el.querySelector<HTMLElement>(".swiper-button-prev");
    const paginationEl = el.querySelector<HTMLElement>(".swiper-pagination");

    const swiper = new Swiper(el, {
      modules: [Navigation, Pagination, Autoplay],
      loop: true,
      speed: 800,
      grabCursor: true,
      slidesPerView: 1,
      spaceBetween: 0,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      navigation: nextEl && prevEl ? { nextEl, prevEl } : false,
      pagination: paginationEl ? { el: paginationEl, clickable: true } : false,
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 3 },
        992: { slidesPerView: 4 },
        1200: { slidesPerView: 6 },
      },
      observer: true,
      observeParents: true,
      observeSlideChildren: true,
    });

    el.setAttribute("data-swiper-init", "true");
    instances.push(swiper);
  });

  return () => {
    instances.forEach((s) => s.destroy(true, true));
    elements.forEach((el) => el.removeAttribute("data-swiper-init"));
  };
}