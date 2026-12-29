import "server-only";

type LinkInput = {
  amount: number;
  registrationNo: string;
  name: string;
  email: string;
  phone: string;
};

export async function createPaymentLink(input: LinkInput): Promise<string> {
  // 1. get an access token
  const tokenRes = await fetch(process.env.PAYU_AUTH_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.PAYU_CLIENT_ID!,
      client_secret: process.env.PAYU_CLIENT_SECRET!,
      grant_type: "client_credentials",
      scope: "create_payment_links",
    }),
    cache: "no-store",
  });
  const token = await tokenRes.json();
  if (!token.access_token) throw new Error(`PayU token failed: ${token.error}`);

  // 2. create the link with the amount filled in
  const linkRes = await fetch(process.env.PAYU_API_URL!, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token.access_token}`,
      "merchantId": process.env.PAYU_MERCHANT_ID!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      subAmount: input.amount,
      description: `Convocation fee ${input.registrationNo}`,
      source: "API",
      invoiceNumber: input.registrationNo.replace(/[^a-zA-Z0-9]/g, "").slice(0, 25),
      transactionId: input.registrationNo.replace(/[^a-zA-Z0-9]/g, "").slice(0, 25),
      customer: { name: input.name, email: input.email, phone: input.phone },
      udf: { udf1: input.registrationNo },
      successURL: `${process.env.SITE_URL}/thank-you`,
      failureURL: `${process.env.SITE_URL}/payment-failed`,
    }),
    cache: "no-store",
  });
  const data = await linkRes.json();
  if (data.status !== 0 || !data.result?.paymentLink) {
    throw new Error(`PayU link failed: ${data.message}`);
  }
  return data.result.paymentLink;
}