export const photoVideoPackages = [
  { id: 'classic', label: 'Classic', cents: 4900, length: 'About 60 seconds', delivery: '48-hour delivery target', includes: 'Up to 4 family members, one storyline, and music.' },
  { id: 'family', label: 'Family', cents: 6900, length: 'About 90 seconds', delivery: '48-hour delivery target', includes: 'Up to 8 people, a choice of three storylines, and a personalized title card.' },
  { id: 'premium', label: 'Premium', cents: 8900, length: 'About 2 minutes', delivery: '24-hour delivery target', includes: 'Everything in Family, plus custom narration with names, one revision, and a poster PNG.' },
] as const;

export const christmasOrdersClosed = () => Date.now() >= Date.parse('2026-12-22T00:00:00-05:00');

export function photoVideoKey() {
  const enabled = process.env.PHOTO_VIDEO_ORDERS_ENABLED ?? import.meta.env.PHOTO_VIDEO_ORDERS_ENABLED;
  if (enabled !== 'true' || christmasOrdersClosed()) return undefined;
  return process.env.STRIPE_SECRET_KEY || import.meta.env.STRIPE_SECRET_KEY;
}
