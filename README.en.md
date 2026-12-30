# GoodJob · CRM extension modules

![GoodJob CRM Tools](showcase/cover.svg)

[简体中文](README.md) · [Architecture & roadmap · 中文](DEVELOPMENT.md) · [Checks](https://github.com/wenjun-uni/goodjob-crm-tools/actions/workflows/checks.yml) · [Releases](https://github.com/wenjun-uni/goodjob-crm-tools/releases)

Standalone additions for [GoodJob](https://github.com/huangguojia/GoodJob) covering inquiry analysis, company summaries and quotation calculations. The full CRM is a separate prerequisite for integration.

## Check the quote formula offline

Run `npm test` with Node.js 22 and npm in this directory. The tests need no database or model. Two items at 12.50 each give a subtotal of 25. The sample uses that amount for EXW and FOB. CIF and DDP add freight of 3 and insurance of 1, producing 29. Duties and taxes are outside this example.

## Prepare a test integration

1. Use Node.js 22 and MySQL 8. Run `npm install`. Inspect [the migration](migrations/001_phase1_ai_crm_upgrade.sql) against the upstream schema in an isolated development database before applying it. Check the `deals` table and related fields.
2. For model features, configure `FAST_LLM_API_KEY` and `SMART_LLM_API_KEY` in the server environment. Each prefix also supports `_BASE_URL` and `_MODEL`. The defaults use DeepSeek and OpenAI. Keep secrets out of the client and repository.
3. Mount the default export from `backend/routes/aiUpgradeRoutes.js` behind authentication, customer-level authorization and request validation. Supply a database connection with an asynchronous `query` method.

Provider requests can incur costs. Use authorized test material and review responses manually. Direct deal updates and public quote lookup are disabled in this example. No production configuration is included.

## Related projects

[Xunmao](https://github.com/wenjun-uni/xunmao) · [CatalogLink](https://github.com/wenjun-uni/cataloglink) · [All projects](https://github.com/wenjun-uni/wenjun-uni)

## License

[MIT](LICENSE) applies to the original code contributed here. Upstream code, third-party data, assets and trademarks retain their own terms. This does not grant rights over the upstream application.
