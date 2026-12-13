import type { APIRoute } from 'astro';
import { pagePath, skillsGuide, skillsGuideKey } from '../../lib/skills-guide';

export const POST: APIRoute = async ({ url, redirect }) => {
  const key = skillsGuideKey();
  if (!key) return redirect(`${pagePath}?order=unavailable#buy`, 303);

  try {
    const origin = import.meta.env.DEV ? url.origin : process.env.SITE_URL || import.meta.env.SITE;
    const success = new URL(pagePath, origin);
    // Stripe swaps in the real session id; keep the braces unencoded.
    const successUrl = `${success.href}?order=paid&session_id={CHECKOUT_SESSION_ID}#buy`;
    const session = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: new URLSearchParams({
        mode: 'payment',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][unit_amount]': String(skillsGuide.cents),
        'line_items[0][price_data][product_data][name]': `${skillsGuide.name} (PDF guide by ${skillsGuide.author})`,
        'line_items[0][quantity]': '1',
        'metadata[product]': skillsGuide.product,
        success_url: successUrl,
        cancel_url: new URL(`${pagePath}?order=cancelled#buy`, origin).href,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (session.ok) {
      const data = await session.json();
      if (typeof data.url === 'string' && new URL(data.url).origin === 'https://checkout.stripe.com') {
        return redirect(data.url, 303);
      }
    }
  } catch {
    // Keep Stripe credentials and response details on the server.
  }
  return redirect(`${pagePath}?order=error#buy`, 303);
};
