import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Cutroom: Rethinksoft's Claude skill that edits raw clips into vertical shorts. Sold as a $5 zip. */
export const cutroom = {
  slug: 'cutroom',
  product: 'cutroom-skill',
  cents: 500,
  name: 'Cutroom',
  tagline: 'A Claude skill that edits raw clips into finished shorts',
  looks: 6,
  steps: 10,
  downloadName: 'Cutroom-Claude-skill.zip',
} as const;

export const cutroomPath = `/tools/${cutroom.slug}`;

/**
 * The zip never lives in public/. It is read from CUTROOM_ZIP_PATH or data/private/ (gitignored)
 * and only streamed after Stripe confirms a paid checkout session.
 */
export function cutroomZipPath() {
  const configured = process.env.CUTROOM_ZIP_PATH || import.meta.env.CUTROOM_ZIP_PATH;
  const path = resolve(configured || 'data/private/cutroom-skill.zip');
  return existsSync(path) ? path : undefined;
}

/** Stripe key, only when sales are switched on and the zip is in place to deliver. */
export function cutroomKey() {
  const enabled = process.env.CUTROOM_ORDERS_ENABLED ?? import.meta.env.CUTROOM_ORDERS_ENABLED;
  if (enabled !== 'true' || !cutroomZipPath()) return undefined;
  return process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY;
}

/** Ask Stripe whether this checkout session paid for Cutroom. */
export async function isPaidCutroomSession(key: string, id: string) {
  try {
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const session = await response.json();
    return session.payment_status === 'paid' && session.metadata?.product === cutroom.product;
  } catch {
    return false;
  }
}
