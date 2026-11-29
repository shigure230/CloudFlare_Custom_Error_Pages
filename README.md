# Cloudflare Custom Error Pages

**English** · [简体中文](README.zh-CN.md)

Static HTML templates for Cloudflare **Error Pages**, including WAF blocks, rate limits, challenges, and 5XX and 1XXX errors. The HTML files in `v4/` are ready to deploy.

## Screenshots and live demo

[Try the interactive challenge at captcha.eqi.me](https://captcha.eqi.me/)

| Interactive challenge · Dark | JS challenge (five-second check) · Dark | WAF block · Light |
| --- | --- | --- |
| <a href="Deep-color-captcha.webp"><img src="Deep-color-captcha.webp" alt="Interactive challenge in dark mode" width="260"></a> | <a href="Deep-color-javascript5s.jpg"><img src="Deep-color-javascript5s.jpg" alt="Non-interactive JS challenge in dark mode" width="260"></a> | <a href="Light-color-waf_block.webp"><img src="Light-color-waf_block.webp" alt="WAF block in light mode" width="260"></a> |

## Features

- **Automatic language selection.** Pages use the first supported language in the browser's preference list. English, Japanese, and Simplified Chinese are supported, with English as the fallback.
- **Light and dark themes.** Each page matches the visitor's color scheme preference when it loads.
- **Animation and interaction feedback.** Page transitions and animated status indicators give visitors visual feedback. The templates reduce motion when the visitor requests it.
- **IP masking by default.** Click the masked IP or activate it with the keyboard to reveal the full address. Activate it again to mask it, helping keep the full address out of shared screenshots.
- **One-click Ray ID copying.** Visitors can copy the request's Cloudflare Ray ID for a support report, and site owners can use it to look up the request in Security Events. [Cloudflare Ray ID](https://developers.cloudflare.com/fundamentals/reference/cloudflare-ray-id/#security-events)
- **Expandable error details.** The 5XX and 1XXX templates keep Cloudflare's technical details in a collapsible section that works even when JavaScript is disabled.

## Quick start

1. Fork this repository or select **Code → Download ZIP** on GitHub and extract it. Replace the support email, footer credit, and link in `v4/` with your own details. See [Customization](#customization).
2. Publish `v4/` to a publicly accessible static host. With Cloudflare Pages **Direct Upload**, create an upload directory, put the entire `v4` folder inside it, and upload the parent directory. This keeps the `/v4/` prefix in the published URLs. Open a template URL in a browser to confirm it serves the expected page. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
3. Open **Error Pages** in the Cloudflare dashboard. Use the zone settings for one domain or the account settings for multiple domains. For each relevant page type below, select **⋯ → Edit → Custom page**, enter its full URL, and confirm. A Pages URL looks like `https://your-project.pages.dev/v4/waf_block`. Pages redirects `.html` URLs to their extensionless equivalents by default. [Edit Error Pages](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/) · [Pages route matching](https://developers.cloudflare.com/pages/configuration/serving-pages/#route-matching)
4. On a test domain you control, use a browser to verify the error message, diagnostics, or challenge widget. After publishing an update, use **Fetch custom page again** for each affected page type, even when the URL stays the same. [Fetch custom error pages again](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/#fetch-custom-error-page-again)

Error Pages require a supported paid Cloudflare plan and a proxied DNS record for the protected hostname. A zone-level Error Page takes precedence over the account-level page of the same type. [Availability and precedence](https://developers.cloudflare.com/rules/custom-errors/#availability)

## Template mapping

| Dashboard page type | Template |
| --- | --- |
| WAF block | [waf_block.html](v4/waf_block.html) |
| IP/Country block | [ip_block.html](v4/ip_block.html) |
| IP/Country challenge | [ip_challenge.html](v4/ip_challenge.html) |
| 500 class errors | [500_errors.html](v4/500_errors.html) |
| 1000 class errors | [1000_errors.html](v4/1000_errors.html) |
| Interactive challenge | [captcha.html](v4/captcha.html) |
| Managed challenge / I’m Under Attack Mode | [managed.html](v4/managed.html) |
| Non-interactive challenge | [javascript.html](v4/javascript.html) |
| Rate limiting block | [429_errors.html](v4/429_errors.html) |

Use the page types shown in your dashboard. [Cloudflare page types](https://developers.cloudflare.com/rules/custom-errors/reference/error-page-types/)

## Customization

| What to change | Where to edit |
| --- | --- |
| Support email | Search `v4/*.html` for `admin@eqi.me` and replace it with your address, for example `support@example.com`. Update the `mailto:` destination, visible text, and localized `i18n` strings. |
| Footer credit and link | Search for `class="credit"` in `v4/*.html`. Replace `Shigure230`, `https://me.shigure.io/`, and `Hosted by` with your name, URL, and wording. To omit the credit, remove the entire `<p class="credit">…</p>` element. |
| Page copy | Update the default HTML text and the corresponding `i18n.en`, `i18n.zh`, and `i18n.ja` strings. Some WAF and challenge contact messages use `what_b`. The 5XX TLS contact message uses `tlsContact`. |
| Theme and favicon | Update color variables such as `--accent` and `--bg` in the template's `<style>` blocks. Check both light and dark modes. To supply a favicon, add a `<link rel="shortcut icon">` in `<head>` that points to your public icon. |

### Edit the diagnostic footer

The diagnostic footer shows the Ray ID, IP address, and location supplied by Cloudflare. Missing values are hidden. The IP address is masked by default and can be revealed by clicking or using the keyboard. To change masking, the copy button, or the labels, edit [scripts/footer.js](scripts/footer.js) and run these commands with Node.js from the repository root.

```bash
node scripts/sync-footer.cjs
node scripts/sync-footer.cjs --check
node --test scripts/templates.test.cjs
```

Commit `scripts/footer.js` and the generated changes in `v4/*.html`. Each deployed page contains the inline script. To change only the support email, credit, or theme, edit the HTML directly.

## Preview and troubleshooting

- Open a static template to review its styling and text. Raw placeholders may appear and the challenge widget may be unavailable. Cloudflare fills those placeholders when it serves a real block, challenge, or error response.
- Keep each challenge template's token once in the `<body>`. The non-interactive `javascript.html` uses `::IM_UNDER_ATTACK_BOX::` with its own visible status text. The other challenge templates use `::CF_WIDGET_BOX::`. Keep the respective error details tokens in the 5XX and 1XXX templates. Avoid adding `<meta name="referrer">` to challenge pages. [Challenge template requirements](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/#custom-challenge-pages) · [Error tokens](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/)
- If Cloudflare cannot fetch the template, check that the URL and any linked assets are publicly reachable. If visitors still get the old page, check the last fetch time. If they get a different page, check for a zone-level override or a matching custom response rule. [Troubleshooting guide](https://developers.cloudflare.com/rules/custom-errors/troubleshooting/) · [Error page precedence](https://developers.cloudflare.com/rules/custom-errors/#how-it-works)

## License

[GNU General Public License v3](LICENSE)
