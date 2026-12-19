/** Rethinksoft paid plans. One place for names, prices and billing interval. */
export type PlanKey = 'launch' | 'portfolio';
export type Interval = 'month' | 'year';

/** Billing interval for every paid plan. Change here to switch all plans. */
export const billingInterval: Interval = 'month';
const unit = billingInterval === 'month' ? 'month' : 'year';

export const plans: Record<PlanKey, { key: PlanKey; name: string; cents: number; tagline: string }> = {
  launch: { key: 'launch', name: 'Launch', cents: 4900, tagline: 'One business with your AI workforce' },
  portfolio: { key: 'portfolio', name: 'Portfolio', cents: 9900, tagline: 'Up to three businesses with hands-on help' },
};

export const isPlanKey = (value: unknown): value is PlanKey => value === 'launch' || value === 'portfolio';
export const planPrice = (key: PlanKey) => `$${plans[key].cents / 100}`;
export const planLabel = (key: PlanKey) => `${plans[key].name}, ${planPrice(key)}/${unit}`;
export const billingUnit = unit;

export function stripeKey() {
  return process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY || undefined;
}

export function siteOrigin(url: URL) {
  return import.meta.env.DEV ? url.origin : process.env.SITE_URL || import.meta.env.SITE;
}

async function stripe(path: string, key: string, body?: URLSearchParams) {
  try {
    const response = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${key}` },
      body,
      signal: AbortSignal.timeout(10000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/** Create a Stripe Checkout session for a plan. Returns the hosted checkout URL or null. */
export async function createPlanCheckout(key: string, plan: PlanKey, origin: string) {
  const success = new URL('/start', origin);
  const body = new URLSearchParams({
    mode: 'subscription',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(plans[plan].cents),
    'line_items[0][price_data][recurring][interval]': billingInterval,
    'line_items[0][price_data][product_data][name]': `Rethinksoft ${plans[plan].name}`,
    'metadata[plan]': plan,
    'subscription_data[metadata][plan]': plan,
    allow_promotion_codes: 'true',
    // Stripe swaps in the real session id; keep the braces unencoded.
    success_url: `${success.href}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: new URL('/pricing?checkout=cancelled', origin).href,
  });
  const session = await stripe('checkout/sessions', key, body);
  const url = typeof session?.url === 'string' ? session.url : '';
  return url && new URL(url).origin === 'https://checkout.stripe.com' ? url : null;
}

export type PaidCheckout = {
  sessionId: string; plan: PlanKey; email: string; name: string; customer: string; subscription: string;
};

/** Ask Stripe whether this checkout session completed a plan purchase. */
export async function getPaidCheckout(key: string, sessionId: string): Promise<PaidCheckout | null> {
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId)) return null;
  const session = await stripe(`checkout/sessions/${sessionId}`, key);
  if (!session || session.status !== 'complete') return null;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return null;
  const plan = session.metadata?.plan;
  if (!isPlanKey(plan) || session.mode !== 'subscription') return null;
  return {
    sessionId,
    plan,
    email: String(session.customer_details?.email || ''),
    name: String(session.customer_details?.name || ''),
    customer: String(session.customer || ''),
    subscription: String(session.subscription || ''),
  };
}

/** Tag the Stripe subscription with the workspace it belongs to, so billing and workspace stay linked. */
export async function tagSubscription(key: string, subscription: string, businessId: string, businessName: string) {
  if (!subscription) return;
  await stripe(`subscriptions/${subscription}`, key, new URLSearchParams({
    'metadata[business_id]': businessId,
    'metadata[business_name]': businessName.slice(0, 200),
  }));
}

/** Current subscription status from Stripe (active, trialing, past_due, canceled...). */
export async function subscriptionStatus(key: string, subscription: string) {
  if (!/^sub_[A-Za-z0-9]{6,200}$/.test(subscription)) return null;
  const sub = await stripe(`subscriptions/${subscription}`, key);
  return typeof sub?.status === 'string' ? sub.status as string : null;
}

/** Open Stripe's customer billing portal. Needs the portal saved once in the Stripe dashboard. */
export async function billingPortalUrl(key: string, customer: string, returnUrl: string) {
  if (!/^cus_[A-Za-z0-9]{6,200}$/.test(customer)) return null;
  const portal = await stripe('billing_portal/sessions', key, new URLSearchParams({ customer, return_url: returnUrl }));
  const url = typeof portal?.url === 'string' ? portal.url : '';
  return url && new URL(url).origin === 'https://billing.stripe.com' ? url : null;
}
