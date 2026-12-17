import { env } from '$env/dynamic/private';
import { error, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { DEMO } from '$lib/demo.js';

// A private-link gate for a one-person tool.
//
// Visit /k/<ACCESS_KEY> once per device. That sets a long-lived cookie, and
// the cookie is what lets /api/* through.
//
// Off only for the demo build and local dev. A deployed copy with no
// ACCESS_KEY refuses every /api call (503) rather than serving open.
//
// The cookie holds a SHA-256 of the key, not the key itself.

const COOKIE = 'onething_key';
const ONE_YEAR = 60 * 60 * 24 * 365;

/** @param {string} text */
async function sha256(text) {
	const bytes = new TextEncoder().encode(text);
	const digest = await crypto.subtle.digest('SHA-256', bytes);
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compare two strings without bailing out at the first difference. */
function safeEqual(a, b) {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	const { pathname } = event.url;

	// The public demo never calls /api, so it refuses those routes outright,
	// even if someone later puts real credentials in the demo project.
	if (DEMO) {
		if (pathname.startsWith('/api/')) throw error(404, 'Not found');
		return resolve(event);
	}

	const key = event.platform?.env?.ACCESS_KEY ?? env.ACCESS_KEY;

	// No key set. Local dev stays open for convenience. A real deployment
	// fails closed instead, so a missing or deleted secret can never leave
	// your tasks open to anyone.
	if (!key) {
		if (dev) return resolve(event);
		if (pathname.startsWith('/api/')) {
			throw error(503, 'ACCESS_KEY is not set. See the README.');
		}
		return resolve(event);
	}

	const expected = await sha256(key);

	// The private link: set the cookie, then drop the key from the address bar.
	if (pathname.startsWith('/k/')) {
		const given = await sha256(decodeURIComponent(pathname.slice(3)));
		if (!safeEqual(given, expected)) throw error(404, 'Not found');
		event.cookies.set(COOKIE, expected, {
			path: '/',
			httpOnly: true,
			secure: event.url.protocol === 'https:',
			sameSite: 'strict',
			maxAge: ONE_YEAR
		});
		throw redirect(303, '/');
	}

	// Everything that touches Notion or the Anthropic key needs the cookie.
	if (pathname.startsWith('/api/')) {
		const have = event.cookies.get(COOKIE) ?? '';
		if (!safeEqual(have, expected)) throw error(401, 'Not signed in');
	}

	return resolve(event);
}
