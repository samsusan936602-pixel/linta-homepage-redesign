# ANH ZORVENA ASV 预检记录 — 2026-10-12

此记录是预防性技术预检，不是 ASV 报告或 AoSC，不构成 PCI 通过声明。
目前未提供完整 ASV PDF/CSV，实际 FAIL 数、按 CVE/端口/主机去重结果、Special Notes 和人工声明项目均未知，不能填写为零。

## 已确认的环境和根因

- 主域名及 www 使用 Cloudflare 代理；其 AAAA 是 Cloudflare 边缘地址，源站未发现全局 IPv6 地址。
- 源站为 Alibaba Cloud Linux 3，真实对外服务是系统 RPM Nginx；应用仅监听 127.0.0.1:3232，另有其他站点 3209/3231，不能覆盖其配置。
- 原 Nginx 1.24 系统包包含厂商回移安全补丁，不能仅凭版本号将所有历史 CVE 判为失败。本次共享服务器维护后，真实运行二进制已为官方稳定版 1.30.5。
- 原源站 TLS 1.3 握手失败；共享 Nginx 更新后再次从外部验证，TLS 1.0/1.1 拒绝、1.2/1.3 成功。
- 本地依赖审计发现 Next.js 15.5.21 和图像/CSS 等依赖需要更新；这是依赖审计结果，不是 ASV FAIL 数。已部署 Next.js 15.5.27、sharp 0.35.5、postcss 8.5.23、nanoid 3.3.18、source-map-js 1.2.2。生产依赖审计为 0 条已知漏洞，见 audit-production-final.json；不等于 ASV 的 0 FAIL。
- SSH 22 公网开放。用户明确要求维持现有规则；未验证替代管理通道，因此未修改 SSH、防火墙或云安全组。服务器本机 firewalld 未运行，iptables 默认接受；公网端口过滤的实际结果另见独立外部证据。

## 本次修改与备份

| 项目 | 路径或操作 | 备份/回滚 |
|---|---|---|
| DNS 扫描入口 | Cloudflare API 添加 A scan.anhzorvena.com → 47.253.4.131，proxied=false，TTL 自动 | dns-before-scan.json；只改扫描 A，MX 核对未变 |
| 真实商城扫描 vhost | /etc/nginx/conf.d/scan.anhzorvena.com.conf，反代同一 127.0.0.1:3232，Host 保留扫描域名，reconcile 管理接口不公开 | /root/anhzorvena-backups/20261012-asv/scan-config-before/；新建文件前确认和备份已有文件 |
| 扫描 HTTPS | certbot certonly --webroot -w /var/www/anhzorvena.com/acme -d scan.anhzorvena.com --cert-name scan.anhzorvena.com | 证书有效至 2027-01-10；不复制或输出私钥 |
| 自动续期 | /etc/systemd/system/anhzorvena-scan-cert-renew.service 与 .timer | 仅新建扫描站续期单元，主站续期服务保留 |
| Nginx 升级准备 | /etc/yum.repos.d/nginx-asv-stable.repo（disabled），官方签名验证和旧新 RPM 留存 | nginx-before.tar.gz、nginx-before-binary、nginx-before.service、repos-before/、rpms-before/ |
| Checkout 域名校验 | lib/payments/origin.ts、http.ts、tests/checkout-origin.test.ts | 原生产 release 20261009-audit1 保留，扫描 host 与 Origin 必须精确对应 |
| 应用版本与响应头 | package.json、package-lock.json、next.config.ts | package-before.json、package-lock-before.json；生产 release 另行记录 |

生产版本为 `/var/www/anhzorvena.com/releases/20261012-asv1`，源码构建目录为 `/var/www/anhzorvena.com/build-asv-20261012`。部署脚本 `/opt/anhzorvena/deploy-asv.sh`，记录 `/root/anhzorvena-backups/20261012-asv/deploy-asv.log`；原版本 `/var/www/anhzorvena.com/releases/20261009-audit1` 保留。构建、lint、类型检查成功，30 项支付与购物车测试通过；`poweredByHeader: false` 已上线。新版本使用原站真实商品图片，不覆盖其他网站。

