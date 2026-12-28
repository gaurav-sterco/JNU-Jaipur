"use server";

import { verifyRecaptcha } from "@/lib/verifyRecaptcha";
import { API_URL } from "@/config/config";

type FormState = {
  success: boolean;
  message: string;
  errors: Record<string, string[]>;
};

export async function submitForgotPassword(prevState: FormState, formData: FormData): Promise<FormState> {
  const captcha = String(formData.get("recaptchaToken") ?? "");
  if (!captcha || !(await verifyRecaptcha(captcha, "forgot_password_form"))) {
    return { success: false, message: "Captcha verification failed. Please try again.", errors: {} };
  }

  try {
    const response = await fetch(`${API_URL}auth/forgot-password`, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ email: String(formData.get("email") ?? "").trim() }),
      cache: "no-store",
    });

    const data = await response.json();

    return {
      success: response.ok,
      message: data?.message ?? (response.ok ? "Please check your email." : "Request failed."),
      errors: data?.errors ?? {},
    };
  } catch {
    return { success: false, message: "Something went wrong. Please try again.", errors: {} };
  }
}