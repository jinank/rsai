import type { APIRoute } from 'astro';
import { photoVideoKey, photoVideoPackages } from '../../lib/photo-video';

export const POST: APIRoute = async ({ request, url, redirect }) => {
  const key = photoVideoKey();
  if (!key) return redirect('/photo-to-video?order=closed#pricing', 303);
  const form = await request.formData().catch(() => null);
  const pack = photoVideoPackages.find(option => option.id === form?.get('package'));
  if (!pack) return new Response('Choose a video package.', { status: 400 });

  try {
    const origin = import.meta.env.DEV ? url.origin : process.env.SITE_URL || import.meta.env.SITE;
    const session = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: new URLSearchParams({
        mode: 'payment',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][unit_amount]': String(pack.cents),
        'line_items[0][price_data][product_data][name]': `Rethinksoft Christmas Family Film · ${pack.label}`,
        'line_items[0][quantity]': '1',
        'metadata[product]': 'photo-to-video',
        'metadata[package]': pack.id,
        success_url: new URL('/photo-to-video?order=returned#pricing', origin).href,
        cancel_url: new URL('/photo-to-video?order=cancelled#pricing', origin).href,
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
  return redirect('/photo-to-video?order=error#pricing', 303);
};
