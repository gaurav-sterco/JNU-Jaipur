"use client";

import { useEffect } from "react";

// Remembers which school a program link was clicked from, without using the URL.
export default function RememberSchool() {
  useEffect(() => {
    const remember = (event: Event) => {
  const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
  const section = link?.pathname.match(/^\/(programs|faculty|news-events|industrial-visit|extra-curricular|testimonials|alumni)\/[^/]+$/)?.[1];
  if (!section) return;
  const cookie = {
  programs: "programSchool",
  faculty: "facultySchool",
  "news-events": "newsSchool",
  "industrial-visit": "industrialVisitSchool",
  "extra-curricular": "extraCurricularSchool",
  testimonials: "testimonialSchool",
  alumni: "alumniSchool",
}[section];

  const current = window.location.pathname;
  // From one detail page to another: keep the saved school
  if (/^\/(programs|faculty|news-events|industrial-visit|extra-curricular|testimonials|alumni)\/[^/]+$/.test(current)) return;

  const school = current.match(/^\/school\/([^/]+)/)?.[1];
  document.cookie = school
    ? `${cookie}=${school}; path=/; SameSite=Lax`
    : `${cookie}=; path=/; max-age=0`;
};

    // click: normal and keyboard. The others: "open in new tab"
    const events = ["click", "auxclick", "contextmenu"];
    events.forEach((name) => document.addEventListener(name, remember, true));
    return () =>
      events.forEach((name) => document.removeEventListener(name, remember, true));
  }, []);

  return null;
}