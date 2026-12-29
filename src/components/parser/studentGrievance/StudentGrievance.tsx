"use client";

import { submitStudentGrievance } from "@/actions/submitStudentGrievance";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

export default function StudentGrievance() {
  return (
    <RecaptchaProvider>
      <StudentGrievanceForm />
    </RecaptchaProvider>
  );
}

function StudentGrievanceForm() {
  const [state, formAction, isPending] = useActionState(submitStudentGrievance, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const { getToken, ready } = useRecaptcha();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("student_grievance_form"));
    } catch {
      setCaptchaError("Captcha failed to load. Please refresh and try again.");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="container">
        <div className="row">
            <div className="col-lg-6 m-auto">
                <div className="conf_topsec">
                    <div className="form_group">
                        <label htmlFor="name">Student Name<sup>*</sup></label>
                        <input type="text" name="name" className="form-control"
                        placeholder="Name *" aria-label="Name" required />
                        {state.errors?.name && <span className="field_error">{state.errors.name[0]}</span>}
                    </div>

                    <div className="form_group">
                        <label htmlFor="mobile">Student Mobile<sup>*</sup></label>
                        <input type="tel" name="mobile" className="form-control" inputMode="numeric" maxLength={10}
                        placeholder="Mobile No *" aria-label="Mobile No" required />
                        {state.errors?.mobile && <span className="field_error">{state.errors.mobile[0]}</span>}
                    </div>

                    <div className="form_group">
                        <label htmlFor="email">Student Email<sup>*</sup></label>
                        <input type="email" name="email" className="form-control"
                        placeholder="Email Address *" aria-label="Email Address" required />
                        {state.errors?.email && <span className="field_error">{state.errors.email[0]}</span>}
                    </div>

                    <div className="form_group">
                        <label htmlFor="grievance_detail">Grievance Detail<sup>*</sup></label>
                        <textarea name="grievance_detail" className="form-control" rows={4}
                        placeholder="Grievance Detail *" aria-label="Grievance Detail" required />
                        {state.errors?.grievance_detail && <span className="field_error">{state.errors.grievance_detail[0]}</span>}
                    </div>

                    <button type="submit" disabled={!ready || isPending}>
                        {isPending ? "Submitting..." : "Submit"}
                    </button>
                    {captchaError && <span className="field_error">{captchaError}</span>}
                    {state.message && <p role="alert" className="field_error">{state.message}</p>}
                    </div>
            </div>
        </div>
        
      </div>
    </form>
  );
}