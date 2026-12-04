# Cloudflare Custom Error Pages

**English** · [简体中文](README.zh-CN.md)

Static HTML templates for Cloudflare **Error Pages**, including WAF blocks, rate limits, challenges, and 5XX and 1XXX errors. [v5](v5/) contains the current templates. [v4](v4/) remains available for existing deployments.

## Screenshots and live demo

[Try the interactive challenge at captcha.eqi.me](https://captcha.eqi.me/)

| Interactive challenge · Dark | JS challenge (five-second check) · Dark | WAF block · Light |
| --- | --- | --- |
| <a href="Deep-color-captcha.webp"><img src="Deep-color-captcha.webp" alt="Interactive challenge in dark mode" width="260"></a> | <a href="Deep-color-javascript5s.jpg"><img src="Deep-color-javascript5s.jpg" alt="Non-interactive JS challenge in dark mode" width="260"></a> | <a href="Light-color-waf_block.webp"><img src="Light-color-waf_block.webp" alt="WAF block in light mode" width="260"></a> |

## Quick start

**Download or fork → Customize → Publish → Fetch in Cloudflare**

> [!NOTE]
> Error Pages require a supported paid Cloudflare plan. The hostname you want to customize must be proxied through Cloudflare. [Cloudflare plan availability](https://developers.cloudflare.com/rules/custom-errors/#availability)

### 1. Get the templates

Fork this repository or select **Code → Download ZIP** on GitHub and extract it. The templates are in `v5/`.

### 2. Add your own contact details and links

Edit the templates you plan to use. Replace the support email in both the displayed text and the `mailto:` link, update any site-specific URLs, and change the footer name and link. [Customization guide](#customization)

### 3. Publish the HTML

Use any publicly accessible static host. With Cloudflare Pages Direct Upload, place the entire `v5` folder inside a new upload directory and upload that parent directory to keep the `/v5/` URL prefix. Include `v4` alongside it if your current Error Pages still use `/v4/`. Open one of your published URLs in a browser to confirm it serves the right page. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

### 4. Set the URLs in Cloudflare

1. Open **Error Pages** in the zone settings for one domain or in the account settings to apply the templates across the account. A zone-level page takes precedence over the account-level page of the same type.
2. Find the page type in the [template mapping](#template-mapping). Select **⋯ → Edit → Custom page**, paste the full URL of your published template, and confirm. For example, the WAF block template on Pages could be `https://your-project.pages.dev/v5/waf_block`.
3. Check that the row shows **Custom** and has a **Last fetched** timestamp. Then verify the result on a test hostname you control. [Cloudflare Error Pages setup](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/)

[![Account-level Cloudflare Error Pages settings showing each template URL and its last fetch time](Setting-Reference.webp)](Setting-Reference.webp)

*Account-level example. **Show** lists the published template URL, and **Last fetched** shows when Cloudflare copied it.*

> [!IMPORTANT]
> After publishing a change to a template, select **⋯ → Fetch custom page again** for the affected page type, even if its URL stays the same. [Cloudflare refetch instructions](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/#fetch-custom-error-page-again)

## Template mapping

| Dashboard page type | Template |
| --- | --- |
| WAF block | [waf_block.html](v5/waf_block.html) |
| IP/Country block | [ip_block.html](v5/ip_block.html) |
| IP/Country challenge | [ip_challenge.html](v5/ip_challenge.html) |
| 500 class errors | [500_errors.html](v5/500_errors.html) |
| 1000 class errors | [1000_errors.html](v5/1000_errors.html) |
| Interactive challenge | [captcha.html](v5/captcha.html) |
| Managed challenge / I’m Under Attack Mode | [managed.html](v5/managed.html) |
| Non-interactive challenge | [javascript.html](v5/javascript.html) |
| Rate limiting block | [429_errors.html](v5/429_errors.html) |

Use the page types shown in your dashboard. [Cloudflare page types](https://developers.cloudflare.com/rules/custom-errors/reference/error-page-types/)

## Features

- **Automatic language selection.** Pages use the first supported language in the browser's preference list. English, Japanese, and Simplified Chinese are supported, with English as the fallback.
- **Light and dark themes.** Each page matches the visitor's color scheme preference when it loads.
- **Animation and interaction feedback.** Page transitions and animated status indicators give visitors visual feedback. The templates reduce motion when the visitor requests it.
- **IP masking by default.** Click the masked IP or activate it with the keyboard to reveal the full address. Activate it again to mask it, helping keep the full address out of shared screenshots.
- **One-click Ray ID copying.** Visitors can copy the request's Cloudflare Ray ID for a support report, and site owners can use it to look up the request in Security Events. [Cloudflare Ray ID](https://developers.cloudflare.com/fundamentals/reference/cloudflare-ray-id/#security-events)
- **Expandable error details.** The 5XX and 1XXX templates keep Cloudflare's technical details in a collapsible section that works even when JavaScript is disabled.

## Customization

| What to change | Where to edit |
| --- | --- |
| Support email | Search `v5/*.html` for `admin@eqi.me` and replace it with your address, for example `support@example.com`. Update the `mailto:` destination, visible text, and localized `i18n` strings. |
| Footer credit and link | Search for `class="credit"` in `v5/*.html`. Replace `Shigure230`, `https://me.shigure.io/`, and `Hosted by` with your name, URL, and wording. To omit the credit, remove the entire `<p class="credit">…</p>` element. |
| Page copy | Update the default HTML text and the corresponding `i18n.en`, `i18n.zh`, and `i18n.ja` strings. Some WAF and challenge contact messages use `what_b`. The 5XX TLS contact message uses `tlsContact`. |
| Theme and favicon | Update color variables such as `--accent` and `--bg` in the template's `<style>` blocks. Check both light and dark modes. To supply a favicon, add a `<link rel="shortcut icon">` in `<head>` that points to your public icon. |

### Edit the diagnostic footer

The diagnostic footer shows the Ray ID, IP address, and location supplied by Cloudflare. Missing values are hidden. The IP address is masked by default and can be revealed by clicking or using the keyboard. Edit [scripts/footer.js](scripts/footer.js) for behavior and translations or [scripts/footer.css](scripts/footer.css) for styling, then run these commands with Node.js from the repository root.

```bash
node scripts/sync-footer.cjs
node scripts/sync-footer.cjs --check
node --test scripts/templates.test.cjs
```

Commit the changed footer source and the generated `v5/*.html`. Each v5 page includes the footer styles and script inline. To change the support email, credit, or theme, edit the HTML directly.

## Preview and troubleshooting

- Open a static template to review its styling and text. Raw placeholders may appear and the challenge widget may be unavailable. Cloudflare fills those placeholders when it serves a real block, challenge, or error response.
- Keep `data-cfasync="false"` on v5 script tags so Rocket Loader leaves the theme, translations, and diagnostic footer scripts executable on error responses. [Rocket Loader script exclusions](https://developers.cloudflare.com/speed/optimization/content/rocket-loader/ignore-javascripts/)
- Keep each challenge template's token once in the `<body>`. All four v5 challenge templates use `::CF_WIDGET_BOX::`. The non-interactive `javascript.html` keeps its custom status text and gives Cloudflare a visible slot for injected content. Each challenge type has its own HTML file and URL. Keep the respective error details tokens in the 5XX and 1XXX templates. Avoid adding `<meta name="referrer">` to challenge pages. [Challenge template requirements](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/#custom-challenge-pages) · [Error tokens](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/)
- To move from v4 to v5, enter the corresponding v5 URL in the dashboard and verify it on a test hostname before switching production.
- If Cloudflare cannot fetch the template, check that the URL and any linked assets are publicly reachable. If visitors still get the old page, check the last fetch time. If they get a different page, check for a zone-level override or a matching custom response rule. [Troubleshooting guide](https://developers.cloudflare.com/rules/custom-errors/troubleshooting/) · [Error page precedence](https://developers.cloudflare.com/rules/custom-errors/#how-it-works)

## License

[GNU General Public License v3](LICENSE)
