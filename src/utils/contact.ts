import { env } from "cloudflare:workers";

const maxBody = 24_000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactFields {
	name: string;
	email: string;
	message: string;
}

type Result = { status: number; error?: string; fields?: ContactFields; retryAfter?: string };

async function readForm(request: Request) {
	const reader = request.body?.getReader();
	if (!reader) return null;
	const decoder = new TextDecoder();
	let bytes = 0;
	let body = "";
	try {
		while (true) {
			const { value, done } = await reader.read();
			if (done) return new URLSearchParams(body + decoder.decode());
			bytes += value.byteLength;
			if (bytes > maxBody) {
				await reader.cancel();
				return null;
			}
			body += decoder.decode(value, { stream: true });
		}
	} finally {
		reader.releaseLock();
	}
}

function escapeHtml(text: string) {
	return text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] || character);
}

export async function sendContact(request: Request, origin: string): Promise<Result> {
	if (request.headers.get("origin") !== origin) return { status: 403, error: "Please send your message from the Bóinne contact page." };
	if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
		return { status: 415, error: "Please use the contact form to send your message." };
	}
	const form = await readForm(request);
	if (!form) return { status: 413, error: "This message is too large. Please shorten it and try again." };
	if (form.get("website")) return { status: 303 };

	const fields = {
		name: form.get("name")?.trim() || "",
		email: form.get("email")?.trim() || "",
		message: form.get("message")?.trim() || "",
	};
	const { name, email, message } = fields;
	if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 || !emailPattern.test(email) || message.length < 10 || message.length > 3000) {
		return { status: 400, fields, error: "Enter your name, a valid email address and a message between 10 and 3,000 characters." };
	}

	const ip = request.headers.get("CF-Connecting-IP") || "local";
	const { success } = await env.CONTACT_LIMIT.limit({ key: ip });
	if (!success) return { status: 429, fields, retryAfter: "60", error: "Too many messages were submitted. Please wait a minute and try again." };
	if (!env.CONTACT_TO) return { status: 503, fields, error: "The contact inbox is temporarily unavailable. Please try again later." };

	try {
		await env.CONTACT_EMAIL.send({
			from: { email: env.CONTACT_FROM, name: "Bóinne contact form" },
			to: env.CONTACT_TO,
			replyTo: email,
			subject: "New message from Bóinne",
			text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
			html: `<p>From ${escapeHtml(name)} (&lt;${escapeHtml(email)}&gt;)</p><p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>`,
		});
		return { status: 303 };
	} catch {
		console.error("Bóinne contact form delivery failed");
		return { status: 503, fields, error: "Your message could not be delivered. Please try again later." };
	}
}
