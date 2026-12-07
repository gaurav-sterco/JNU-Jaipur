"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import apiFetch from "@/lib/api";
import "./mobilemenu.css";

interface MobileMenuProps {
  isMobilemenu: boolean;
  setMobilemenu: Dispatch<SetStateAction<boolean>>;
}

type TabKey = "courses" | "admissions" | "contact";

interface LinkItem {
  title: string;
  url: string;
  newTab?: boolean;
}

interface NavItem extends LinkItem {
  children: LinkItem[];
}

// ---- API types ----
interface ApiLink {
  title: string;
  slug: string;
  overwrite_url: string | null;
  target_blank: number | string;
  children?: ApiLink[];
}

const buildUrl = (i: ApiLink) => {
  const path = i.overwrite_url || i.slug;
  return /^https?:\/\//.test(path) ? path : `/${path}`;
};

const toLink = (i: ApiLink): LinkItem => ({
  title: i.title,
  url: buildUrl(i),
  newTab: Number(i.target_blank) === 1,
});

const linkProps = (item: LinkItem) =>
  item.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};

const MobileMenu = ({ isMobilemenu, setMobilemenu }: MobileMenuProps) => {
  // null = main navigation is shown
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // api data
  const [mainMenus, setMainMenus] = useState<NavItem[] | null>(null);
  const [bottomLinks, setBottomLinks] = useState<LinkItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // which main menu's children are expanded
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const closeMenu = useCallback(() => {
    setMobilemenu(false);
  }, [setMobilemenu]);

  // Fetch header + sidebar only when the menu is opened, and only once
  useEffect(() => {
    if (!isMobilemenu || (mainMenus && bottomLinks)) return;

    const controller = new AbortController();
    setLoading(true);
    setError(false);

    Promise.all([
      apiFetch(`header`, { signal: controller.signal }),
      apiFetch(`sidebar`, { signal: controller.signal }),
    ])
      .then(([{ data: h }, { data: s }]) => {
        const header: ApiLink[] = h?.header ?? [];
        const sidebar: ApiLink[] = s?.sidebar ?? [];

        setMainMenus(
          header.map((i) => ({
            ...toLink(i),
            children: (i.children ?? []).map(toLink),
          }))
        );

        // bottom links: only items that have no children
        setBottomLinks(
          sidebar.filter((i) => !i.children?.length).map(toLink)
        );
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [isMobilemenu, mainMenus, bottomLinks]);

  useEffect(() => {
    if (!isMobilemenu) {
      setActiveTab(null);
      setOpenMenu(null);
    }
  }, [isMobilemenu]);

  // Close on Escape
  useEffect(() => {
    if (!isMobilemenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobilemenu, closeMenu]);

  // Lock body scroll while open (restores the previous value on cleanup)
  useEffect(() => {
    if (!isMobilemenu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobilemenu]);

  // Make the hidden menu unfocusable / unreachable by screen readers.
  // (aria-hidden alone still lets keyboard users tab into it.)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (isMobilemenu) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [isMobilemenu]);

  const handleRetry = () => {
    setMainMenus(null);
    setBottomLinks(null);
  };

  return (
    <div
      ref={rootRef}
      className={`mobile_menu ${isMobilemenu ? "active" : ""}`}
      aria-hidden={!isMobilemenu}
    >
      {activeTab === null && (
        <div className="mobile_menu_header">
          <button
            type="button"
            onClick={closeMenu}
            className="close_menu"
            aria-label="Close menu"
          >
            <img src="/images/mobile_menu_close.svg" alt="" />
          </button>
        </div>
      )}

      <div
        className={`mobile_menu_content ${isMobilemenu ? "active" : ""} ${
          activeTab ? `${activeTab}_active` : ""
        }`}
      >
        {/* Main Navigation */}
        {activeTab === null && (
          <div className="mobile_main_navigation">
            {loading && <p className="mobile_menu_status">Loading...</p>}

            {error && (
              <p className="mobile_menu_status">
                Something went wrong.{" "}
                <button type="button" onClick={handleRetry}>
                  Retry
                </button>
              </p>
            )}

            {!loading && !error && (
              <>
                <ul className="mobile_main_links">
                  {(mainMenus ?? []).map((item) => {
                    const hasChildren = item.children.length > 0;
                    const isOpen = openMenu === item.url;

                    return (
                      <li
                        key={item.url}
                        className={
                          hasChildren
                            ? `has_children ${isOpen ? "open" : ""}`
                            : undefined
                        }
                      >
                       <div className="mobil_main_li">
                         <Link
                          href={item.url}
                          onClick={closeMenu}
                          {...linkProps(item)}
                        >
                          {item.title}
                        </Link>

                        {/* arrow button only toggles the submenu */}
                        {hasChildren && (
                          <button
                            type="button"
                            className="submenu_toggle"
                            aria-label={`${isOpen ? "Collapse" : "Expand"} ${item.title}`}
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenMenu((prev) =>
                                prev === item.url ? null : item.url
                              )
                            }
                          >
                            <span className="arrow" aria-hidden="true" />
                          </button>
                        )}
                       </div>

                        {hasChildren && isOpen && (
                          <ul className="mobile_submenu">
                            {item.children.map((child) => (
                              <li key={child.url}>
                                <Link
                                  href={child.url}
                                  onClick={closeMenu}
                                  {...linkProps(child)}
                                >
                                  {child.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <ul className="mobile_other_links">
                  {(bottomLinks ?? []).map((item) => (
                    <li key={item.url}>
                      <Link
                        href={item.url}
                        onClick={closeMenu}
                        {...linkProps(item)}
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileMenu;