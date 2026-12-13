import type { APIRoute } from 'astro';
import { getFounderBusiness, getLaunchBrief } from '../../lib/db';

export const POST: APIRoute = async ({ request, redirect, url, cookies }) => {
  const form = await request.formData().catch(() => null);
  const plan = form?.get('plan');
  if (plan !== 'launch' && plan !== 'portfolio') {
    return new Response('Invalid plan', { status: 400 });
  }
  const variable = plan === 'launch' ? 'STRIPE_LAUNCH_PRICE_ID' : 'STRIPE_PORTFOLIO_PRICE_ID';
  const price = process.env[variable] || import.meta.env[variable];
  const key = process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY;
  if (!key || !price) return redirect('/?checkout=unavailable#pricing', 303);

  const origin = import.meta.env.DEV ? url.origin : process.env.SITE_URL || import.meta.env.SITE;
  const body = new URLSearchParams({
    mode: 'subscription',
    'line_items[0][price]': price,
    'line_items[0][quantity]': '1',
    'subscription_data[metadata][plan]': plan,
    success_url: new URL('/start', origin).href,
    cancel_url: new URL('/?checkout=cancelled#pricing', origin).href,
  });
  const businessId = form?.get('business');
  if (businessId !== null && businessId !== undefined) {
    const [id, token] = (cookies.get('rethink_founder')?.value || '').split('.');
    if (!id || !token || id !== businessId || !getFounderBusiness(id, token)) {
      return new Response('Workspace unavailable', { status: 403 });
    }
    body.set('client_reference_id', id);
    body.set('subscription_data[metadata][business_id]', id);
    const template = getLaunchBrief(id)?.template;
    if (template) body.set('subscription_data[metadata][template]', template);
    body.set('success_url', new URL('/founder/' + id, origin).href);
    body.set('cancel_url', new URL('/founder/' + id, origin).href);
  }
  try {
    const result = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (result.ok) {
      const session = await result.json();
      if (typeof session.url === 'string' && new URL(session.url).origin === 'https://checkout.stripe.com') {
        return redirect(session.url, 303);
      }
    }
  } catch {
    // Keep credentials and Stripe response details on the server.
  }
  return redirect('/?checkout=error#pricing', 303);
};
