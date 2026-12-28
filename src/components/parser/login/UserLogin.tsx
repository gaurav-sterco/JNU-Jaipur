"use client";

import { submitUserLogin } from "@/actions/submitUserLogin";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

export default function UserLogin() {
  return (
    <RecaptchaProvider>
      <UserLoginForm />
    </RecaptchaProvider>
  );
}

function UserLoginForm() {
  const [state, formAction, isPending] = useActionState(submitUserLogin, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { getToken, ready } = useRecaptcha();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("login_form"));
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
                  <label htmlFor="usernameEmail">User Name / Email Address<sup>*</sup></label>
                  <input type="text" id="usernameEmail" name="identifier" className="form-control"
                    placeholder="Enter User Name / Email Address" autoComplete="username" />
                  {state.errors?.identifier && <span className="field_error">{state.errors.identifier[0]}</span>}
                </div>
                <div className="form_group">
                  <label htmlFor="password">Password<sup>*</sup></label>
                  <input type={showPassword ? "text" : "password"} id="password" name="password"
                    className="form-control" placeholder="Enter Password" autoComplete="current-password" />
                  {state.errors?.password && <span className="field_error">{state.errors.password[0]}</span>}
                </div>
                <div className="login_options">
                  <label className="show_password">
                    <input type="checkbox" id="showPassword" checked={showPassword}
                      onChange={(e) => setShowPassword(e.target.checked)} />
                    <span>Show Password</span>
                  </label>
                  <a href="/forgot-password" className="forgot_password">Forget Password</a>
                </div>
              </div>
              <button type="submit" disabled={!ready || isPending}>
                {isPending ? "Logging in..." : "Submit"}
              </button>
              {captchaError && <span className="field_error">{captchaError}</span>}
              {state.message && <p role="alert" className="field_error">{state.message}</p>}
              <div className="signup_text">
                New User? <Link href="/register">Sign Up</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}