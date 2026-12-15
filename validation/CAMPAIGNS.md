# Validation campaign runbook

Use one intent per ad group. Show sample footage and describe the waitlist in every creative. The proposed prices test willingness to pay. Only completed paid beta orders represent customers.

| Route | Creative |
| --- | --- |
| /ai-faceless-video-generator | The eclipse without a camera |
| /ai-youtube-shorts-generator | A daily challenge |
| /ai-instagram-reels-generator | A quiet visual break |
| /ai-storytelling-video-generator | A two-sentence mystery |
| /automated-content-channels | A week of planned prompts |
| /ai-video-automation-for-creators | A weekly creator routine |

Use links such as /ai-storytelling-video-generator?utm_source=meta&utm_medium=paid_social&utm_campaign=mystery01&utm_content=eclipse&utm_term=fiction. Use consistent nonpersonal tags. Google click IDs and fbclid are retained with consent. The first tagged visit and most recent campaign are stored in local storage. Declining clears the local attribution. Do not include sensitive information in URLs.

## Configuration

Set NEXT_PUBLIC_POSTHOG to the project key and NEXT_PUBLIC_POSTHOG_HOST to its ingestion host. Set NEXT_PUBLIC_GA_ID to the GA4 stream ID. Set NEXT_PUBLIC_ADS_ID and NEXT_PUBLIC_ADS_LABEL to the Google Ads lead conversion ID and label. Use one primary lead conversion to avoid counting imported GA4 leads twice. Set NEXT_PUBLIC_META_PIXEL, server-only META_TOKEN and META_VERSION (supported Graph version including v prefix). Redeploy after changing public settings.

Validate with Tag Assistant, Meta Test Events and PostHog live events in staging. Test decline first. Consent gates vendor scripts, campaign identifiers and visitor events. The confirmation opt-in is independent. Meta Lead, QualifiedLead and PaidBetaInterest use matching browser/server IDs. Server delivery is best effort. Inspect logs for delivery errors. A qualified registration has niche, experience and platform. Only an explicit Yes counts as paid beta interest. PaidBetaPurchase is counted from verified sales in the dashboard only.

## Experiment

NEXT_PUBLIC_B_PERCENT controls session assignment from 0 to 100. A uses the requested headline. B tests alternative wording, opening clip, CTA, plan button emphasis, field order and an extra campaign sentence. Edit app/site.tsx and app/forms.tsx to isolate one variable at a time. Browser session assignment persists across internal navigation. Export registrations by variant and compare the PageView and PlanSelected counts. Check placement and device mix before inferring a winner.

Enter incremental USD spend and clicks once per batch in /admin using exact campaign tags. Figures are cumulative. CPC divides spend by clicks, CPL by registrations, CAC by distinct paying registrants, ROAS divides gross payments by spend. Visitors are consenting browser IDs. Conversion rate uses tracked registrations only. Multiple registrations per browser can inflate that ratio. Untracked campaign fields are unavailable. Reconcile spend with source platforms and exclude staff traffic using separate environments.
