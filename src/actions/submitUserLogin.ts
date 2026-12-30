"use server";

import { cookies } from "next/headers";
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

export async function submitUserLogin(prevState: FormState, formData: FormData): Promise<FormState> {
  const captcha = String(formData.get("recaptchaToken") ?? "");
  if (!captcha || !(await verifyRecaptcha(captcha, "login_form"))) {
    return fail("Captcha verification failed. Please try again.");
  }

  let token: string;

  try {
    const response = await fetch(`${API_URL}auth/login`, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: String(formData.get("identifier") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
      }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data?.token) {
      return fail(data?.message ?? "Invalid login details", data?.errors ?? {});
    }
    token = data.token;
  } catch {
    return fail("Something went wrong. Please try again.");
  }

  (await cookies()).set("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  redirect("/user-registration-list");
}