# Contact form

[MinhOS Mail](../workspace/README.md#minhos) embeds the same form with separate field IDs and inline delivery errors. Sending from either form uses the same delivery endpoint and limits. Minimize Mail to keep a draft while switching desktop apps.

The [form](../../src/components/sections/collaborate/contact-form.tsx) sends JSON to [POST /api/contact](../../src/app/api/contact/route.ts). Inputs are disabled while the request is pending. The form retains the draft on failure and clears it on success. Editing a new message enables submission again.

The [request policy](../../src/app/api/contact/request-policy.ts) trims the name, email and message, requires a valid email and accepts messages of 10 to 3,000 characters. It filters links and common spam terms. A filled honeypot returns success without sending an email.

The limiter counts up to three valid submission attempts per IP over a rolling hour on each server instance. It expires inactive entries during later requests. Instances do not share counters. The deployment proxy must supply the client address. Invalid requests do not consume a slot.

## Delivery

Set the [email environment variables](../../README.md#contact-email) on the server. [Email rendering](../../src/app/api/contact/email-templates.ts) escapes substituted values and uses the HTML files in [templates](../../src/app/api/contact/templates/).

An inbox delivery failure returns an error. Once the inbox accepts a message, a failed confirmation is logged and the request still succeeds. This prevents a visitor from sending a duplicate inquiry after an acknowledgement failure.

Run `npm test` for validation and limits. The [browser suite](../../tests/browser/portfolio.test.mjs) intercepts contact requests locally, including a failed submission and a delayed success. It does not require Resend credentials.
