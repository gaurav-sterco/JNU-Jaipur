"use server";

import { verifyRecaptcha } from "@/lib/verifyRecaptcha";
import { API_URL } from "@/config/config";
import { redirect } from "next/navigation";
import { createPaymentLink } from "@/lib/payu";

export type Fee = {
  fee_applicable: boolean;
  convocation_fee: number;
  convocation_fee_already_paid: boolean;
  attire_charge: number;
  accompanying_persons: number;
  accompanying_charge: number;
  total_payable: number;
};

export type FormState = {
  success: boolean;
  message: string;
  errors: Record<string, string[]>;
  registrationNo?: string;
  fee?: Fee;
};

const fail = (message: string, errors: Record<string, string[]> = {}): FormState =>
  ({ success: false, message, errors });

// small helper, because we call two APIs
async function post(path: string, body: Record<string, string>) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Accept": "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await response.json();
  return { ok: response.ok && data?.status === true, data };
}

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

  // 1. register
  let registrationNo: string | undefined;
  try {
    const { ok, data } = await post("convocation/register", payload);
    if (!ok) return fail(data?.message ?? "Registration failed", data?.errors ?? {});
    registrationNo = data?.data?.registration_no;
  } catch {
    return fail("Something went wrong. Please try again.");
  }

     let paymentUrl = "";

  try {
    const { ok, data } = await post("convocation/calculate-fee", {
      portal: payload.portal,
      convocation_mode: payload.convocation_mode,
      accompanying_persons: payload.accompanying_persons,
    });
    if (!ok) throw new Error("Fee calculation failed");

    // the amount comes from your server, never from the browser
    const amount = Number(data.data.total_payable);
    if (!Number.isFinite(amount)) throw new Error("Fee amount is missing");
    console.log("Convocation fee:", amount);

    if (amount > 0) {
      paymentUrl = await createPaymentLink({
        amount,
        registrationNo: registrationNo!,
        name: payload.full_name,
        email: payload.email,
        phone: payload.mobile,
      });
    }
  } catch (error) {
    console.error(error);
    return {
      success: true,
      message: `Registration ${registrationNo} is saved, but payment could not be started. Please contact the university.`,
      errors: {},
    };
  }

  // nothing to pay: stay on the form and say so
  if (!paymentUrl) {
    return {
      success: true,
      message: `Registration ${registrationNo} completed. No payment is required.`,
      errors: {},
    };
  }

  redirect(paymentUrl); // keep outside try/catch
}