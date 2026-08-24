# LINTA — Laundry & Garment Care 独立站交接文档

> **站点目录**: `E:\web\web32`
> **品牌**: LINTA
> **品类**: Laundry & Garment Care（洗衣与衣物护理工具）
> **技术栈**: Next.js 15.5.21 + React 19 + Tailwind CSS 4.1.3 + Zustand 5 + Framer Motion 11 + TypeScript
> **构建状态**: ✅ Compiled successfully, 95 static pages generated
> **完成日期**: 2026-08-05
> **Dev端口**: 3344

---

## 一、项目概览

| 项 | 值 |
|---|---|
| 品牌名 | LINTA |
| 域名 | https://linta.com（占位，部署后替换） |
| 公司实体 | LINTA LLC（占位） |
| 注册州 | Delaware（占位） |
| 地址 | 3245 Ironwood Drive, Suite 200, Wilmington, DE 19801, USA（占位） |
| 邮箱 | support@linta.com（占位） |
| 电话 | +1 (800) 555-0142（占位） |
| 退货窗口 | 7天（config/site.ts → returnsWindowDays: 7） |
| 保修 | 1年（电子产品）/ 90天（非电子产品） |
| 免运费门槛 | $35 |
| 标准运费 | $4.99（3-5工作日） |
| 加急运费 | $14.99（1-2工作日） |

> **注意**: 所有公司资料为占位信息，部署后替换为真实数据。

---

## 二、当前产品数据状态

### 5个分类，69个产品，全部真实Shopify数据

| # | Slug | 名称 | 产品数 | 数据来源 |
|---|---|---|---|---|
| 1 | sweater-defuzzers | Sweater Defuzzers | 17 | gleener.com |
| 2 | folding-boards | Folding Boards & Organizers | 4 | flipfold.com |
| 3 | shoe-care | Shoe Care & Cleaning Tools | 18 | jasonmarkk.com + sneakerlab.com + crepprotect.com |
| 4 | lint-removers | Pet Hair & Lint Removers | 15 | furzapper.com + vasson.com |
| 5 | travel-kits | Travel Laundry Kits | 15 | kindlaundry.com + dropps.com + earthbreeze.com |
| **总计** | | | **69** | |

### 图片状态
- 130张图片，全部来自 `cdn.shopify.com`
- 0重复，每个产品2张唯一图片
- 每个产品的标题/价格/图片/描述来自同一Shopify店的同一产品（100%匹配）
- next.config.ts 已配置 `cdn.shopify.com` remotePattern

### 已删除的分类（之前存在，因无真实Shopify产品数据而删除）
- ~~sorting-bags~~ — nelliesclean/mollyssuds卖洗衣粉不卖洗衣袋
- ~~wash-bags~~ — kindlaundry/thelaundress只有2个匹配产品，不够维持分类
- ~~drying-racks~~ — 找不到卖晾晒架的Shopify独立站

### 产品数据结构

```typescript
{
  id: "p-1",
  title: "Swift Fabric Shaver",       // 真实Shopify产品标题
  slug: "swift-fabric-shaver",
  price: 13.99,                        // 真实Shopify价格
  images: ["https://cdn.shopify.com/..."],  // 真实Shopify CDN图片
  categorySlug: "sweater-defuzzers",
  description: "...",                  // 真实Shopify产品描述
  variants: [                          // 3个自动生成的变体
    { id, title: "Standard", price, available, sku }
  ],
  source: "gleener.com",              // 源店铺
  rating: 0,                           // 不编造评价
  reviewCount: 0,
  reviews: [],
}
```

---

## 三、设计系统

### 配色

