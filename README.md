# GoodJob · CRM 增量模块

![GoodJob CRM Tools](showcase/cover.svg)

[English](README.en.md) · [架构、开发与路线图](DEVELOPMENT.md) · [自动测试](https://github.com/wenjun-uni/goodjob-crm-tools/actions/workflows/checks.yml) · [发布版本](https://github.com/wenjun-uni/goodjob-crm-tools/releases)

为已有 CRM 提供询盘分析、企业信息摘要和报价计算模块，可单独测试报价公式。

## 离线试算

在 Node.js 22 下进入本项目目录并运行 `npm test`。报价规则中，EXW、FOB 返回商品合计，CIF、DDP 额外加上运费与保险费。税费、关税等需由业务系统另计。单元测试只用本地虚构商品，不连接数据库或外部模型。

## 集成准备

本项目是面向 [GoodJob](https://github.com/huangguojia/GoodJob) 的独立增量，不包含上游主程序。需要 Node.js 22、npm 和 MySQL 8。先在空的开发数据库检查迁移脚本，避免直接对真实业务库执行。

1. 执行 `npm install`，在自己的测试库中审阅并执行 `migrations/001_phase1_ai_crm_upgrade.sql`，检查上游 `deals` 等表与字段是否兼容。
2. 在服务进程环境中分别配置 `FAST_LLM_API_KEY` 与 `SMART_LLM_API_KEY`，可选配置对应的 `_BASE_URL` 和 `_MODEL`。不要把凭据写到源码、前端或仓库。默认分别使用 DeepSeek 和 OpenAI。仅传输有权发送的测试材料。
3. 用服务端受保护的 Express 路由挂载 `backend/routes/aiUpgradeRoutes.js` 的默认导出，传入提供异步 `query` 的数据库连接。宿主必须先完成身份验证、客户范围校验和输入检查。

## 边界

模型请求可能收费，输出需人工复核。公开示例禁用了直接更新商机和通过公开链接读取报价的路由，不包含生产部署配置。外部模型与实际数据库的集成需在自己的测试环境验证。

## 相关项目

[Xunmao](https://github.com/wenjun-uni/xunmao) · [CatalogLink](https://github.com/wenjun-uni/cataloglink) · [作品目录](https://github.com/wenjun-uni/wenjun-uni)

## 许可范围

本项目的原创代码采用 [MIT 许可](LICENSE)。上游代码、第三方数据、素材和商标分别遵循原有条款。此授权不涵盖上游应用本身。
