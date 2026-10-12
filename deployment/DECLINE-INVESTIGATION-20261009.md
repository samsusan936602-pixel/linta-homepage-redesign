# ANH ZORVENA 付款失败排查 2026年10月9日

## 结论

最近两笔真实付款请求均已到达 Authorize.net 生产网关，并返回独立交易号。交易详情的明确错误为 responseReasonCode=30，transactionStatus=generalError：商户账户在信用卡处理商侧配置不正确。处理商为 TSYS Acquiring Solutions。

api.authorize.net 与 api2.authorize.net 的认证和商户查询均成功，且两个地址查询同一笔交易返回相同状态及原因码。本次没有发现 api/api2 混用造成拒付。处理商商户配置问题尚未解决，需要 ZEN/商户服务商按交易号检查；本次未重新收费、退款或修改商户风控。

## 真实交易证据

时间均为北京时间（UTC+8）。只记录必要诊断字段，不含卡号、安全码、完整原始付款数据或客户个人资料。

| 交易号 | 时间 | 金额 USD | 本站订单号 | 网关状态 | Response / Reason |
|---|---|---:|---|---|---|
| 121859883971 | 2026-10-08 20:34:42 | 78.00 | AZ8116379462766391E1 | generalError | 2 / 30 |
| 121861415227 | 2026-10-09 17:20:19 | 79.49 | AZ6E2FFC0F38D4522D33 | generalError | 2 / 30 |

网关原因说明的关键原文：

> The merchant account is not configured properly with the Credit Card Processor.

两笔的 AVSResponse 均为 P；cardCodeResponse 未返回；未返回 AFDS/FDS 拒绝信息或 networkTransId。不能据此推断余额不足、卡号错误或 CVV 不匹配。具体 MID、TID 或路由参数哪项配置有误，网站 API 没有给出更细信息。

同一张卡在别的商户成功，并不排除本站商户账户的处理商配置有误。此次证据指向本商户配置，不需要为了排查而反复刷同一张卡。

## API 地址与运行环境

- 浏览器加载 https://js.authorize.net/v1/Accept.js；本次读取的官方脚本指向 https://api2.authorize.net。
- 正在运行的服务器构建调用 https://api.authorize.net/xml/v1/request.api；未发现 api1 或 apitest 交易地址。
- CSP 允许 api.authorize.net 与 api2.authorize.net。
- 从实际服务器对 api 和 api2 分别调用 authenticateTestRequest：均 Ok，约 0.13 秒 / 0.10 秒；没有创建收费交易。
- 两个地址的 getMerchantDetailsRequest：均 Ok，isTestMode=false，USD，Visa/Mastercard/Amex/Discover，TSYS，Public Client Key 与配置一致。
- 对交易 121861415227 进行跨端点查询：两侧均返回 generalError、Response 2、Reason 30、79.49 USD。
- 运行进程内的 API Login ID、Transaction Key、Public Client Key、Signature Key 与环境文件匹配（仅比对，没有导出或打印密钥）。
- Nginx、本站服务、定时核验正常；/api/health 与 /checkout 为 200；旧 Stripe webhook 为 404。
- Webhook 为 active，六个约定事件类型仍已订阅。本次错误不依赖 authcapture.created 事件；无成功捕获事件不能解释为 webhook 故障。
- 有效签名测试返回 200；无效签名返回 401。定时核验服务 Result=success。

官方接口列表明确同时支持 api 和 api2：
https://support.authorize.net/knowledgebase/article/000001158/

官方错误码说明：
https://developer.authorize.net/api/reference/features/errorandresponsecodes.html

## 网站侧发现的问题及已完成修复

旧代码遇到 responseCode=2 时，将未识别原因兜底为 bank_declined，并跳过拒付交易的详情查询。因此真实原因30被显示成“银行拒付”。这是网站提示分类问题，与处理商商户配置问题分开处理。

已上线修复：

1. 为原因30增加 merchant_configuration 分类，客户显示“商户支付配置问题，请联系支持，不要重复重试”。不展示处理商名称或原始错误码。
2. 所有具有交易号的响应都查询交易详情，包括拒付和错误响应。
3. 详情查询失败时，保存内部核验事件，由定时任务重试，不重发扣款请求。
4. 即使一级状态已是 declined/failed，只要详情仍待核验，页面继续轮询。查到确切原因后更新同一订单弹窗。
5. 不知道具体原因的拒付采用中性描述，不再一律归咎于持卡人银行。
6. 日志新增数值 reasonCode，保留最小诊断信息。
7. 上述两笔既有订单已重新查询网关并校正为 failed / merchant_configuration；金额和交易号没有改变。

