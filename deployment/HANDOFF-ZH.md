# ANH ZORVENA 部署与邮件交接

完成日期：2026-09-21

## 网站

- 正式网址：https://anhzorvena.com
- www 自动跳转至主域名；HTTP 自动跳转 HTTPS。
- 公司：ANH ZORVENA LLC
- 公司通讯地址：9980 S 300 W STE 700, SANDY, UT 84070, United States
- 客服：support@anhzorvena.com
- 已发布现有目录内全部 69 件产品，69 个独立详情链接，130 张本地商品图片；所有现有选项已设为可加入购物车。
- 保留支付品牌卡片和结账流程。支付尚未开通，结账不生成订单、不扣款、不发确认邮件，也不清空购物车。
- 登录与注册完全在客户浏览器内运行，保存姓名、邮箱、随机盐及 PBKDF2-SHA256 密码校验值（600,000 次迭代）；不保存明文密码，不上传登录资料。提供记住登录、退出和删除本地账户。
- 本地账户不是服务端身份认证，不跨设备同步，不验证邮箱所有权，不提供邮件找回密码；清除浏览器网站数据会删除账户。
- 联系表单打开用户邮件客户端草稿，用户需在邮件客户端发送。已去掉无实际订阅功能的表单、旧公司电话和旧社交账号链接。
- SSN、出生日期、私人住宅地址、SSH 密钥和 API 凭证未放入网站或代码仓库。EIN 与注册日期未作为不必要的公开展示字段发布。
- 沿用项目现有商品资料与政策框架。本次验证了展示、链接和可选购状态，没有独立核实供应商库存、授权、履约能力或每项商品规格。

## 服务器与隔离

- 实例：47.253.4.131，Alibaba Cloud Linux 3。
- 独立用户/服务：anhzorvena / anhzorvena.service。
- 监听：127.0.0.1:3232；通过 Nginx 80/443 接入，不向公网开放应用端口。
- 发布目录：/var/www/anhzorvena.com/releases/20260921-2
- 当前软链接：/var/www/anhzorvena.com/current
- 构建目录：/var/www/anhzorvena.com/build
- 独立 Node 运行时：/opt/anhzorvena/node/bin/node
- Nginx 配置：/etc/nginx/conf.d/anhzorvena.com.conf
- 日志：/var/log/nginx/anhzorvena.com.access.log 与 .error.log；应用日志使用 journalctl -u anhzorvena.service。
- 服务内存上限 512 MB、非 root 运行、文件系统只读保护；仅 .next/cache 可写。
- 证书：/etc/letsencrypt/live/anhzorvena.com/，当前证书到期 2026-12-20。
- 续期：anhzorvena-cert-renew.timer 每日两次检查，续期后校验并平滑重载 Nginx。
- 备份：/root/anhzorvena-backups/release-20260921-2.tar.gz，原有 Nginx 配置快照和校验文件也位于此目录。
- 旧发布 20260921-1 保留供回滚；将 current 指向旧目录后重启 anhzorvena.service 可回滚本站。
- johnvarelix.com 与 zorvantrading.com 的 Nginx 配置 SHA-256 校验与修改前一致，公网响应均为 200。未修改其服务、数据或证书。
- 后续网站使用新目录、新服务及不同的本机端口，并新增自己的 server_name 配置即可；实际容量仍取决于流量和应用资源消耗。

## DNS 与爬虫

完整机器可读记录见同目录 dns-records.json，包括 Cloudflare 自动生成的完整 DKIM 公钥。

| 类型 | 名称 | 内容 | 代理/优先级 |
|---|---|---|---|
| A | @ | 47.253.4.131 | 已代理 |
| CNAME | www | anhzorvena.com | 已代理 |
| MX | @ | route1.mx.cloudflare.net | 15 |
| MX | @ | route3.mx.cloudflare.net | 35 |
| MX | @ | route2.mx.cloudflare.net | 66 |
| TXT | @ | v=spf1 include:_spf.mx.cloudflare.net ~all | 仅 DNS |
| CNAME | brevo1._domainkey | b1.anhzorvena-com.dkim.brevo.com | 仅 DNS |
| CNAME | brevo2._domainkey | b2.anhzorvena-com.dkim.brevo.com | 仅 DNS |
| TXT | @ | brevo-code:5cfadc4b8d1c143b1f6c813e426710f3 | 仅 DNS |
| TXT | _dmarc | v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com | 仅 DNS |
| TXT | cf2024-1._domainkey | Cloudflare Email Routing 自动生成的 DKIM 公钥，详见 JSON | 仅 DNS |

