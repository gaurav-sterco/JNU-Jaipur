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

interface ContactItem {
  type: "address" | "mobile" | "email";
  value: string;
  icon: string;
}

interface MenuSection {
  title: string;
  subTitle?: string;
  image?: string;
  brochurebtns?: LinkItem[];
  items?: LinkItem[];
  contacts?: ContactItem[];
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

// Tab menus
const tabMenus: Record<TabKey, MenuSection[]> = {
  courses: [
    {
      title: "PROGRAM OFFERED",
      items: [
        { title: "Under Graduate", url: "#" },
        { title: "Post Graduate", url: "#" },
        { title: "Doctoral", url: "#" },
        { title: "Diploma", url: "#" },
      ],
    },
    {
      title: "BROWSE BY SCHOOL",
      items: [
        { title: "Engineering & Technology", url: "#" },
        { title: "Computer & Systems Sciences", url: "#" },
        { title: "Languages, Literature and Society", url: "#" },
        { title: "Pharmaceutical Sciences", url: "#" },
        { title: "Fashion Design", url: "#" },
        { title: "Nursing", url: "#" },
        { title: "Agricultural Sciences", url: "#" },
        { title: "Business & Management", url: "#" },
      ],
    },
  ],
  admissions: [
    {
      title: "ADMISSION OPEN 26",
      subTitle: "A World of Opportunities Awaits",
      items: [
        { title: "Admission Process", url: "#" },
        { title: "Course, Eligibility & Fee Structure", url: "#" },
        { title: "Student Speaks", url: "#" },
        { title: "Scholarships & Financial Aid", url: "#" },
        { title: "International Admissions", url: "#" },
        { title: "FAQs", url: "#" },
      ],
      brochurebtns: [
        { title: "Book Campus Tour", url: "#" },
        { title: "Apply", url: "#" },
      ],
    },
  ],
  contact: [
    {
      title: "CONTACT US",
      image: "/images/mobile_contact.webp",
      contacts: [
        {
          type: "address",
          value:
            "Jaipur-Agra Bypass, Near New RTO Office, Jagatpura, Jaipur-302017",
          icon: "/images/icons/location-icon.svg",
        },
        {
          type: "mobile",
          value: "0141 3127028",
          icon: "/images/icons/orange_phone.svg",
        },
        {
          type: "email",
          value: "info@jnujaipur.ac.in",
          icon: "/images/icons/orange_mail.svg",
        },
      ],
    },
  ],
};

const tabLabels: { key: TabKey; label: string }[] = [
  { key: "courses", label: "Courses" },
  { key: "admissions", label: "Admissions" },
  { key: "contact", label: "Contact" },
];

const getContactHref = (c: ContactItem) => {
  if (c.type === "mobile") return `tel:${c.value.replace(/\s/g, "")}`;
  if (c.type === "email") return `mailto:${c.value}`;
  return undefined;
};

const MobileMenu = ({ isMobilemenu, setMobilemenu }: MobileMenuProps) => {
  // null = main navigation is shown
  const [activeTab, setActiveTab] = useState<TabKey | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMobilemenu(false);
  }, [setMobilemenu]);

  const handleTabClick = (tab: TabKey) => {
    setActiveTab((prev) => (prev === tab ? null : tab));
  };

  // Reset to main navigation whenever the menu closes
  // (covers the parent closing it, not just our own close paths)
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
      {/* Header: the close icon is only shown on the main navigation.
          From a tab, press the active tab again to go back, or press Escape. */}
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

        {/* Tab Submenus */}
        {activeTab !== null && (
          <div className="mobile_tab_content">
            {tabMenus[activeTab].map((section) => (
              <div className={`mobile_menu_section ${activeTab}-${section.title.toLowerCase().split(' ').join('-')}`} key={section.title}>
                <h4>{section.title}</h4>
                {section.subTitle && <h3>{section.subTitle}</h3>}

                {section.image && (
                  <figure>
                    <img src={section.image} alt="" />
                  </figure>
                )}

                {section.items && (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <Link href={item.url} onClick={closeMenu}>
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab == "admissions" && (
                  <div className="mobile_admis_btns">
                    <Link href="#" className="admi_brochure_btn">
                    <img src="../../images/icons/pdf-icon.svg" alt="" />
                    Download Brochure</Link>  <Link href="#" className="admi_applynow">Apply Now</Link>
                  </div>
                )}

                {section.contacts && (
                  <ul className="mobile_contact_list">
                    {section.contacts.map((c) => {
                      const href = getContactHref(c);
                      return (
                        <li key={c.type}>
                          <img src={c.icon} alt="" />
                          {href ? (
                            <a href={href}>{c.value}</a>
                          ) : (
                            <span>{c.value}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Fixed Tabs */}
      <div className="mobile_bottom_tabs">
        {tabLabels.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={activeTab === key ? "active" : ""}
            onClick={() => handleTabClick(key)}
            aria-pressed={activeTab === key}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileMenu;
