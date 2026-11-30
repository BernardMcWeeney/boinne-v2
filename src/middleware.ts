import { env } from "cloudflare:workers";
import { createHash, timingSafeEqual } from "node:crypto";
import { defineMiddleware } from "astro:middleware";

const hash = (value: string) => createHash("sha256").update(value).digest();
const setupCookie = "__Secure-boinne-setup";

export const onRequest = defineMiddleware(async ({ request, url, site, cookies }, next) => {
	const admin = /^\/_emdash\/(?:admin|api\/setup)(?:\/|$)/.test(url.pathname);
	const password = env.BOINNE_SETUP_PASSWORD;
	const remote = !import.meta.env.DEV;

	if (remote && admin && password) {
		const stamp = hash(`boinne-setup:${password}`).toString("base64url");
		const hasSetupCookie = timingSafeEqual(hash(cookies.get(setupCookie)?.value ?? ""), hash(stamp));
		const credentials = `Basic ${btoa(`boinne:${password}`)}`;
		const hasCredentials = timingSafeEqual(hash(request.headers.get("Authorization") ?? ""), hash(credentials));
		if (!hasSetupCookie && !hasCredentials) {
			return new Response("Bóinne setup access required.", {
				status: 401,
				headers: { "WWW-Authenticate": 'Basic realm="Boinne setup"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
			});
		}
		if (!hasSetupCookie) {
			cookies.set(setupCookie, stamp, {
				path: "/_emdash/", httpOnly: true, secure: true, sameSite: "strict", maxAge: 3600,
			});
		}
	}

	const setupWrite = url.pathname.startsWith("/_emdash/api/setup") && request.method === "POST";
	if (remote && setupWrite && !password) {
		return new Response("Configure BOINNE_SETUP_PASSWORD before site setup.", { status: 503 });
	}

	const response = await next();
	if (remote && response.status !== 101 && url.origin !== site?.origin) {
		const headers = new Headers(response.headers);
		headers.set("X-Robots-Tag", "noindex, nofollow");
		return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
	}
	return response;
});