配置过程每次先执行 `nginx -t` 成功后才 `systemctl reload nginx`。升级准备脚本因其他站点临时配置错误在测试阶段停止，没有由该脚本执行升级；后续发现另一并发维护已经完成共享 Nginx 更新，重新核实运行版本和服务健康，未回退他人变更。

## 真实外部验证

- `dns-scan-verified.json`：Cloudflare API 回读 DNS only A；公共 DoH 同时返回源站地址。
- `external-ports-independent.json`：独立 Check-Host 各端口两个外部节点。22/80/443 可连接；3000/3232/3389/3306/5432/6379/9090 均超时。超时表示这些节点未能连接，不证明全网或所有端口均被关闭。
- `tls-scan-external.json`：本机外部 TCP 到源站 IP，SNI 为 scan.anhzorvena.com；旧协议拒绝，新协议成功，另以默认可信证书链验证主机名，首页 200。
- 本机网络存在代理干扰，普通 Resolve-DnsName 和纯 TCP connect 对任意端口的结果不可信，已弃用；没有将源站 localhost 检查称为公网验证。
- 源站本机辅助检查：Nginx 配置通过、商城和其他网站服务 active；不存在的 member.php/newreply.php/editpost.php 为真实 404。未收到 ASV 误报证据，因此未为规避扫描批量拦截 PHP 路径。
- `http-production-final.json`：本机从外部直连源站 IP，分别使用主站与扫描站 SNI/Host，首页、真实商品页与 checkout 均 200，X-Powered-By 均不存在，checkout CSP 存在。两站合法 Origin 的空 charge 请求返回 404（无订单，没有发起扣款），说明通过域名和会话校验；陌生 Origin 403、未签名 Webhook 401、公开 reconcile 404。www 原路径 301 到主域。此检查不等于真实信用卡收款成功。

## 支付页面资源与声明边界

- 本站 Next.js JS/CSS 和支付品牌图标由本站提供；Accept.js 来自 Authorize.net HTTPS 官方域名，并调用其支付令牌化服务。
- Accept.js **会处理并直接向支付网关传输持卡人数据**，不能将它声明为“不处理或传输卡数据”。本站支付后端接收 opaqueData 令牌，订单确认依赖服务器校验、签名 Webhook 和后续交易查询。
- Checkout 已设 nonce CSP；新增扫描域名继续使用同一页面、同一 CSP 和后端支付逻辑。支付接口未使用宽泛跨域白名单。
- 对外资源和脚本仍应由商户完成授权清单、用途说明、变更审查及适用的脚本完整性/篡改检测控制。本文和一次预检不能替代持续控制或平台声明。

## 平台和云控制台尚需处理

1. 正式扫描范围需由 ASV 确认：扫描域名提供真实支付环境，但主域、源站 IP、共享服务及公网 SSH 不会因新增扫描别名自动出范围。
2. MX 为合法 Cloudflare Email Routing 收信设施，保持原记录；是否纳入范围由其职责与 ASV 确定。www 为 canonical 301 别名，提交真实声明。
3. 收到完整 PDF/CSV 后统计 FAIL，区分 PASS/Potential Problems/Special Notes，并按漏洞、CVE、端口、主机归并根因。
4. 完成 Scope Validation、Special Note Declaration、必要的 Dispute、Final Approval；若无按钮联系收单机构/平台/ASV 开启流程。最终下载由 ASV 批准的 AoSC。
5. 保留 SSH 的前提下，后续可在验证 Workbench/跳板机并获得固定管理 CIDR 后收紧访问。当前没有执行该变更。

当前保守结论：C。仍有 SSH 22 公网管理端口暴露，依用户要求保留现有规则；应先由 ASV 确认真实范围及该管理入口的处理要求，再发起正式重扫。应用补丁已部署，不能因此宣称 PCI 已通过。浏览器连接超时，未完成本轮浏览器渲染/交互截图验证；HTTP/API、构建和自动化测试证据不冒充浏览器证据。

参考官方安全公告：[Nginx](https://nginx.org/en/security_advisories.html)、[Next.js 安全公告](https://github.com/vercel/next.js/security/advisories)。本项目采用 App Router/Linux；针对 Windows、Pages Router 或其他未启用功能的公告需按实际适用条件归因，不自动计为已证实漏洞。
