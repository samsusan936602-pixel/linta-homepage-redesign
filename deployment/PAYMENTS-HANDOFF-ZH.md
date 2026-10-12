# ANH ZORVENA 支付接入与复核


> 2026-10-09 排查更新：两笔实际交易返回处理商商户配置错误 Reason 30；详情及已修复的提示分类见 [付款失败排查](DECLINE-INVESTIGATION-20261009.md)。当前发布为 20261009-decline1，处理商配置仍待 ZEN 修正。

更新日期：2026-10-08。此说明取代 2026-09-21 交接文件中“支付尚未接入”的部分，邮件路由配置继续保留。

## 已上线的付款方式

- 网站：https://anhzorvena.com
- 采用商户绑定的 Authorize.net 生产网关和 Accept.js 本站表单，无 iframe，不跳转托管付款页。
- 支持游客下单，也支持先本地登录再下单；不强制注册。本地账户用于设备内资料预填，不是服务器订单权限凭证。
- USD；税费 $0；满 $35 免标准运费，否则 $4.99。保留 69 件现有产品和可选购状态。
- 实际卡通道：Visa、Mastercard、American Express、Discover。PayPal、Apple Pay 仅保留展示，并明确未启用。
- 卡号、安全码从客户浏览器直接交给支付服务换取一次性 opaque token；网站服务器不接收这些字段，不保存 token，不保存完整原始网关响应。
- Transaction Key、Signature Key、Brevo Key 仅在服务器环境文件。API Login ID、Public Client Key 按 Accept.js 协议提供给浏览器，不是可用于服务器扣款的完整认证凭证。网络检查仍能识别 SDK 来源；客户可见文案不显示处理商名称。
- ZEN 作为现有商户通道，不另外调用 ZEN API 发起第二笔扣款。

## 订单与失败反馈

- 创建订单时服务器使用产品目录重新计算价格，忽略浏览器上传的价格；校验数量、款式、美国收货地址、州缩写和 ZIP 格式。
- 每个订单有独立 invoice/reference，结账会话 15 分钟过期。订单创建幂等；付款提交先取得数据库原子锁，同一订单不重复发起扣款。
- 网站持久保存订单、金额和必要的联系方式/收货地址；只允许持有 HttpOnly 结账会话 cookie 的客户查询该会话订单。
- 银行拒付并不总产生 webhook。同步付款响应即时反馈；审核、退款、撤销等异步状态由 webhook 通知后查询交易详情确认，最终都读取同一订单记录。
- 界面每 5 秒轮询待核验订单。付款响应或后台状态说明变化时弹窗更新；相同轮询结果不会反复弹窗。
- 具体失败原因只从已知代码映射为安全文案：地址/ZIP 不匹配、安全码不匹配、有效期错误、已过期、不支持的卡种、会话过期、银行拒付等。不暴露原始错误文本、密钥或网关代码。
- 银行没有给出更具体的原因时，明确提示“银行未批准，未提供更具体原因”，不会推断为余额不足。
- 卡片字段为空或无效时，在 tokenization 前显示“Payment not submitted”弹窗及订单编号，不产生交易或伪造 webhook。
- 结果不明、重复交易提示或网络超时时，保持待核验状态，不自动重新扣款。
- 只有核验 invoice 和金额一致后，才确认订单和清理对应购物车。Captured pending settlement 与 settled 分开保存，均不等于商户银行账户已到账。
- 退款有独立交易账本，重复回调去重，部分退款累计，待结算退款与已完成退款区分；撤销待处理退款后恢复原付款状态。

## Webhook

URL：https://anhzorvena.com/api/payments/webhook

Webhook ID：b1ec34fc-ad02-4b48-926f-f664b8a1f91f，状态 active。

订阅 authcapture.created、void.created、refund.created、fraud.held、fraud.approved、fraud.declined 六类 net.authorize.payment 事件。

验签使用原始请求字节、HMAC-SHA512、X-ANET-Signature 与恒定时间比较。**真实网关 ping 验证表明，该商户 webhook 使用 Signature Key 原始文本作为 HMAC key；先将字符串 hex 解码为二进制会失败。** 正式实现使用已通过实际测试的文本编码方式；摘要按 hex 比较，兼容摘要大小写。

有效事件先持久化最小字段并返回 200，再异步查询交易详情。无效签名返回 401。后台每分钟核验重试与结算状态；丢失即时响应时按 invoice 查询未结算记录和近 30 天已结算批次。更早或无法定位的未知交易保持待核验，需人工对账，绝不自动重扣。

## 服务器配置

