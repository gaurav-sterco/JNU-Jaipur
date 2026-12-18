import type Swiper from "swiper";

const SELECTOR = ".placement_slider.cms-placement-slider:not([data-swiper-init])";
const MAX_PER_VIEW = 2;

export async function initCmsPlacementSlider(
  root: HTMLElement,
): Promise<() => void> {
  const sliders = Array.from(root.querySelectorAll<HTMLElement>(SELECTOR));
  if (!sliders.length) return () => {};

  const [{ default: SwiperCore }, { Autoplay, Navigation }] = await Promise.all([
    import("swiper"),
    import("swiper/modules"),
  ]);
  await import("swiper/css");

  if (!root.isConnected) return () => {};

  const entries: { el: HTMLElement; swiper: Swiper }[] = [];

  sliders.forEach((el) => {
    if (el.dataset.swiperInit) return;

    const slideCount = el.querySelectorAll(".swiper-slide").length;
    if (!slideCount) return;

    const scope =
      el.closest<HTMLElement>(".am_chair_evtbx") ?? el.parentElement ?? el;
    const nextEl = scope.querySelector<HTMLElement>(".arival-next");
    const prevEl = scope.querySelector<HTMLElement>(".arival-prev");
    const canLoop = slideCount > MAX_PER_VIEW;

    const swiper = new SwiperCore(el, {
      modules: [Autoplay, Navigation],
      loop: canLoop,
      rewind: !canLoop,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      speed: 2000,
      slidesPerView: 1,
      spaceBetween: 0,
      grabCursor: true,
      navigation: nextEl && prevEl ? { nextEl, prevEl } : false,
      breakpoints: {
        320: { slidesPerView: 1, spaceBetween: 10 },
        768: { slidesPerView: 2, spaceBetween: 20 },
        992: { slidesPerView: 2, spaceBetween: 25 },
        1200: { slidesPerView: 2, spaceBetween: 26 },
      },
    });

    el.dataset.swiperInit = "true";
    entries.push({ el, swiper });
  });

  return () => {
    entries.forEach(({ el, swiper }) => {
      swiper.destroy(true, true);
      delete el.dataset.swiperInit;
    });
  };
}
