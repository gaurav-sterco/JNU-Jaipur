"use client";

import { submitGrievance } from "@/actions/submitGrievance";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

// name must match the API field name
const fields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email Address", type: "email", required: true },
  { name: "mobile", label: "Mobile No", type: "tel", required: true, maxLength: 10 },
  { name: "reg_id", label: "Reg. ID", type: "text", required: true },
  { name: "school_name", label: "School Name", type: "text", required: false },
  { name: "programme", label: "Programme", type: "text", required: true },
  { name: "campus", label: "Campus", type: "text", required: true },
];

export default function OnlineGrievance() {
  return (
    <RecaptchaProvider>
      <GrievanceForm />
    </RecaptchaProvider>
  );
}

function GrievanceForm() {
  const [state, formAction, isPending] = useActionState(submitGrievance, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const { getToken, ready } = useRecaptcha();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("grievance_form"));
    } catch {
      setCaptchaError("Captcha failed to load. Please refresh and try again.");
      return;
    }

    startTransition(() => formAction(formData));
  }

  const error = (name: string) =>
    state.errors?.[name] && <span className="field_error">{state.errors[name][0]}</span>;

  return (
    <form onSubmit={handleSubmit}>
      <div className="container">
        <div className="conf_topsec">
          <div className="comfrm_grid">
            <div className="comfrm_col">
              <label>You are</label>
              <div className="frm_checkbx_group">
                <div className="frm_chcbx">
                  <input type="radio" id="studying" name="student_status" value="studying" defaultChecked />
                  <label htmlFor="studying">Studying</label>
                </div>
                <div className="frm_chcbx">
                  <input type="radio" id="pass_out" name="student_status" value="pass_out" />
                  <label htmlFor="pass_out">Pass Out</label>
                </div>
              </div>
              {error("student_status")}
            </div>

            {fields.map((f) => (
              <div className="comfrm_col" key={f.name}>
                <div className="form_group">
                  <label htmlFor={f.name}>{f.label}{f.required && <sup>*</sup>}</label>
                  <input type={f.type} id={f.name} name={f.name} className="form-control"
                    placeholder={f.label} required={f.required} maxLength={f.maxLength} />
                  {error(f.name)}
                </div>
              </div>
            ))}

            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="grievance">Write Your Grievance/Suggestion<sup>*</sup></label>
                <textarea id="grievance" name="grievance" className="form-control"
                  placeholder="Write your Grievance/Suggestion" required />
                {error("grievance")}
              </div>
            </div>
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