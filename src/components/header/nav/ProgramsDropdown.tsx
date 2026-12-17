"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import apiFetch from "@/lib/api";
import { APPLY_NOW, BASE_URL } from "@/config/config";
import Image from "next/image";

interface Degree {
  id: number;
  name: string;
}

interface Program {
  id: number;
  name: string;
  slug: string;
}

interface ProgramsResponse {
  data: Program[];
}

interface Info {
  key: string;
  value: string;
  image: string | null;
}

export default function ProgramsDropdown({
  isOpen,
  schoolId,
}: {
  isOpen: boolean;
  schoolId?: number;
}) {
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [activeDegree, setActiveDegree] = useState<number | null>(null);
  const [programsByDegree, setProgramsByDegree] = useState<
    Record<number, Program[]>
  >({});
  const [loadedDegrees, setLoadedDegrees] = useState<Set<number>>(new Set());
  const [degreesLoaded, setDegreesLoaded] = useState(false);

  const [infoData, setInfo] = useState<Info[]>([]);

  useEffect(() => {
    if (!isOpen || degreesLoaded) return;

    const controller = new AbortController();

    apiFetch("degree", { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;

      const degreeData = Array.isArray(data?.data)
        ? (data.data as Degree[])
        : [];
      setDegrees(degreeData);
      setActiveDegree(degreeData[0]?.id ?? null);
      setDegreesLoaded(true);
    });

    return () => controller.abort();
  }, [isOpen, degreesLoaded]);

  useEffect(() => {
    if (!isOpen || !activeDegree || loadedDegrees.has(activeDegree)) return;

    const controller = new AbortController();

    apiFetch(`programs?degree=${activeDegree}&page=1`, {
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;

      const programData = Array.isArray((data as ProgramsResponse | null)?.data)
        ? (data as ProgramsResponse).data
        : [];

      setProgramsByDegree((current) => ({
        ...current,
        [activeDegree]: programData,
      }));
      setLoadedDegrees((current) => new Set(current).add(activeDegree));
    });

    return () => controller.abort();
  }, [isOpen, activeDegree, loadedDegrees]);

  useEffect(() => {
      if(!isOpen) return;

      const controller = new AbortController();

      apiFetch('info', {signal:controller.signal})
      .then(({data})=>{
        if (controller.signal.aborted) return;

        setInfo(Array.isArray(data?.data) ? (data.data as Info[]) : [])
      })

      return ()=>controller.abort();
  }, [isOpen]);

  console.log('infoData',infoData);

  const getInfo = (key: string) => infoData?.find((i) => i.key === key);

  return (
    <div className="mega_menu_dropdown programs_mega_menu">
      <div className="programs_mega_layout">
        <div className="programs_degree_tabs" role="tablist">
          {degrees.map((degree) => (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={activeDegree === degree.id}
                key={degree.id}
                className={activeDegree === degree.id ? "active" : ""}
                onMouseEnter={() => setActiveDegree(degree.id)}
                onFocus={() => setActiveDegree(degree.id)}
                onClick={() => setActiveDegree(degree.id)}
              >
                <div className="prog_title">{degree.name}</div>
                <p>
                  {" "}
                  Donec pede justo, fringilla vel, aliquet nec, vulputate eget,
                  arcu
                </p>
              </button>
            </>
          ))}

          <div className="explore_programs">
            <button
                type="button"
              >
                <Link
                  href={`${BASE_URL}programs`}
                >
                  Explore All Programs
                  <img alt="arrow" src="/images/icons/nav-arrow-next.svg" loading="lazy" style={{width:"auto"}} />
                </Link>
              </button>
          </div>
        </div>

        <div className="programs_mega_list" role="tabpanel">
          {activeDegree &&
          loadedDegrees.has(activeDegree) &&
          programsByDegree[activeDegree]?.length ? (
            <ul>
              {programsByDegree[activeDegree].map((program) => (
                <li key={program.id}>
                  <Link
                    href={`${BASE_URL}programs/${program.slug}${
                      schoolId ? `?school=${schoolId}` : ""
                    }`}
                  >
                    {program.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="programs_mega_status">
              {loadedDegrees.has(activeDegree ?? -1)
                ? "No programs available"
                : degreesLoaded
                  ? "No degree categories available"
                  : "Loading programs..."}
            </p>
          )}
        </div>
      </div>

      <div className="programs_mega_footer">
        <div className="programs_foolft">
          <h4 dangerouslySetInnerHTML={{__html:getInfo('program_heading')?.value || "Start Your Future-ready Career"}} />
        </div>
        <div className="programs_footrgt">
          <ul>
            <li>
              <Link href={`mailto:${getInfo("admission_mail")?.value || "admissions@jnujaipur.ac.in"}`}>
                {getInfo("admission_mail")?.value || "admissions@jnujaipur.ac.in"}
              </Link>
            </li>
            <li>
              <Link href={getInfo("brochure")?.value || "https://project-demo.in/jnu-jaipur-dev/assets/img/page-file/1789449034_kUH22sINaFjEPVOylFM7.pdf"} target="_blank">
               <figure>
                <Image src="/images/pdf-icon.svg" alt="" width={15} height={19} />
              </figure>
                  Download Prospectus
              </Link>
            </li>
            <li>
              <Link
                href={`${APPLY_NOW || "https://apply.jnujaipur.ac.in"}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Apply Now
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
