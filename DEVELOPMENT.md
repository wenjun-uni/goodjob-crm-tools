# GoodJob · CRM 增量模块 · 开发指南

[使用说明](README.md) · [English](README.en.md)

## 运行路径

```mermaid
flowchart TD
    A["宿主认证与客户范围检查"] --> B["Express 路由"]
    B --> C["询盘分析"]
    B --> D["企业信息摘要"]
    B --> E["报价服务"]
    C --> F["开发数据库"]
    D --> F
    E --> F
    G["离线报价测试"] --> H["纯金额计算"]
    E --> H
```

`backend/routes/aiUpgradeRoutes.js` 由宿主传入数据库连接，认证和客户隔离必须在挂载之前落实。`backend/services/quotationService.js` 的 `calculateQuotation` 可独立测试。修改报价规则时应保留可脱离数据库执行的计算路径。

## 怎样验证改动

1. 使用 Node.js 22 执行 `npm test`，在 `tests/quote.mjs` 中复算两件单价 12.5 的商品。EXW 和 FOB 为 25，CIF 与 DDP 为 29。
2. 如需集成，先在独立的上游测试库审阅迁移，再安装依赖和接入受保护的路由。不要在真实业务库直接试跑。
3. 用虚构客户验证未授权访问在宿主侧被拒绝。外部模型调用须单独验证，不能把离线报价测试当作模型与数据库联调结果。

## 后续计划

- 增加空明细、负数量和小数舍入的报价测试。
- 为宿主提供不调用真实模型的模拟响应样例。
