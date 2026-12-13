import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { isPaidSession, pagePath, skillsGuide, skillsGuideKey, skillsGuidePdfPath, stripeSessionId } from '../../lib/skills-guide';

/** Streams the guide only for a checkout session that Stripe reports as paid. */
export const GET: APIRoute = async ({ url, redirect }) => {
  const id = stripeSessionId(url.searchParams.get('session_id'));
  const key = skillsGuideKey();
  const file = skillsGuidePdfPath();
  if (!id || !key || !file) return redirect(`${pagePath}?order=unavailable#buy`, 303);
  if (!(await isPaidSession(key, id))) return redirect(`${pagePath}?order=unpaid#buy`, 303);

  const pdf = await readFile(file);
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${skillsGuide.downloadName}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};
