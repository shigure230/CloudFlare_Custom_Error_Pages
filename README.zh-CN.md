# Cloudflare Custom Error Pages

[English](README.md) · **简体中文**

这是一套用于 Cloudflare **错误页面（Error Pages）** 的静态 HTML 模板，覆盖 WAF 拦截、限速、质询和 5XX / 1XXX 错误。[v5](v5/) 提供最新版模板，[v4](v4/) 可继续用于现有配置。

## 效果展示与在线演示

[打开 captcha.eqi.me 体验交互式质询](https://captcha.eqi.me/)

| 交互式质询 · 深色模式 | JS 质询（五秒盾）· 深色模式 | WAF 拦截 · 浅色模式 |
| --- | --- | --- |
| <a href="Deep-color-captcha.webp"><img src="Deep-color-captcha.webp" alt="深色模式下的交互式质询" width="260"></a> | <a href="Deep-color-javascript5s.jpg"><img src="Deep-color-javascript5s.jpg" alt="深色模式下的 JS 非交互式质询" width="260"></a> | <a href="Light-color-waf_block.webp"><img src="Light-color-waf_block.webp" alt="浅色模式下的 WAF 拦截页面" width="260"></a> |

## 快速开始

**下载或 Fork → 修改信息 → 发布页面 → 在 Cloudflare 抓取**

> [!NOTE]
> 自定义错误页面需要支持该功能的 Cloudflare 付费套餐。要应用错误页的域名也需要开启 Cloudflare 代理。 [套餐说明](https://developers.cloudflare.com/rules/custom-errors/#availability)

### 1. 获取模板

Fork 本仓库，或在 GitHub 点击 **Code → Download ZIP** 下载并解压。模板都在 `v5/` 目录。

### 2. 换成自己的联系方式和链接

只修改你要用的模板。把显示的邮箱和 `mailto:` 邮件链接都换成自己的，更新页面里指向站点的链接，再修改页脚的署名和网址。 [个性化设置](#个性化设置)

### 3. 发布 HTML 页面

把修改后的模板发布到可公开访问的静态站点。如果用 Cloudflare Pages 直接上传，把整个 `v5` 文件夹放进一个新的上传目录，再上传这个父目录，发布后的地址就会保留 `/v5/` 前缀。如果控制台里还有页面使用 `/v4/`，把 `v4` 也放在同一个上传目录里。发布后，先用浏览器打开一个模板地址，确认页面能正常显示。 [Cloudflare Pages 直接上传](https://developers.cloudflare.com/pages/get-started/direct-upload/)

### 4. 在 Cloudflare 控制台填写地址

1. 打开 **错误页面（Error Pages）**。只给一个域名设置时，进入对应站点。如果要为账户里的域名统一设置，进入账户设置。同类型的站点级配置优先生效。
2. 按[模板对应关系](#模板对应关系)找到要替换的页面类型，选择 **⋯ → 编辑 → 自定义页面**，粘贴你发布的完整地址并确认。例如，Pages 上的 WAF 阻止页地址可以是 `https://your-project.pages.dev/v5/waf_block`。
3. 确认这一行显示「自定义」并出现「上次提取时间」，再用自己的测试域名验证实际效果。 [Cloudflare 错误页面配置说明](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/)

[![Cloudflare 账户级错误页面设置，显示各模板的发布地址和上次提取时间](Setting-Reference.webp)](Setting-Reference.webp)

*上图是账户级配置示例。**显示（Show）** 一栏是发布后的模板地址，**上次提取时间（Last fetched）** 是 Cloudflare 保存模板的时间。*

> [!IMPORTANT]
> 模板改好并重新发布后，回到对应行选择 **⋯ → 重新抓取自定义页面**。即使模板地址没变，也要重新抓取。 [Cloudflare 重新抓取说明](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/#fetch-custom-error-page-again)

## 模板对应关系

| 控制台页面类型 | Dashboard page type | 模板 |
| --- | --- | --- |
| WAF 阻止 | WAF block | [waf_block.html](v5/waf_block.html) |
| IP / 国家 / 地区阻止 | IP/Country block | [ip_block.html](v5/ip_block.html) |
| IP / 国家 / 地区质询 | IP/Country challenge | [ip_challenge.html](v5/ip_challenge.html) |
| 500 类错误 | 500 class errors | [500_errors.html](v5/500_errors.html) |
| 1000 类错误 | 1000 class errors | [1000_errors.html](v5/1000_errors.html) |
| 交互式质询 | Interactive challenge | [captcha.html](v5/captcha.html) |
| 托管质询 / I’m Under Attack Mode | Managed challenge / I’m Under Attack Mode | [managed.html](v5/managed.html) |
| 非交互式质询 | Non-interactive challenge | [javascript.html](v5/javascript.html) |
| 速率限制阻止 | Rate limiting block | [429_errors.html](v5/429_errors.html) |

按你的控制台实际显示的页面类型绑定即可。 [Cloudflare 页面类型](https://developers.cloudflare.com/rules/custom-errors/reference/error-page-types/)

## 功能亮点

- **中英日三语自适应。** 按浏览器的首选语言顺序匹配简体中文、英文或日文。没有匹配的语言时，默认显示英文。
- **深浅色自动适配。** 页面加载时根据访客的配色偏好选择浅色或深色主题。
- **动画与操作反馈。** 页面过渡和状态动画让访客更容易辨认当前状态，并根据访客的「减少动态效果」偏好减弱动效。
- **默认遮罩访客 IP。** 单击或用键盘操作可显示完整 IP，再操作一次可恢复遮罩，减少分享截图时意外暴露完整 IP 的可能。
- **一键复制 Ray ID。** 访客可以复制本次请求的 Cloudflare Ray ID 并附在问题反馈中，管理员可用它在安全事件中查找对应请求。 [Cloudflare Ray ID](https://developers.cloudflare.com/fundamentals/reference/cloudflare-ray-id/#security-events)
- **按需展开技术详情。** 5XX 和 1XXX 模板将 Cloudflare 的诊断信息放在可展开区域，禁用 JavaScript 时也能查看。

## 个性化设置

| 修改内容 | 怎么改 |
| --- | --- |
| 联系邮箱 | 在 `v5/*.html` 中全局搜索 `admin@eqi.me`，替换为自己的邮箱，例如 `support@example.com`。同时替换 `mailto:` 的地址、可见文字和 `i18n` 中的中日英文案。 |
| 页脚署名与链接 | 在 `v5/*.html` 中搜索 `class="credit"`。把 `Shigure230`、`https://me.shigure.io/` 和 `Hosted by` 改成自己的名称、网址和署名文案。想省略署名时，可以移除整个 `<p class="credit">…</p>`。 |
| 页面文案 | 同时修改 HTML 中的默认文字和页面脚本中的 `i18n.en`、`i18n.zh`、`i18n.ja`。WAF 等页面的联系说明还可能在 `what_b`，5XX 的 TLS 联系说明在 `tlsContact`。 |
| 主题和站点图标 | 在相应 HTML 的 `<style>` 中修改颜色变量，例如 `--accent`、`--bg`，并检查浅色和深色效果。可在 `<head>` 添加指向自己公开图标的 `<link rel="shortcut icon">`。 |

### 修改诊断页脚

诊断页脚显示 Cloudflare 提供的 Ray ID、IP 和地区，缺失的项目会隐藏。IP 默认遮罩，可点击或用键盘展开。修改交互或翻译时编辑 [scripts/footer.js](scripts/footer.js)，修改样式时编辑 [scripts/footer.css](scripts/footer.css)，然后在仓库根目录运行以下命令。

```bash
node scripts/sync-footer.cjs
node scripts/sync-footer.cjs --check
node --test scripts/templates.test.cjs
```

提交改动的页脚源文件和同步生成的 `v5/*.html`。每个 v5 页面都内联了页脚样式和脚本。替换邮箱、署名或主题时，直接编辑 HTML 即可。

## 预览与排查

- 直接打开静态模板可以检查样式和文案。此时可能看见原始占位符，或看不到可用的验证控件。Cloudflare 在真实拦截、质询和错误响应中注入内容。
- v5 的脚本标签保留 `data-cfasync="false"`，让主题、翻译和诊断页脚脚本在错误响应中跳过 Cloudflare Rocket Loader 的改写。 [Rocket Loader 脚本排除说明](https://developers.cloudflare.com/speed/optimization/content/rocket-loader/ignore-javascripts/)
- 每个质询模板在 `<body>` 内保留一次对应的占位符。v5 的四个质询页都使用 `::CF_WIDGET_BOX::`。非交互质询 `javascript.html` 保留自定义验证状态，并提供可见区域供 Cloudflare 注入内容。各类质询继续使用各自的 HTML 文件和地址。保留 5XX 和 1XXX 页面各自的错误详情占位符。质询模板不要添加 `<meta name="referrer">`。 [质询模板规范](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/#custom-challenge-pages) · [错误占位符](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/)
- 从 v4 切换时，在控制台填写对应的 v5 地址，先在测试域名确认效果再切换生产配置。
- 控制台抓取失败时，检查模板 URL 以及引用的资源能否公开访问。如果发布后仍显示旧版，检查上次抓取时间。如果触发了别的页面，检查站点级配置和是否有匹配的自定义响应规则。 [官方排查指南](https://developers.cloudflare.com/rules/custom-errors/troubleshooting/) · [错误页匹配顺序](https://developers.cloudflare.com/rules/custom-errors/#how-it-works)

## 许可证

[GNU General Public License v3](LICENSE)
