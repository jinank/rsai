import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** The paid "9 Claude skills for websites" guide by Joanna Stoffregen (Labsbit AI). */
export const skillsGuide = {
  slug: 'claude-website-skills',
  product: 'claude-website-skills',
  cents: 500,
  name: '9 Claude skills for websites that don’t look AI-made',
  author: 'Joanna Stoffregen',
  authorOrg: 'Labsbit AI',
  pages: 8,
  linksChecked: '8 December 2026',
  downloadName: 'Website-Skills-Joanna-Stoffregen.pdf',
} as const;

export const pagePath = `/tools/${skillsGuide.slug}`;

/**
 * The PDF never lives in public/. It is read from a private path on the server
 * (SKILLS_GUIDE_PDF_PATH, or data/private/ which is gitignored) and only streamed
 * after Stripe confirms a paid checkout session.
 */
export function skillsGuidePdfPath() {
  const configured = process.env.SKILLS_GUIDE_PDF_PATH || import.meta.env.SKILLS_GUIDE_PDF_PATH;
  const path = resolve(configured || 'data/private/claude-website-skills.pdf');
  return existsSync(path) ? path : undefined;
}

/** Stripe key, only when sales are switched on and the file is in place to deliver. */
export function skillsGuideKey() {
  const enabled = process.env.SKILLS_GUIDE_ORDERS_ENABLED ?? import.meta.env.SKILLS_GUIDE_ORDERS_ENABLED;
  if (enabled !== 'true' || !skillsGuidePdfPath()) return undefined;
  return process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY;
}

export const stripeSessionId = (value: unknown) =>
  typeof value === 'string' && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(value) ? value : undefined;

/** Ask Stripe whether this checkout session paid for the guide. */
export async function isPaidSession(key: string, id: string) {
  try {
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const session = await response.json();
    return session.payment_status === 'paid' && session.metadata?.product === skillsGuide.product;
  } catch {
    return false;
  }
}
