"use client";

import { submitForgotPassword } from "@/actions/submitForgotPassword";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

export default function ForgotPassword() {
  return (
    <RecaptchaProvider>
      <ForgotPasswordForm />
    </RecaptchaProvider>
  );
}

function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(submitForgotPassword, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const { getToken, ready } = useRecaptcha();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("forgot_password_form"));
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
              <div className="comfrm_col">
                <div className="form_group">
                  <label htmlFor="email">User Name / Email Address<sup>*</sup></label>
                  <input type="email" id="email" name="email" className="form-control"
                    placeholder="Enter User Name / Email Address" autoComplete="email" required />
                  {state.errors?.email && <span className="field_error">{state.errors.email[0]}</span>}
                </div>
              </div>
              <button type="submit" disabled={!ready || isPending}>
                {isPending ? "Submitting..." : "Submit"}
              </button>
              {captchaError && <span className="field_error">{captchaError}</span>}
              {state.message && (
                <p role={state.success ? "status" : "alert"} className={state.success ? "success_msg" : "field_error"}>
                  {state.message}
                </p>
              )}
              <div className="signup_text">
                <Link href="/login">Back to Login</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}