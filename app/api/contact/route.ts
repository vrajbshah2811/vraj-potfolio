import { NextResponse } from "next/server";
import { validateContactForm, type ContactFormInput } from "@/lib/contact-validation";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getFormInput(value: unknown): ContactFormInput {
  const data = isRecord(value) ? value : {};
  return {
    name: typeof data.name === "string" ? data.name.trim() : "",
    email: typeof data.email === "string" ? data.email.trim() : "",
    subject: typeof data.subject === "string" ? data.subject.trim() : "",
    message: typeof data.message === "string" ? data.message.trim() : "",
  };
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "The submitted form data is invalid." }, { status: 400 });
  }

  const form = getFormInput(payload);
  const errors = validateContactForm(form);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ message: "Please review the form fields.", errors }, { status: 422 });
  }

  const endpoint = process.env.FORMSPREE_ENDPOINT?.trim() || "https://formspree.io/f/myejnryq";
  if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint)) {
    return NextResponse.json(
      { message: "The contact form email service isn't configured yet. Please email me directly instead." },
      { status: 503 },
    );
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, _replyto: form.email, _subject: form.subject }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return NextResponse.json(
      { message: "The email service couldn't be reached. Please try again or email me directly." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { message: "Your message couldn't be sent. Please try again or email me directly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ message: "Your message was submitted. Thanks for reaching out!" });
}
