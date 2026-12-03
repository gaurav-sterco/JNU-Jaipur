"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import "./mobilemenu.css";

interface MobileMenuProps {
  isMobilemenu: boolean;
  setMobilemenu: Dispatch<SetStateAction<boolean>>;
}

type TabKey = "courses" | "admissions" | "contact";

interface LinkItem {
  title: string;
  url: string;
}


// Main Navigation
const mainMenus: LinkItem[] = [
  { title: "About Us", url: "#" },
  { title: "Academics",url: "#"  },
  { title: "Research & Innovation", url: "#"  },
  { title: "Admissions", url: "#"  },
  { title: "Campus Life", url: "#"  },
  { title: "Placements", url: "#"  },
];

// Other Navigation Links
const bottomLinks: LinkItem[] = [
  { title: "Study @ JNU", url: "#" },
  { title: "ERP Login", url: "#" },
  { title: "Public - Self Disclosure", url: "#" },
  { title: "Policies", url: "#" },
  { title: "Careers", url: "#" },
  { title: "Contact Us", url: "#" },
  { title: "Downloads", url: "#" },
];


const MobileMenu = ({ isMobilemenu, setMobilemenu }: MobileMenuProps) => {
  // null = main navigation is shown
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMobilemenu(false);
  }, [setMobilemenu]);

  

  useEffect(() => {
    if (!isMobilemenu) setActiveTab(null);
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
        className={`mobile_menu_content ${
          activeTab ? `${activeTab}_active` : ""
        }`}
      >
        {/* Main Navigation */}
        {activeTab === null && (
          <div className="mobile_main_navigation">
            <ul className="mobile_main_links">
              {mainMenus.map((item) => (
                <li key={item.title}>
                  <Link href={item.url} onClick={closeMenu}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="mobile_other_links">
              {bottomLinks.map((item) => (
                <li key={item.title}>
                  <Link href={item.url} onClick={closeMenu}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>

      
    </div>
  );
};

export default MobileMenu;
