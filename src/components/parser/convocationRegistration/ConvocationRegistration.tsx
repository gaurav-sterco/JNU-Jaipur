"use client";

import { submitConvocation } from "@/actions/submitConvocation";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

type Option = [value: string, label: string];
type Errors = Record<string, string[]>;

const genders: Option[] = [["male", "Male"], ["female", "Female"], ["other", "Other"]];
const programmeTypes: Option[] = [
  ["UG", "Under Graduate"], ["PG", "Post Graduate"],
  ["DOCTORAL", "Doctoral"], ["DIPLOMA", "Diploma"],
];
const programmes: Option[] = [
  "BBA / BBA (Honours) / BBA (Honours with Research)", "Masters of Arts in English", "BCA",
  "B.Com. / B.Com. (Honours) / B.Com. (Honours with Research)", "MCA",
  "Bachelor of Arts (Hons.) in English", "Ph.D. English", "B.A., LL.B.", "BBA.LL.B. (Hons.)",
  "LLB", "LLM", "B.Sc. Nursing", "B.Tech. Biotechnology", "B.Tech. Computer Science Engineering",
  "B. Pharm", "MBA (Dual Specialization)", "MBA (Hospital and Healthcare Management)",
  "B.Sc. Hospitality and Hotel Administration",
  "BHMCT (Hotel Management and Catering Technology)", "B.Sc. (Hons.) Agriculture", "MBBS",
  "MD (Radio Diagnosis)", "MD (Dermatology, Venereology & Leprosy)", "MS (Obstetrics & Gynaecology)",
  "MD (Paediatrics)", "MS (Ophthalmology)", "MS (General Surgery)", "MS (Orthopaedics)",
  "MD (Psychiatry)", "MD (Anaesthesiology)", "Others",
].map((p) => [p, p]);
const yesNo: Option[] = [["1", "Yes"], ["0", "No"]];
const modes: Option[] = [["in_person", "In Person"], ["in_absentia", "In Absentia"]];
const persons: Option[] = ["1", "2", "3", "4", "5"].map((n) => [n, n === "1" ? "1 Person" : `${n} Persons`]);

const portals = [
  { value: "jnu", label: "JNU", pdf: "Convocation-26-Invite-and-guidelines-JNU.pdf" },
  { value: "jnuimsrc", label: "JNUIMSRC (Medical)", pdf: "Convocation-26-Invite-and-guidelines-new-JNUIMSRC.pdf" },
];

function FieldError({ errors, name }: { errors: Errors; name: string }) {
  return errors?.[name] ? <span className="field_error">{errors[name][0]}</span> : null;
}

function Input({ label, name, errors, ...props }: { label: string; name: string; errors: Errors } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="comfrm_col">
      <div className="form_group">
        <label htmlFor={name}>{label}{props.required && <sup>*</sup>}</label>
        <input id={name} name={name} className="form-control" placeholder={label} {...props} />
        <FieldError errors={errors} name={name} />
      </div>
    </div>
  );
}

function Select({ label, name, options, errors, initial = "", required = true }: { label: string; name: string; options: Option[]; errors: Errors; initial?: string; required?: boolean }) {
  return (
    <div className="comfrm_col">
      <div className="form_group">
        <label htmlFor={name}>{label}{required && <sup>*</sup>}</label>
        <select id={name} name={name} className="form-control" defaultValue={initial} required={required}>
          <option value="" disabled>Select</option>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
        <FieldError errors={errors} name={name} />
      </div>
    </div>
  );
}

function Radios({ label, name, options, errors }: { label: string; name: string; options: Option[]; errors: Errors }) {
  return (
    <div className="comfrm_col">
      <div className="form_group">
        <label>{label}<sup>*</sup></label>
        <div className="frm_checkbx_group">
          {options.map(([value, text], i) => (
            <div className="frm_chcbx" key={value}>
              <input type="radio" id={`${name}_${value}`} name={name} value={value} defaultChecked={i === 0} />
              <label htmlFor={`${name}_${value}`}>{text}</label>
            </div>
          ))}
        </div>
        <FieldError errors={errors} name={name} />
      </div>
    </div>
  );
}

