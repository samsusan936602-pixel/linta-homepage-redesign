# Codex 接续提示词 — LINTA 独立站

## 复制以下提示词到 Codex 新对话

---

你是 LINTA 独立站的后继开发工程师，接手 web32 项目的后续工作。

## 项目位置
E:\web\web32

## 项目状态
- 前端完整构建通过（110静态页面）
- 82个产品数据已就位
- 9个政策页已完善
- 27条路由全部 HTTP 200
- 支付/登录/注册/购物车/结账 API 路由已预留

## 当前架构
- Next.js 15.5.21 + React 19 + Tailwind CSS 4.1.3 + Zustand 5 + Framer Motion 11
- 品牌配色: 暗青 #0D3B3B + 琥珀 #FFB627 + 雾沫白 #F4F1EC
- 字体: Familjen Grotesk (标题) + Manrope (正文)
- Header: 浮动胶囊 sticky 导航
- CartDrawer: 居中弹窗
- 产品展示: Masonry 瀑布流 + 非对称网格
- 政策: 7天退货窗口（统一 config/site.ts）

## 必读文件
1. `E:\web\web32\HANDOFF.md` — 完整交接文档
2. `E:\web\web32\config\site.ts` — 品牌配置
3. `E:\web\web32\lib\data\products.ts` — 产品数据
4. `D:\site-factory\ERROR-LOG.md` — 68条错误教训（必读，避免重犯）
5. `D:\site-factory\BUILD-STANDARDS.md` — 建站标准
6. `D:\site-factory\FACTORY-HANDOFF.md` — 工厂级交接文档

## 待完成任务

### 任务1: 补充公司资料
用户会提供以下信息，请更新 config/site.ts：
- 真实公司名称和地址
- 真实邮箱和电话
- 真实域名
- 社交媒体链接
- EIN/Tax ID

更新后需同步：
- 所有政策页中的地址和联系方式
- Footer 中的联系信息
- About 页面中的公司信息
- metadata 中的 URL

### 任务2: 支付集成
当用户提供支付密钥后：
- Stripe: 替换 /api/checkout 中的 demo 逻辑
- PayPal: 集成 PayPal Checkout
- Apple Pay: 集成 Apple Pay Merchant
- 启用结账页面的真实支付输入字段
- 移除 demo 禁用提示

### 任务3: 真实产品图片
当前图片URL为占位格式 `https://m.media-amazon.com/images/I/LINTA{N}AL._AC_UL1500_.jpg`。
需要：
- 从亚马逊/速卖通抓取真实产品高清图片
- 或使用 Shopify CDN 图片
- 替换 lib/data/products.ts 中的 images 数组
- 每产品至少2张唯一图片，无水印，无重复
- 更新 next.config.ts 的 images.remotePatterns

### 任务4: 部署
- AWS Amplify 部署
- 域名DNS配置
- SSL证书
- 环境变量配置

## 10条最高频教训（必须遵守）
1. CSS变量名用 :root 规范名（--bg, --text, --accent 等）
2. Header 用 sticky 不用 fixed
3. 不编造评价 — reviewCount === reviews.length
4. 退货窗口在 config/site.ts 统一定义 returnsWindowDays: 7
5. 产品图全部来自真实CDN，不重复
6. 政策页对标成熟 DTC 站（仲裁/Prop65/CCPA/COPPA/CAN-SPAM）
7. Checkout 真实支付集成后移除 demo 声明
8. 变体默认选 findIndex(v=>v.available)，替换 "Default Title"
9. 不用 output:export，必须有 postcss.config.mjs
10. 验证 localhost 用 node http.get（不用 PowerShell，有代理问题）

## 部署流程
```
validate.mjs → deploy.mjs → Git push → AWS Amplify Console
```

## 启动 dev server
```powershell
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*next*3232*" } | Stop-Process -Force
Remove-Item -LiteralPath "E:\web\web32\.next" -Recurse -Force -ErrorAction SilentlyContinue
Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next","dev","-p","3232" -WindowStyle Hidden -WorkingDirectory "E:\web\web32"
Start-Sleep -Seconds 10
node -e "const http=require('http');const req=http.get({hostname:'127.0.0.1',port:3232,path:'/',timeout:30000},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>{console.log('HOME:',res.statusCode);process.exit(0);})});req.on('timeout',()=>{console.log('TIMEOUT');req.destroy();process.exit(1);});req.on('error',e=>{console.log('ERROR:',e.message);process.exit(1);})"
```

## 审计命令
```bash
node scripts/audit.mjs    # 质量审计（图片去重/描述/退货窗口/评价/Header/Cart/Cookie/Checkout/支付/ProductCard/政策页/Footer）
node scripts/check.mjs    # 路由检查（27条路由 HTTP状态）
```

---

## 填写公司资料模板

当用户提供公司资料后，按以下模板更新 config/site.ts：

```typescript
export const siteConfig = {
  name: "LINTA",
  tagline: "Care for What You Wear",
  description: "...",
  url: "https://[真实域名]",
  email: "[真实邮箱]",
  phone: "[真实电话]",
  address: {
    line1: "[真实地址1]",
    line2: "[真实地址2]",
    city: "[城市]",
    state: "[州]",
    zip: "[邮编]",
    country: "United States",
  },
  shipping: { freeThreshold: 35, standardRate: 4.99, expeditedRate: 14.99 },
  legal: {
    returnsWindowDays: 7,
    warrantyYears: 1,
    stateOfIncorporation: "[注册州]",
    entityName: "[真实公司名 LLC]",
    arbitrationBody: "JAMS",
  },
  social: {
    instagram: "[真实Instagram]",
    facebook: "[真实Facebook]",
    tiktok: "[真实TikTok]",
    pinterest: "[真实Pinterest]",
  },
};
```

更新后需全局搜索替换所有政策页中的旧地址信息。
