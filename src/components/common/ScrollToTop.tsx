"use client"
import { usePathname } from "next/navigation";
import { useEffect } from "react";

function scrollToCurrentHash() {
    const hash = window.location.hash;
    if (!hash) return () => {};

    let attempts = 0;
    let timeoutId: number | undefined;
    let observer: MutationObserver | undefined;

    const scrollToHash = () => {
        const id = decodeURIComponent(hash.slice(1));
        const target = document.getElementById(id);

        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            observer?.disconnect();
            return true;
        }

        return false;
    };

    if (!scrollToHash()) {
        observer = new MutationObserver(() => {
            if (scrollToHash()) observer?.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });

        const retry = () => {
            attempts += 1;
            if (scrollToHash() || attempts >= 30) {
                observer?.disconnect();
                return;
            }
            timeoutId = window.setTimeout(retry, 100);
        };

        timeoutId = window.setTimeout(retry, 100);
    }

    return () => {
        observer?.disconnect();
        if (timeoutId) window.clearTimeout(timeoutId);
    };
}

export default function ScrollToTop(){
    const pathname = usePathname();

    useEffect(() => {
        if (window.location.hash) {
            return scrollToCurrentHash();
        }

        window.scrollTo(0, 0);
    }, [pathname])

    useEffect(() => {
        const handleHashChange = () => {
            scrollToCurrentHash();
        };

        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    return null;
}