export default function ConvocationRegistration() {
  return (
    <RecaptchaProvider>
      <ConvocationForm />
    </RecaptchaProvider>
  );
}

function ConvocationForm() {
  const [state, formAction, isPending] = useActionState(submitConvocation, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const [portal, setPortal] = useState("jnuimsrc");
  const { getToken, ready } = useRecaptcha();
  const errors = state.errors;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("convocation_form"));
    } catch {
      setCaptchaError("Captcha failed to load. Please refresh and try again.");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="container">
        <div className="conf_topsec">
          <div className="comfrm_grid">
            {portals.map((p, i) => (
              <div className="comfrm_col" key={p.value}>
                <label>{i === 0 ? "Convocation Registration Portal" : "\u00a0"}</label>
                <div className="frm_checkbx_group">
                  <div className="frm_chcbx">
                    <input type="radio" id={p.value} name="portal" value={p.value}
                      checked={portal === p.value} onChange={() => setPortal(p.value)} />
                    <label htmlFor={p.value}>{p.label}</label>
                  </div>
                  <div className="convo_guid_pdf">
                    <a href={`http://wserver:8554/pdf/${p.pdf}`} target="_blank" rel="noreferrer">
                      <figure><img src="/images/pdf-icon.svg" className="img-fluid" alt="pdf icon" /></figure>
                      Read Guidelines
                    </a>
                  </div>
                </div>
                {i === 0 && <FieldError errors={errors} name="portal" />}
              </div>
            ))}

            <Input errors={errors} name="erp_id" label="ERP ID" maxLength={50} required />
            <Input errors={errors} name="enrolment_number" label="Enrolment Number" maxLength={50} required />
            <Input errors={errors} name="full_name" label="Name in Full" maxLength={150} required />
            <Input errors={errors} name="father_name" label="Father’s Name" maxLength={150} required />
            <Select errors={errors} name="gender" label="Gender" options={genders} />
            <Select key={portal} errors={errors} name="programme_type" label="Select Programme Type"
              options={portal === "jnuimsrc" ? programmeTypes : programmeTypes} />
            <Select errors={errors} name="programme_name" label="Name of the Programme" options={programmes} />
            <Input errors={errors} name="other_programme" label="If Other Programme" maxLength={150} />
            <Input errors={errors} name="mobile" label="Mobile Number" type="tel" inputMode="numeric"
              maxLength={10} pattern="[6-9][0-9]{9}" required />
            <Input errors={errors} name="whatsapp" label="WhatsApp Number" type="tel" inputMode="numeric"
              maxLength={10} pattern="[6-9][0-9]{9}" />
            <Input errors={errors} name="email" label="Email Address" type="email" maxLength={150} required />

            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="address">Address<sup>*</sup></label>
                <textarea id="address" name="address" className="form-control" maxLength={1000}
                  placeholder="Permanent Address for Correspondence" required />
                <FieldError errors={errors} name="address" />
              </div>
            </div>

            <Select errors={errors} name="alumni_meet" label="Alumni Meet (22 Feb 2025 Evening)" options={yesNo} />
            <Select errors={errors} name="musical_evening" label="Musical Evening with Gala Dinner" options={yesNo} />
            <Radios errors={errors} name="convocation_mode" label="Convocation Degree" options={modes} />
            <Select errors={errors} name="accompanying_persons" label="Number of Accompanying Persons"
              options={persons} initial="1" />
            <Radios errors={errors} name="accommodation_required" label="Accommodation Required (on nominal payment)"
              options={yesNo} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={!ready || isPending}>
            {isPending ? "Submitting..." : "Submit"}
          </button>
          {captchaError && <span className="field_error">{captchaError}</span>}
          {state.message && <p role="alert" className="field_error">{state.message}</p>}
        </div>
      </div>
    </form>
  );
}