- 当前发布：/var/www/anhzorvena.com/releases/20261008-payments4
- 服务：anhzorvena.service，127.0.0.1:3232。
- 环境文件：/etc/anhzorvena/payment.env，root:root，0600；由 systemd 读取。
- 订单与事件目录：/var/lib/anhzorvena，anhzorvena:anhzorvena，0700。
- SQLite：/var/lib/anhzorvena/orders.sqlite，0600；WAL 保证事务。
- 最小事件日志：/var/lib/anhzorvena/payment-events.ndjson，0600，不含 PAN/CVV/原始付款报文。
- 核验任务：anhzorvena-payments-reconcile.timer，每分钟；内部接口 /api/payments/reconcile 有独立认证凭证，公网 Nginx 返回 404。
- 订单备份：anhzorvena-payment-backup.timer，每日；使用 Node 原生 SQLite 在线备份，目标 /root/anhzorvena-backups/payment-data。任务实跑 Result=success。
- 上线前配置备份：/root/anhzorvena-backups/20261008-payments。
- 上线前发布仍保留：/var/www/anhzorvena.com/releases/20260921-2。
- 若回滚应用，保留订单数据库与 webhook。必须先关闭新付款并核对未完成交易；不要把订单数据库一起回滚，否则可能丢失已经付款的订单。
- 其他网站 johnvarelix.com、zorvantrading.com 的 Nginx 配置 SHA-256 保持原值，服务仍正常。
- 按用户最新要求，没有轮换现有签名密钥；没有改动 SSH、防火墙或云安全组规则。
- Cloudflare 邮箱自动改写关闭，避免更改 React 服务端 HTML；Rocket Loader 保持关闭。结账页有 nonce CSP；普通购物车入口使用完整导航确保 CSP 生效。

环境变量名称（不附密钥值）：
AUTHORIZENET_API_LOGIN_ID、AUTHORIZENET_TRANSACTION_KEY、AUTHORIZENET_WEBHOOK_SIGNATURE_KEY、AUTHORIZENET_PUBLIC_CLIENT_KEY、NEXT_PUBLIC_SITE_URL、PAYMENT_EVENT_LOG_PATH、PAYMENT_RECONCILE_SECRET、PAYMENTS_ENABLED、ORDER_NOTIFICATION_EMAIL、BREVO_API_KEY。

订单后台通知配置为 grannynita1934@gmail.com，使用原有已认证 support 发件域名通过 Brevo 发送；通知失败不触发重复扣款，待发送状态保留供重试。此次未发送真实付款通知，因为未进行真实付款。

## 复核结果

| 项目 | 结果 |
|---|---|
| authenticateTestRequest | Ok，无扣款 |
| 商户 Live Mode | isTestMode=false |
| 公共客户端密钥 | 与生产商户返回值一致 |
| 币种与卡种 | USD；Visa/Mastercard/Amex/Discover |
| 配置的处理商 | TSYS Acquiring Solutions |
| 正式网关 webhook ping | 200，随后 webhook 启用 |
| 有效 / 无效签名 | 200 / 401 |
| /checkout、/api/health | 200 |
| /api/stripe/webhook | 404；路由及依赖没有 Stripe |
| 游客建单 | 成功；$17.99 + $4.99，税 $0，总额 $22.98 |
| 篡改价格、重复请求 | 服务端价格不变；相同幂等键返回同一订单 |
| 无会话查询 / 跨来源提交 | 401 / 403 |
| 错误州缩写 | 400，准确提示 two-letter state abbreviation |
| 生产构建 / TypeScript / ESLint | 通过 |
| 支付自动化测试 | 17 项通过，含退款、竞态、验签、webhook 到订单失败原因的模拟集成测试 |
| 浏览器实测 | 游客购物车到付款字段；过期会话重新开始；空卡号付款按钮显示关联订单的错误弹窗 |
| 控制台 | 最终刷新后的观测窗口未出现新的应用错误；早期 hydration 错误已修复 |
| 测试数据 | 无收费交易；3 个未支付测试订单和网关 ping 模拟事件已清理 |

复现命令：npm run test:payments、npm run typecheck、npm run lint。服务器生产构建使用 npm run build。

浏览器截图：payment-qa/payment-validation.jpg，展示未填卡号时的真实校验弹窗，不是银行拒付或成功扣款证明。手机视口工具未可靠应用尺寸，本次没有将它标记为手机浏览器完整验收通过。

## 付款状态必须分别看待

1. Accept.js 一次性付款 token：需要合法卡片资料才能生成；此次未提交卡片，未验证真实 token。
2. 本站付款表单与 SDK：已加载，付款按钮可用，无 iframe。
3. 交易被授权：未进行真实交易，未验证。
4. capturedPendingSettlement：状态处理代码与模拟测试已验证，未验证真实交易。
5. settled：后台核验机制与状态映射已实现，未验证真实结算。
6. 资金到账：由 ZEN/处理商与商户银行确认，网站无法据 captured/settled 状态直接证明。

Authorize.net 商户后台当前未登录，以下仍需商户核对：Transaction Processing Mode、CNP/e-commerce 权限、Payment Form 的额外必填字段和 AFDS 风控规则。API 的 Live Mode、处理商已配置与卡种支持，不能替代这些后台确认。首次真实付款应由持卡人本人提交；之后按订单号核对授权、捕获、结算和到账。

参考：
- https://developer.authorize.net/api/reference/features/acceptjs.html
- https://developer.authorize.net/api/reference/features/webhooks.html
- https://developer.authorize.net/api/reference/features/errorandresponsecodes.html

Accept.js 自有表单涉及 SAQ A-EP 范围；本次实现与测试不构成 PCI 认证结论。

