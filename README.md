# Cloudflare Custom Error Pages

这是一套用于 Cloudflare **错误页面（Error Pages）** 的静态 HTML 模板，覆盖 WAF 拦截、限速、质询和 5XX / 1XXX 错误。页面根据浏览器语言选择中文、日文或英文，并支持浅色和深色模式。`v4/` 里的 HTML 可以直接部署。

[English quick start](#english-quick-start)

## 快速开始

1. Fork 仓库，或通过 GitHub 的 **Code → Download ZIP** 下载并解压。在 `v4/` 中把邮箱、页脚署名和链接换成自己的信息，见[个性化设置](#个性化设置)。
2. 把 `v4/` 部署到可公开访问的静态站点。使用 Cloudflare Pages **直接上传（Direct Upload）** 时，新建一个上传目录，将整个 `v4` 文件夹放进去，再上传这个父目录。这样部署后的路径仍以 `/v4/` 开头。用浏览器确认模板地址能公开打开，并显示对应页面。 [Cloudflare Pages 直接上传](https://developers.cloudflare.com/pages/get-started/direct-upload/)
3. 在 Cloudflare 控制台打开**错误页面（Error Pages）**。单个域名的配置在对应站点下，跨域名的配置在账户设置下。按下表找到对应项，选择 **⋯ → 编辑 → 自定义页面**，填入完整的模板 URL 并确认。使用 Pages 时，示例地址是 `https://your-project.pages.dev/v4/waf_block`。Pages 默认会将 `.html` 地址重定向到无扩展名地址。 [配置错误页面](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/) · [Pages 路由规则](https://developers.cloudflare.com/pages/configuration/serving-pages/#route-matching)
4. 在自己的测试域名用浏览器触发相应的错误或质询，确认拦截提示、诊断信息和验证控件符合预期。更新 HTML 后，回到控制台对改过的项目选择**重新抓取自定义页面**，同一 URL 也需要重新抓取。 [重新抓取模板](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/#fetch-custom-error-page-again)

Cloudflare **Error Pages** 需要支持该功能的付费套餐，并且被保护域名的 DNS 记录需经 Cloudflare 代理。同一类型的站点级配置优先于账户级配置。 [套餐与生效范围](https://developers.cloudflare.com/rules/custom-errors/#availability)

## 模板对应关系

| 控制台页面类型 | Dashboard page type | 模板 |
| --- | --- | --- |
| WAF 阻止 | WAF block | [waf_block.html](v4/waf_block.html) |
| IP / 国家 / 地区阻止 | IP/Country block | [ip_block.html](v4/ip_block.html) |
| IP / 国家 / 地区质询 | IP/Country challenge | [ip_challenge.html](v4/ip_challenge.html) |
| 500 类错误 | 500 class errors | [500_errors.html](v4/500_errors.html) |
| 1000 类错误 | 1000 class errors | [1000_errors.html](v4/1000_errors.html) |
| 交互式质询 | Interactive challenge | [captcha.html](v4/captcha.html) |
| 托管质询 / I’m Under Attack Mode | Managed challenge / I’m Under Attack Mode | [managed.html](v4/managed.html) |
| 非交互式质询 | Non-interactive challenge | [javascript.html](v4/javascript.html) |
| 速率限制阻止 | Rate limiting block | [429_errors.html](v4/429_errors.html) |

按你的控制台实际显示的页面类型绑定即可。 [Cloudflare 页面类型](https://developers.cloudflare.com/rules/custom-errors/reference/error-page-types/)

## 个性化设置

| 修改内容 | 怎么改 |
| --- | --- |
| 联系邮箱 | 在 `v4/*.html` 中全局搜索 `admin@eqi.me`，替换为自己的邮箱，例如 `support@example.com`。同时替换 `mailto:` 的地址、可见文字和 `i18n` 中的中日英文案。 |
| 页脚署名与链接 | 在 `v4/*.html` 中搜索 `class="credit"`。把 `Shigure230`、`https://me.shigure.io/` 和 `Hosted by` 改成自己的名称、网址和署名文案。想省略署名时，可以移除整个 `<p class="credit">…</p>`。 |
| 页面文案 | 同时修改 HTML 中的默认文字和页面脚本中的 `i18n.en`、`i18n.zh`、`i18n.ja`。WAF 等页面的联系说明还可能在 `what_b`，5XX 的 TLS 联系说明在 `tlsContact`。 |
| 主题和站点图标 | 在相应 HTML 的 `<style>` 中修改颜色变量，例如 `--accent`、`--bg`，并检查浅色和深色效果。可在 `<head>` 添加指向自己公开图标的 `<link rel="shortcut icon">`。 |

### 修改诊断页脚

诊断页脚显示 Cloudflare 提供的 Ray ID、IP 和地区，缺失的项目会隐藏。IP 默认遮罩，可点击或用键盘展开。修改遮罩规则、复制按钮或这部分的翻译时，编辑 [scripts/footer.js](scripts/footer.js)，然后在仓库根目录运行以下命令。

```bash
node scripts/sync-footer.cjs
node scripts/sync-footer.cjs --check
node --test scripts/templates.test.cjs
```

提交 `scripts/footer.js` 和同步生成的 `v4/*.html`。每个部署页面已内联脚本。只替换邮箱、署名或主题时，直接编辑 HTML 即可。

## 预览与排查

- 直接打开静态模板可以检查样式和文案。此时可能看见原始占位符，或看不到可用的验证控件。Cloudflare 在真实拦截、质询和错误响应中注入内容。
- 每个质询模板在 `<body>` 内保留一次 `::CF_WIDGET_BOX::`。保留 5XX 和 1XXX 页面各自的错误详情占位符。质询模板不要添加 `<meta name="referrer">`。 [质询模板规范](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/#custom-challenge-pages) · [错误占位符](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/)
- 控制台抓取失败时，检查模板 URL 以及引用的资源能否公开访问。如果发布后仍显示旧版，检查上次抓取时间。如果触发了别的页面，检查站点级配置和是否有匹配的自定义响应规则。 [官方排查指南](https://developers.cloudflare.com/rules/custom-errors/troubleshooting/) · [错误页匹配顺序](https://developers.cloudflare.com/rules/custom-errors/#how-it-works)

## 演示截图

![交互式质询页面示例](captcha-demo.jpg)

![非交互式质询页面示例](javascript-demo.jpg)

## English quick start

1. Fork this repository or download the ZIP. Edit the templates in [v4/](v4/) and replace every occurrence of `admin@eqi.me`, including the visible text and the `mailto:` links. Find `class="credit"` to change the footer name `Shigure230` and the link `https://me.shigure.io/`. Update both the static copy and the `i18n` entries for any wording you change.
2. Host the HTML at publicly reachable URLs. For Cloudflare Pages Direct Upload, place the entire `v4` folder inside your upload directory so the URLs keep the `/v4/` prefix. For example, open `https://your-project.pages.dev/v4/waf_block` to check the WAF template. [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
3. In Cloudflare **Error Pages**, edit the matching page type from the table above, select **Custom page**, and enter its URL. Your protected hostname must be proxied through Cloudflare and on a plan that supports Error Pages. Test on a domain you control. Whenever you update a template, select **Fetch custom page again** for the affected page type. [Cloudflare setup](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/)
4. To change IP masking, Ray ID copying, or their labels, edit [scripts/footer.js](scripts/footer.js), then run `node scripts/sync-footer.cjs`. The HTML already includes the generated script. Keep the Cloudflare placeholders in place for the page types that use them. [Placeholder reference](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/)

## 许可证 / License

[GNU General Public License v3](LICENSE)
