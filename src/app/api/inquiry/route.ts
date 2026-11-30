import { sendFormMail } from "@/lib/mail";
import { contactEmail, wholesaleEmail } from "@/lib/site";

const volumes = new Set(["1-50", "51-150", "151-500", "500+"]);
const locales = new Set(["lt", "en", "fr"]);

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function emailOk(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  if (text(data.website, 80)) {
    return Response.json({ ok: true });
  }

  const kind = data.kind === "wholesale" ? "wholesale" : data.kind === "contact" ? "contact" : "";
  const name = text(data.name, 120);
  const email = text(data.email, 200);
  const phone = text(data.phone, 40);
  const message = text(data.message, 4000);
  const locale = locales.has(String(data.locale)) ? String(data.locale) : "lt";
  const submitted = new Date().toLocaleString("lt-LT", {
    timeZone: "Europe/Vilnius",
  });

  if (!kind || !name || !emailOk(email)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  try {
    if (kind === "contact") {
      if (!message) return Response.json({ ok: false }, { status: 400 });
      await sendFormMail({
        to: contactEmail,
        replyTo: email,
        subject: `Kontaktų užklausa — ${name}`,
        rows: [
          { label: "Vardas", value: name },
          { label: "El. paštas", value: email },
          { label: "Telefonas", value: phone || "—" },
          { label: "Žinutė", value: message },
          { label: "Kalba", value: locale },
          { label: "Pateikta", value: submitted },
        ],
      });
    } else {
      const company = text(data.company, 160);
      const volume = text(data.volume, 20);
      const parts = Array.isArray(data.parts)
        ? data.parts
            .filter((item): item is string => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 20)
        : [];
      if (!volumes.has(volume) || parts.length === 0) {
        return Response.json({ ok: false }, { status: 400 });
      }
      await sendFormMail({
        to: wholesaleEmail,
        replyTo: email,
        subject: `Didmenos paraiška — ${company || name}`,
        rows: [
          { label: "Vardas", value: name },
          { label: "Įmonė", value: company || "—" },
          { label: "El. paštas", value: email },
          { label: "Telefonas", value: phone || "—" },
          { label: "Dalių per mėnesį", value: volume },
          { label: "Dalių rūšys", value: parts.join(", ") },
          { label: "Žinutė", value: message || "—" },
          { label: "Kalba", value: locale },
          { label: "Pateikta", value: submitted },
        ],
      });
    }
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }

  return Response.json({ ok: true });
}