| CSS变量 | 色值 | 用途 |
|---|---|---|
| `--bg` | `#F4F1EC` | 雾沫白 — 主背景 |
| `--bg-dark` | `#0D3B3B` | 暗青 — 深色背景/Footer/Header公告栏 |
| `--surface` | `#FFFFFF` | 卡片表面 |
| `--surface-elevated` | `#FAF8F4` | 提升表面 |
| `--text` | `#1A2B2B` | 深暗青文字 |
| `--text-on-dark` | `#F4F1EC` | 深色背景上的文字 |
| `--text-secondary` | `#5A6B6B` | 次要文字 |
| `--accent` | `#FFB627` | 琥珀 — CTA/高亮/按钮 |
| `--accent-hover` | `#E5A520` | 琥珀hover |
| `--border` | `#E0DDD5` | 边框 |
| `--danger` | `#DC2626` | 危险/删除 |
| `--success` | `#16A34A` | 成功 |

### 字体

- **标题**: Familjen Grotesk (next/font/google, variable: --font-display)
- **正文**: Manrope (next/font/google, variable: --font-body)

---

## 四、路由清单

### 页面路由

| 路由 | 文件 | 类型 | 说明 |
|---|---|---|---|
| `/` | `app/page.tsx` | Client | 首页8区段 |
| `/shop` | `app/shop/page.tsx` | Client (Suspense) | 全部商品 + 分类筛选 + 排序 |
| `/product/[slug]` | `app/product/[slug]/page.tsx` | Server (SSG) | 产品详情，69个静态生成 |
| `/cart` | `app/cart/page.tsx` | Client | 购物车页 |
| `/checkout` | `app/checkout/page.tsx` | Client | 结账（无demo提示文字） |
| `/auth/login` | `app/auth/login/page.tsx` | Client | 登录（无demo提示文字） |
| `/auth/register` | `app/auth/register/page.tsx` | Client | 注册（含密码匹配验证，无demo提示文字） |
| `/about` | `app/about/page.tsx` | Server | 品牌故事 |
| `/contact` | `app/contact/page.tsx` | Client | 联系我们 |
| `/faq` | `app/faq/page.tsx` | Client | 常见问题 |
| `/sitemap.xml` | `app/sitemap.ts` | Server | 自动生成sitemap |

### 政策路由（9条）

| 路由 | 关键内容 |
|---|---|
| `/policies/shipping` | 处理1-2天 / 标准3-5天 / 免运$35+ |
| `/policies/returns` | **7天退货窗口** |
| `/policies/refund` | 全额退款 / 部分退款 / 处理时间 |
| `/policies/privacy` | CCPA / CPRA / GDPR |
| `/policies/terms` | 仲裁JAMS / 集体诉讼放弃 / 特拉华州法律 |
| `/policies/warranty` | 1年电子 / 90天非电子 |
| `/policies/cookie` | necessary-only |
| `/policies/prop65` | 加州Prop 65化学品警告 |
| `/policies/accessibility` | WCAG 2.1 AA |

### API路由（6条，后端接口预留）

| 路由 | 方法 | 说明 |
|---|---|---|
| `/api/products` | GET | 支持 id/category/sort/limit 参数 |
| `/api/categories` | GET | 返回分类列表 |
| `/api/cart` | GET/POST/DELETE | 购物车接口 |
| `/api/auth/login` | POST | 登录接口 |
| `/api/auth/register` | POST | 注册接口 |
| `/api/checkout` | POST | 结账接口 |

---

## 五、组件清单

| 组件 | 路径 | 要点 |
|---|---|---|
| Header | `components/layout/Header.tsx` | 浮动胶囊导航 + sticky + 移动端菜单 |
| Footer | `components/layout/Footer.tsx` | 5分类链接 + 支付SVG + Do Not Sell + Prop65 |
| CookieBanner | `components/layout/CookieBanner.tsx` | necessary-only + 单"Got it"按钮 |
| CartDrawer | `components/cart/CartDrawer.tsx` | 居中弹窗 + 弹簧动画 |
| ProductCard | `components/product/ProductCard.tsx` | hover换图 + quick-add + h-full |
| RevealOnScroll | `components/animations/RevealOnScroll.tsx` | framer-motion whileInView |
| Toast | `components/ui/Toast.tsx` | ToastProvider + useToast |
| PaymentIcons | `components/payment/PaymentIcons.tsx` | Visa/Mastercard/AMEX/Discover/PayPal/ApplePay SVG |

