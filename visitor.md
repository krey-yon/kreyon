# Website visitor email alerts

Get an email such as **Someone from Mumbai, India visited example.com** when a visitor opens your site. Aira Cloud sends the message through Resend and includes the time in India. Location is approximate and may be unavailable.

## Add a website

1. In Coolify, append the site's exact origin to Aira Cloud's `VISIT_ORIGINS`. Keep existing entries and redeploy Aira. Include each hostname separately, with no paths or trailing slashes.

   ```env
   VISIT_ORIGINS=https://example.com,https://www.example.com,https://another.example
   ```

2. Add this tag once inside the shared HTML `<head>` and deploy the website. For Vite, use the root `index.html`. If your site requires consent, load the script after consent.

   ```html
   <script defer crossorigin="anonymous" referrerpolicy="origin" src="https://aira.kreyon.in/visit.js"></script>
   ```

3. Open the site in a fresh browser session. In Developer Tools → Network, look for a successful `GET /visit.js` followed by `POST /v1/visits` with status **204**. Check your inbox and spam folder.

If your site uses a Content Security Policy, allow `https://aira.kreyon.in` in both `script-src` and `connect-src`.

## Set up Aira Cloud once

Deploy the [Aira Cloud](https://github.com/krey-yon/Aira_Cloud) version that serves both routes above. Keep all Resend credentials in the Aira service's runtime environment. No API key belongs in the website or this repository.

| Coolify variable | Value |
| --- | --- |
| `RESEND` or `RESEND_API_KEY` | Existing Resend API key |
| `RESEND_FROM` | Sender address verified with Resend |
| `AIRA_NOTIFY_EMAIL` | Inbox that receives alerts |
| `VISIT_ORIGINS` | Comma-separated list of allowed site origins. An empty list disables alerts. |
| `VISIT_TRUST_CLOUDFLARE` | Set to `true` only after configuring the proxy below. |

For city and country, proxy **aira.kreyon.in** through Cloudflare and enable [Add visitor location headers](https://developers.cloudflare.com/rules/transform/managed-transforms/reference/#add-visitor-location-headers). Restrict direct access to Aira's origin so visitors cannot supply their own location headers. Then enable the trust setting and redeploy. Without trusted headers, alerts still arrive with location unavailable.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| 404 on either route | Verify the deployed Aira version and hostname. |
| 403 or a CORS error | Compare the site's `location.origin` with the allowed list, including scheme, subdomain and port. |
| 429 | Each Aira process allows 10 attempts per minute and 60 per hour across all sites. Excess alerts are dropped. |
| 502 | Check Aira's Resend key, sender and recipient settings. |
| No POST on refresh | With session storage available, the tracker skips repeat loads in the same tab until 30 minutes of inactivity. |
| 204 but no email | Resend accepted the request. Check its delivery log and your spam folder. |

The tracker sends a bodyless request with the site origin and omits cookies, page paths and query strings. Aira and its proxy receive ordinary network metadata, including IP information. Origin checks can be bypassed by non-browser clients, so consider rate limiting at the proxy too.
