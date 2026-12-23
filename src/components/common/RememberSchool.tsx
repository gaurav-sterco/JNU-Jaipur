"use client";

import { useEffect } from "react";

// Remembers which school a program link was clicked from, without using the URL.
export default function RememberSchool() {
  useEffect(() => {
    const remember = (event: Event) => {
      const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || !/^\/programs\/[^/]+$/.test(link.pathname)) return;

      const current = window.location.pathname;
      // From one program detail page to another: keep the same school
      if (/^\/programs\/[^/]+$/.test(current)) return;

      const school = current.match(/^\/school\/([^/]+)/)?.[1];
      document.cookie = school
        ? `programSchool=${school}; path=/; SameSite=Lax`
        : "programSchool=; path=/; max-age=0";
    };

    // click: normal and keyboard. The others: "open in new tab"
    const events = ["click", "auxclick", "contextmenu"];
    events.forEach((name) => document.addEventListener(name, remember, true));
    return () =>
      events.forEach((name) => document.removeEventListener(name, remember, true));
  }, []);

  return null;
}