- Cloudflare Full (strict)；Always Use HTTPS 开启。
- Bot Fight Mode、AI bots protection、托管 robots.txt、Browser Integrity Check 已关闭；security_level 为 essentially_off。现有配置无自定义爬虫挑战规则。
- robots.txt 允许抓取，并声明 https://anhzorvena.com/sitemap.xml。
- 使用 Googlebot、GPTBot、ClaudeBot User-Agent 的公开请求均返回 200。这不能等同真实平台已经抓取或收录。
- 只有一条根域 SPF。Brevo 当前账户返回的域名验证要求为所有权 TXT、双 DKIM CNAME 和 DMARC，没有要求增加根域 Brevo SPF 或 MX，因此没有添加多余/冲突记录。Brevo 默认回信域名的 SPF 由其基础设施处理，本站域名通过 DKIM 对齐支持 DMARC。
- DMARC 当前为 p=none（监测），并不拒收伪造邮件。未在缺少实际收发报文证据时升级拒收策略。

## 邮件状态

收信：support@anhzorvena.com → Cloudflare Email Routing → grannynita1934@gmail.com。

- Gmail 目标地址：verified。
- Email Routing：enabled=true，synced=true，status=ready。
- Support to Gmail 专用规则：enabled=true。
- Catch-all：关闭；未配置其他普通收信前缀。

发信：Gmail 发信别名 → Brevo SMTP → 收件人。

- Brevo 域名：verified=true、authenticated=true。
- 双 DKIM、所有权 TXT、DMARC：全部 status=true。
- 发件人 ANH ZORVENA Support / support@anhzorvena.com：active=true。
- Brevo SMTP relay：enabled=true。
- 未替用户完成 Gmail 的 SMTP 认证，未获取或输出 SMTP 密钥。
- 未发送测试邮件，因此实际 Gmail 收件、SMTP 提交、收件箱投递、邮件头 SPF/DKIM/DMARC 结果及发信评分仍待最后测试。DNS 生效不代表投递评分已验证。

## Gmail 手工配置

1. 登录 grannynita1934@gmail.com，进入“设置 → 查看所有设置 → 账号和导入 → 用这个地址发送邮件 → 添加其他电子邮件地址”。
2. 显示名称填写 ANH ZORVENA Support，地址填写 support@anhzorvena.com，作为本人的发信地址可保留“视为别名”。
3. SMTP 服务器填写 smtp-relay.brevo.com。
4. 端口填写 587，选择 TLS（STARTTLS）。也可使用 465 + SSL。
5. 用户名填写 ba47ce001@smtp-brevo.com。
6. 密码填写 Brevo“SMTP & API → SMTP”页面创建的 SMTP key；不是 Gmail 密码，也不是本次用于配置的 Brevo API key。无需把 SMTP key 发给其他人。
7. 保存后，Gmail 会向 support@anhzorvena.com 发送验证码/链接，经 Cloudflare 转寄进入当前 Gmail；完成验证。
8. 按需将 support 设为默认发信地址，并将 Reply-to 设置为 support@anhzorvena.com。选择“回复时使用收件地址”可减少误用个人 Gmail 地址回复。
9. 从另一邮箱向 support 发送一封测试邮件，确认 Gmail 收到；再从 Gmail 选择 support 为 From 回复。收件方打开邮件原文，检查 SPF、DKIM、DMARC 的实际结果。

SMTP 指引：https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP
SMTP 密钥：https://help.brevo.com/hc/en-us/articles/7959631848850-Create-and-manage-your-SMTP-keys
Gmail 指引：https://support.google.com/mail/answer/22370?hl=en
Brevo 域名与 SPF：https://help.brevo.com/hc/en-us/articles/35852083084178-Domain-setup-for-better-email-deliverability

Google 当前公告：从 2027 年 1 月起，不再支持第三方电子邮件地址的 Send as 功能；Google Workspace 别名及其他 Gmail 地址不受影响。这会影响个人 Gmail + 自定义域名 SMTP 这一长期架构。届时需要另选支持 Brevo SMTP 的发信客户端，或另行迁移到企业邮箱；本次未擅自更换收信架构或开通付费服务。

## 验证证据

- Linux 生产构建通过，生成 99 个静态页面（包含 69 个商品详情）。
- 生产代码 ESLint 与 TypeScript 检查通过；本地 npm run lint 仅覆盖生产代码，不包含未部署的历史采集脚本。旧 scripts/gen-products.mjs 是原有截断文件，未部署或运行。
- 208 项 HTTP 检查通过：69 个商品详情、130 张商品图片与主要页面/爬虫资源。
- 登录/注册/结账/购物车占位写入 API 返回 503，不伪装操作成功。
- 本地账户自动测试通过：注册、密码校验值不含明文、重复注册拒绝、错误密码、会话/持久登录、退出、删除。
- Chrome 实测：加入购物车 → 结账 → 提交预览提示，无订单/扣款，购物车保留；错误登录提示；手机菜单与搜索；注册页面显示。
- 手机 390×844：登录页无横向溢出；桌面首页图片正确显示。当前浏览器未捕获应用 warning/error。完整成功注册流程使用自动化逻辑测试验证，没有在正式站点创建测试账户。
- 本次浏览器测试购物车已清空，测试输入未传送到服务器。
- 未独立测试真实支付、真实订单、Gmail SMTP 认证或真实邮件评分；这些不属于已完成能力。