---

## 六、合规状态

| 检查项 | 状态 |
|---|---|
| 退货窗口统一7天（0处30-day） | ✅ |
| 不编造评价/评分/创始故事 | ✅ |
| 0处demo/development/preview文字 | ✅ |
| 0处sorting-bags/wash-bags/drying-racks引用 | ✅ |
| 9个政策页全有交叉引用 | ✅ |
| Footer: Do Not Sell + Prop65 + Cookie + Accessibility | ✅ |
| Prop65化学品清单完整 | ✅ |
| WCAG 2.1 AA声明 | ✅ |
| sitemap.ts + robots.txt | ✅ |
| productCategories图标正确（非全"Package"） | ✅ |
| Header navLinks匹配5个分类 | ✅ |
| Footer 5个分类链接齐全 | ✅ |
| 首页文案"Five"分类（匹配实际） | ✅ |
| 产品描述无"30-day"矛盾文字 | ✅ |
| 构建成功：95静态页面，0错误 | ✅ |

---

## 七、后续待完成事项

### 部署后替换（用户提供）

- [ ] 真实公司名称和地址（替换 config/site.ts）
- [ ] 真实邮箱和电话
- [ ] 真实域名
- [ ] 社交媒体链接
- [ ] 支付网关API密钥（Stripe/PayPal/Apple Pay）
- [ ] 邮件服务配置（SMTP/SendGrid）
- [ ] Google Analytics ID
- [ ] Facebook Pixel ID
- [ ] SSL证书
- [ ] DNS配置

### 功能开发

- [ ] 用户认证系统（JWT/Session）
- [ ] 订单管理系统
- [ ] 库存管理
- [ ] 邮件发送服务
- [ ] 评论系统
- [ ] 替换 `/api/checkout` 为真实支付处理

### 可选优化

- [ ] folding-boards只有4个产品，可考虑补充更多Shopify店
- [ ] 产品描述中的材质/规格字段可进一步细化
- [ ] 首页Care Guides区段可链接到真实博客文章
- [ ] 产品详情页可添加相关产品推荐

---

## 八、本地运行

```bash
# 安装依赖
npm install --prefer-offline

# 开发模式（端口3344）
npx next dev -p 3344

# 构建
npx next build

# 启动生产
npx next start -p 3344

# Lint
npm run lint
```

---

## 九、关键文件

| 文件 | 说明 |
|---|---|
| `config/site.ts` | 品牌配置 + 5个分类 + navLinks |
| `lib/data/products.ts` | 69个真实Shopify产品 + productCategories |
| `lib/store.ts` | Zustand购物车store |
| `app/page.tsx` | 首页（8区段） |
| `app/checkout/page.tsx` | 结账页（无demo文字） |
| `app/sitemap.ts` | 自动sitemap |
| `public/robots.txt` | robots.txt |
| `next.config.ts` | images.remotePatterns: cdn.shopify.com |
| `scripts/audit.mjs` | 质量审计脚本 |

---

## 十、Shopify产品数据来源

| 店铺 | 分类 | 产品数 | 抓取方式 |
|---|---|---|---|
| gleener.com | sweater-defuzzers | 17 | /products.json |
| flipfold.com | folding-boards | 4 | /products.json |
| jasonmarkk.com | shoe-care | ~24 | /products.json |
| sneakerlab.com | shoe-care | ~18 | /products.json |
| crepprotect.com | shoe-care | ~28 | /products.json |
| furzapper.com | lint-removers | 6 | 内联JSON |
| vasson.com | lint-removers | 15 | /products.json |
| kindlaundry.com | travel-kits | ~18 | /products.json |
| dropps.com | travel-kits | ~56 | /products.json |
| earthbreeze.com | travel-kits | ~26 | /products.json |

> 产品数据由 `scripts/rebuild-70-final.mjs` 生成，如需重新抓取可运行此脚本。

---

**文档版本**: 2.0
**生成日期**: 2026-08-05
**站点**: LINTA (web32)