22 项测试、TypeScript、ESLint 和生产构建均通过。回归用例包含真实错误形态 Response 2 + generalError + Reason 30，以及首次详情查询失败、后台重试后客户提示更新。

当前发布：/var/www/anhzorvena.com/releases/20261009-decline1。
备份：/root/anhzorvena-backups/20261009-decline；订单数据库在变更前已在线备份。
Nginx 全部配置校验与本次变更前一致，其他站点服务正常。原有产品调价和订单数据已保留。

## 给 ZEN / 处理商的排查内容

以下文字可直接交给商户服务商；本次未代发：

Merchant: ANH ZORVENA LLC
Website: https://anhzorvena.com
Gateway: Authorize.net production
Configured processor: TSYS Acquiring Solutions

Both transactions return transactionStatus=generalError, responseCode=2, responseReasonCode=30: merchant account is not configured properly with the credit card processor.

- Transaction 121859883971, 2026-10-08 12:34:42 UTC, USD 78.00.
- Transaction 121861415227, 2026-10-09 09:20:19 UTC, USD 79.49.

Authentication, Live Mode, USD, supported card types and Public Client Key match have been verified. Both api.authorize.net and api2.authorize.net return the same transaction result.

Please verify the gateway-to-TSYS merchant provisioning, MID/TID and routing parameters, account activation, e-commerce/card-not-present permissions, enabled card brands/currency, and any processor-side account restriction. Please identify the exact configuration field causing Reason 30 and confirm when it is corrected. Do not treat this as an ordinary issuer decline without examining the processor setup error.

修正商户配置后，应由持卡人本人发起一次付款，再按交易号核对授权、捕获待结算、结算及到账。不能以 API 认证成功或付款表单加载成功替代实际收款验证。

## 补充完整复核

在用户要求继续排查我方配置后，新增完成以下检查：

- 从真实失败交易读取 marketType=eCommerce、product=Card Not Present、transactionType=authCaptureTransaction、recurringBilling=false；不是误走线下刷卡或循环扣款模式。
- 最新交易的 invoice 与本站订单一致；网关商品合计 7949 美分，本站商品合计 7949 美分，运费0、税费0、总额7949美分。美国账单/收货国家代码和两位州缩写格式正确。
- 以实际生产构建生成的请求结构（仅使用假凭证和假 opaque token）通过 Authorize.net 官方 AnetApiSchema.xsd 校验。未提交真实卡片或真实扣款。
- 使用最终生产候选构建，在仅绑定服务器本机的隔离进程内运行完整 HTTP 测试。付款与邮件网络调用全部拦截，使用独立数据库及假密钥。九组场景通过：批准并核验、重复提交、跨会话与来源拒绝、普通拒付、原因30、审核转批准的签名回调、详情查询重试、并发防重、结果丢失对账恢复及过期阻止（部分场景合组）。共7次模拟扣款接口调用，没有真实网关扣款请求。
- 独立审查发现并修复了额外边界问题：保存订单恢复失败时阻止新付款；旧轮询响应不能覆盖新结账；退款先到时补查原交易而非丢弃；失败事件退避重试、公平调度并保留无法自动解决的记录；确认付款时核对实际捕获/结算金额；后来核验成功时清除过期的未解决标记。
- 上述边界问题属于网站可靠性问题，目前没有证据说明它们造成了这两笔原因30。不能把“网站没有任何问题”作为未经限定的保证。
- 修复后生产构建、类型检查与 lint 通过，完整测试为28项。实际生产候选构建的隔离 HTTP 测试再次通过。
- 最新发布为 /var/www/anhzorvena.com/releases/20261009-audit1；备份目录 /root/anhzorvena-backups/20261009-full-audit。临时模拟服务、假订单数据库与拦截脚本已撤下。真实订单、商户密钥、API地址及风控配置未被替换。

当前证据能排除已检查的接口地址、环境、金额、常见请求格式及处理模式错误；不能仅通过代码和模拟测试证明处理商账户配置正确，也不能替代真实银行授权。具体是哪项商户号、终端号、路由或权限参数不符，需要商户服务商查原因30的底层处理日志。
