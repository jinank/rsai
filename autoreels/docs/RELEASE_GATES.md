# Before private beta

The [existing AutoReels product](https://www.autoreels.co/) already markets creation and scheduling under this name. Clear branding, domain, trademark and commercial work authorization before public use. No clearance is implied.

[Faceless](https://faceless.video/) emphasizes channel automation. [Revid](https://www.revid.ai/) groups creation and editing tools. [OpusClip](https://www.opus.pro/) focuses on extracting clips and [HeyGen](https://www.heygen.com/) on avatars. Keep the first recurring workflow focused on an editable queue of upcoming episodes. Measure how many users review a second episode.

## Operational gates

- Replace local auth with [Supabase Auth](https://supabase.com/docs/guides/auth). Migrate owners to verified identities and enforce membership with Postgres RLS. Exercise negative access tests against private storage.
- Store immutable per-attempt usage including failed work. Reject estimates above provider and tenant caps. Measure queue age, retry rate, narration truncation and p95 time to playback.
- Require source review for factual material. Keep generated fiction labeled. Validate distribution rights for voices and graphics before commercial use.
- Test duplicate signed Stripe events and subscription expiry before granting paid balances. Require unique series occurrences and authorization checks before enabling automatic publishing.
