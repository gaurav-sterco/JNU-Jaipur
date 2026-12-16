"use client";

import { usePathname } from "next/navigation";
import type { HeaderMenuItem } from "../Header";
import { BASE_URL } from "@/config/config";
import { useState, type MouseEvent } from "react";
import Link from "next/link";
import AdmissionDropdown from "../admissionDropdown/AdmissionDropdown";
import DOMPurify from "isomorphic-dompurify";
import ProgramsDropdown from "./ProgramsDropdown";
import { createPortal } from "react-dom";

export default function HeaderMainNav({
  headerData,
  parentSlug,
  schoolId,
}: {
  headerData: HeaderMenuItem[];
  parentSlug?: string;
  schoolId?: number;
}) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const pathname = usePathname();

  // Get the URL for a menu item
  const getHref = (item: HeaderMenuItem) => {
    if (item.overwrite_url) {
      return item.overwrite_url;
    }

    return parentSlug
      ? `${BASE_URL}${parentSlug}/${item.slug}`
      : `${BASE_URL}${item.slug}`;
  };

  const getTarget = (item: { target_blank?: number | string | null }) =>
    Number(item.target_blank) === 1 ? "_blank" : undefined;

  const getRel = (item: { target_blank?: number | string | null }) =>
    Number(item.target_blank) === 1 ? "noopener noreferrer" : undefined;

  const isAdmissionItem = (item: HeaderMenuItem) =>
    !!item.slug?.toLowerCase().includes("admission");

  const isProgramItem = (item: HeaderMenuItem) =>
    !!item.slug?.toLowerCase().includes("programs");

  const hasProgramsDropdown = (item: HeaderMenuItem) =>
    !parentSlug && pathname === "/" && isProgramItem(item);

  const hasMegaMenuContent = (item: HeaderMenuItem) =>
    !!item.mega_menu?.content?.trim();

  // Backdrop is shown only when the open item actually renders a mega menu.
  // Admission and programs items render their own dropdowns, so they are excluded.
  const showBackdrop = headerData.some(
    (item) =>
      item.slug === openSlug &&
      (hasMegaMenuContent(item) || hasProgramsDropdown(item)) &&
      !isAdmissionItem(item)
  );

  const handleHashLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    const destination = new URL(href, window.location.origin);
    if (
      !destination.hash ||
      destination.pathname !== window.location.pathname ||
      destination.hash !== window.location.hash
    ) {
      return;
    }

    const target = document.getElementById(
      decodeURIComponent(destination.hash.slice(1))
    );
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <ul className="site_nav">
        {headerData.map((item, idx) => {
          const href = getHref(item);

          const isActive =
            !item.overwrite_url &&
            (pathname === href ||
              pathname === `${BASE_URL}${item.slug}` ||
              pathname === `/${item.slug}`);

          const hasChildren = !!item.children && item.children.length > 0;
          const hasMegaMenu = hasMegaMenuContent(item);
          const isAdmission = isAdmissionItem(item);
          const isProgram = isProgramItem(item);
          const showProgramsDropdown = hasProgramsDropdown(item);
          const isOpen = openSlug === item.slug;
          const hasDropdown =
            isAdmission || showProgramsDropdown || hasMegaMenu || hasChildren;

          return (
            <li
              key={item.slug || idx}
              className={[
                isAdmission
                  ? "admission_dropdown"
                  : hasDropdown
                    ? "site_dropdown"
                    : "",
                showProgramsDropdown ? "programs_dropdown" : "",
                isActive ? "nav_current" : "",
                isOpen ? "active" : "",
                hasMegaMenu ? item.slug : "",
              ]
                .filter(Boolean)
                .join(" ")}
              // Items without a dropdown clear any open one.
              onMouseEnter={() => setOpenSlug(hasDropdown ? item.slug : null)}
              onMouseLeave={() => setOpenSlug(null)}
            >
              <Link
                href={
                  isProgram
                    ? `${href}${schoolId ? `?school=${schoolId}` : ""}`
                    : isAdmission
                      ? `${BASE_URL}${item.overwrite_url || item.slug}`
                      : href
                }
                target={getTarget(item)}
                rel={getRel(item)}
                onClick={(event) => handleHashLinkClick(event, href)}
              >
                {item.title}
              </Link>

              {isAdmission ? (
                <AdmissionDropdown childrens={item.children} />
              ) : showProgramsDropdown ? (
                <ProgramsDropdown isOpen={isOpen} schoolId={schoolId} />
              ) : hasMegaMenu ? (
                <div className="mega_menu_dropdown">
                  <div
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(item.mega_menu?.content || ""),
                    }}
                  />
                </div>
              ) : hasChildren ? (
                <ul className="site_dropdown_menu">
                  {item.children!.map((innerItem, innerIdx) => {
                    const childHref = innerItem.overwrite_url
                      ? innerItem.overwrite_url
                      : `${BASE_URL}${innerItem.slug}`;

                    return (
                      <li key={innerItem.slug || innerIdx}>
                        <Link
                          href={childHref}
                          target={getTarget(innerItem)}
                          rel={getRel(innerItem)}
                        >
                          {innerItem.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>

      {showBackdrop && <div className="megamenu_backdrop" style={{ pointerEvents: "none" }} />}

      {/* {showBackdrop &&
        createPortal(
          // pointerEvents: "none" stops the backdrop from stealing the hover
          // and closing the dropdown.
          <div className="megamenu_backdrop" style={{ pointerEvents: "none" }} />,
          document.body
        )} */}
    </>
  );
}