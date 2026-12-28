"use server";

import { redirect } from "next/navigation";
import { verifyRecaptcha } from "@/lib/verifyRecaptcha";
import { API_URL } from "@/config/config";

type FormState = {
  success: boolean;
  message: string;
  errors: Record<string, string[]>;
};

const fail = (message: string, errors: Record<string, string[]> = {}): FormState =>
  ({ success: false, message, errors });

export async function submitConvocation(prevState: FormState, formData: FormData): Promise<FormState> {
  const captcha = String(formData.get("recaptchaToken") ?? "");
  if (!captcha || !(await verifyRecaptcha(captcha, "convocation_form"))) {
    return fail("Captcha verification failed. Please try again.");
  }

  const keys = ["portal", "erp_id", "enrolment_number", "full_name", "father_name", "gender",
    "programme_type", "programme_name", "other_programme", "mobile", "whatsapp",
    "email", "address", "alumni_meet", "musical_evening", "convocation_mode",
    "accompanying_persons", "accommodation_required"];
  const payload = Object.fromEntries(
    keys.map((key) => [key, String(formData.get(key) ?? "").trim()])
  );

  try {
    const response = await fetch(`${API_URL}convocation/register`, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || data?.status !== true) {
      return fail(data?.message ?? "Registration failed", data?.errors ?? {});
    }
  } catch {
    return fail("Something went wrong. Please try again.");
  }

  redirect("/thank-you");
}