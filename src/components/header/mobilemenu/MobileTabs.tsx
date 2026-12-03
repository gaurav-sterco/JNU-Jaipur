"use client"

import { useIsMobile } from "@/lib/useMediaQuery";
import { useCallback, useState } from "react";
import "./mobilemenu.css";
import Link from "next/link";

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

const tabLabels: { key: TabKey; label: string }[] = [
  { key: "courses", label: "Courses" },
  { key: "admissions", label: "Admissions" },
  { key: "contact", label: "Contact" },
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

export default function MobileTabs(){
    const [activeTab, setActiveTab] = useState<TabKey | null>(null);
    const [isMobilemenu, setMobilemenu] = useState(false);
    const isMobile = useIsMobile();

    if(!isMobile) return null;

    const handleTabClick = (tab: TabKey) => {
        setActiveTab((prev) => (prev === tab ? null : tab));
    };

    const closeMenu = useCallback(() => {
        setMobilemenu(false);
    }, [setMobilemenu]);

    const getContactHref = (c: ContactItem) => {
        if (c.type === "mobile") return `tel:${c.value.replace(/\s/g, "")}`;
        if (c.type === "email") return `mailto:${c.value}`;
        return undefined;
    };

    return(
      <>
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
        <div
            className={`mobile_menu_content ${
            activeTab ? `active ${activeTab} ${activeTab}_active` : ""
            }`}
        >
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
      </>
    )
}