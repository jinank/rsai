import type { APIRoute } from 'astro';
import { createPlanCheckout, isPlanKey, siteOrigin, stripeKey } from '../../lib/plans';

export const prerender = false;

/** Send a visitor to Stripe Checkout for a plan. Works from a form post or a plain link (?plan=launch). */
async function startCheckout(plan: unknown, url: URL, redirect: (path: string, status?: 300 | 301 | 302 | 303 | 304 | 307 | 308) => Response) {
  if (!isPlanKey(plan)) return new Response('Choose a plan: launch or portfolio.', { status: 400 });
  const key = stripeKey();
  if (!key) return redirect('/pricing?checkout=unavailable', 303);
  const checkoutUrl = await createPlanCheckout(key, plan, siteOrigin(url));
  return redirect(checkoutUrl || '/pricing?checkout=error', 303);
}

export const POST: APIRoute = async ({ request, url, redirect }) => {
  const form = await request.formData().catch(() => null);
  return startCheckout(form?.get('plan'), url, redirect);
};

export const GET: APIRoute = ({ url, redirect }) => startCheckout(url.searchParams.get('plan'), url, redirect);
