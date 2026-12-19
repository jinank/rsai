import type { APIRoute } from 'astro';
import { getFounderBusiness, getFounderPlan } from '../../lib/db';
import { billingPortalUrl, siteOrigin, stripeKey } from '../../lib/plans';

export const prerender = false;

/** Open Stripe's billing portal for the workspace in this browser (change plan, card, cancel, invoices). */
export const POST: APIRoute = async ({ cookies, url, redirect }) => {
  const [id, token] = (cookies.get('rethink_founder')?.value || '').split('.');
  const business = id && token ? getFounderBusiness(id, token) : null;
  if (!business) return redirect('/start', 303);
  const key = stripeKey();
  const { stripeCustomer } = getFounderPlan(business.id);
  const back = new URL(`/founder/${business.id}`, siteOrigin(url)).href;
  const portal = key && stripeCustomer ? await billingPortalUrl(key, stripeCustomer, back) : null;
  return redirect(portal || `/founder/${business.id}?billing=unavailable`, 303);
};
