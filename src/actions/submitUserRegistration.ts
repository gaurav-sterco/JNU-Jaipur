"use server";

import { API_URL } from "@/config/config";
import apiFetch from "@/lib/api";
import { verifyRecaptcha } from "@/lib/verifyRecaptcha";
import { redirect } from "next/navigation";

type FormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();

export async function submitUserRegistrationForm(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  
  const token = str(formData.get("recaptchaToken"));
  if (!token || !(await verifyRecaptcha(token, "register_form"))) {
    return {
      success: false,
      message: "Captcha verification failed. Please try again.",
      errors: { captcha: ["Captcha verification failed"] },
    };
  }

  const payload = {
    organization_name: str(formData.get("organization_name")),
    organization_working: str(formData.get("organization_working")),
    email: str(formData.get("email")),
    mobile: str(formData.get("mobile")),
    contact_person_name: str(formData.get("contact_person_name")),
    gstin: str(formData.get("gstin")),
    address: str(formData.get("address")),
    city: str(formData.get("city")),
    state: str(formData.get("state")),
    country: str(formData.get("country")),
  };

  const errors: Record<string, string[]> = {};

if (!payload.organization_name) errors.organization_name = ["Organization name is required"];
  if (!payload.organization_working) errors.organization_working = ["This field is required"];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) errors.email = ["Enter a valid email"];
  if (!/^\d{10}$/.test(payload.mobile)) errors.mobile = ["Enter a valid 10-digit mobile number"];
  if (!payload.contact_person_name) errors.contact_person_name = ["Contact person name is required"];

  if (Object.keys(errors).length) {
    return { success: false, message: "Please fix the errors first.", errors };
  }

  const url = `${API_URL}auth/register`;
  let result: FormState;

  try { 
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await response.text();
    console.log("REGISTER", response.status, response.url, "redirected:", response.redirected);

    const data = JSON.parse(text);
    console.log("REGISTER RESULT", data.message, data.data, data.errors);

   result = response.ok && data?.data?.id
      ? { success: true, message: data.message, errors: {} }
      : { success: false, message: data?.message ?? "Registration failed", errors: data?.errors ?? {} };
  } catch (e) {
    console.error("REGISTER ERROR", e);
    result = { success: false, message: "Something went wrong. Please try again.", errors: {} };
  }

  if (result.success) redirect("/thank-you");
  return result;
}