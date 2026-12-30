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

export async function submitGrievance(prevState: FormState, formData: FormData): Promise<FormState> {
  const captcha = String(formData.get("recaptchaToken") ?? "");
  if (!captcha || !(await verifyRecaptcha(captcha, "grievance_form"))) {
    return fail("Captcha verification failed. Please try again.");
  }

  const keys = ["student_status", "name", "email", "mobile", "reg_id",
    "school_name", "programme", "campus", "grievance"];
  const payload = Object.fromEntries(
    keys.map((key) => [key, String(formData.get(key) ?? "").trim()])
  );

  try {
    const response = await fetch(`${API_URL}grievance`, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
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