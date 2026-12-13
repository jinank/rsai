import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { cutroom, cutroomKey, cutroomPath, cutroomZipPath, isPaidCutroomSession } from '../../lib/cutroom';
import { stripeSessionId } from '../../lib/skills-guide';

/** Streams the skill zip only for a checkout session that Stripe reports as paid. */
export const GET: APIRoute = async ({ url, redirect }) => {
  const id = stripeSessionId(url.searchParams.get('session_id'));
  const key = cutroomKey();
  const file = cutroomZipPath();
  if (!id || !key || !file) return redirect(`${cutroomPath}?order=unavailable#buy`, 303);
  if (!(await isPaidCutroomSession(key, id))) return redirect(`${cutroomPath}?order=unpaid#buy`, 303);

  const zip = await readFile(file);
  return new Response(zip, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${cutroom.downloadName}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};
