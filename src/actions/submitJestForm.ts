"use server";

import { redirect } from "next/navigation";
import { verifyRecaptcha } from "@/lib/verifyRecaptcha";
import { API_URL } from "@/config/config";

type FormState = { success: boolean; message: string; errors: Record<string, string[]> };

const fail = (message: string, errors: Record<string, string[]> = {}): FormState =>
  ({ success: false, message, errors });

export async function submitJestForm(prevState: FormState, formData: FormData): Promise<FormState> {
  const captcha = String(formData.get("recaptchaToken") ?? "");
  if (!captcha || !(await verifyRecaptcha(captcha, "jest_form"))) {
    return fail("Captcha verification failed. Please try again.");
  }

  // forward everything, including files, except React and captcha fields
  const body = new FormData();
  for (const [key, value] of formData.entries()) {
    if (key !== "recaptchaToken" && !key.startsWith("$ACTION")) body.append(key, value);
  }

  try {
    const response = await fetch(`${API_URL}jest-form`, {
      method: "POST",
      headers: { "Accept": "application/json" }, // no Content-Type: fetch sets it for files
      body,
      cache: "no-store",
    });
    const data = await response.json();

    if (!response.ok || data?.status === false) {
      return fail(data?.message ?? "Submission failed", data?.errors ?? {});
    }
  } catch {
    return fail("Something went wrong. Please try again.");
  }

  redirect("/thank-you");
}