import { createHash, timingSafeEqual } from "node:crypto";
import { API_URL } from "@/config/config";

export async function POST(request: Request) {
  // PayU sends form data, not JSON
  const form = new URLSearchParams(await request.text());
  const f = (name: string) => form.get(name) ?? "";

  // 1. check that the request really came from PayU
  const source = [
    process.env.PAYU_CLIENT_SECRET, f("status"),
    "", "", "", "", "",
    f("udf5"), f("udf4"), f("udf3"), f("udf2"), f("udf1"),
    f("email"), f("firstname"), f("productinfo"), f("amount"), f("txnid"), f("key"),
  ].join("|");

  const expected = Buffer.from(createHash("sha512").update(source).digest("hex"));
  const received = Buffer.from(f("hash"));

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    console.error("PayU webhook: hash mismatch", f("txnid"));
    return new Response("Invalid hash", { status: 400 });
  }

  // 2. save the result in your database through your backend
  const saved = await fetch(`${API_URL}convocation/payment-status`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "X-Webhook-Token": process.env.PAYMENT_WEBHOOK_TOKEN!,
    },
    body: JSON.stringify({
      registration_no: f("udf1"),
      status: f("status"),
      amount: f("amount"),
      transaction_id: f("txnid"),
      payu_id: f("mihpayid"),
    }),
    cache: "no-store",
  });

  if (!saved.ok) return new Response("Could not save", { status: 500 });

  return new Response("OK"); // PayU expects 200
}