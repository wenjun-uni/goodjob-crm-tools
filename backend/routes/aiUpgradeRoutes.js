// backend/routes/aiUpgradeRoutes.js
import express from 'express';
import { processInboundMessage } from '../services/aiAutoCrmService.js';
import { enrichCustomerByDomain } from '../services/aiEnrichmentService.js';
import { createQuotation } from '../services/quotationService.js';

/**
 * 挂载方式示例：
 * import createAiUpgradeRouter from './routes/aiUpgradeRoutes.js';
 * app.use('/api/v1/ai-crm', createAiUpgradeRouter(db));
 */
export default function createAiUpgradeRouter(db) {
  const router = express.Router();

  // 1. 接收全渠道入站消息并触发 AI 自动录入
  router.post('/messages/inbound', async (req, res) => {
    try {
      const { customerId, channel, sender, content } = req.body;
      if (!customerId || !channel || !content) {
        return res.status(400).json({ error: 'customerId, channel, content are required' });
      }
      const data = await processInboundMessage({ db, customerId, channel, sender, content });
      res.json({ ok: true, data });
    } catch (err) {
      res.status(500).json({ error: 'Request failed' });
    }
  });

  // 2. 获取客户统一消息时间线
  router.get('/messages/:customerId', async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT * FROM unified_messages WHERE customer_id = ? ORDER BY created_at DESC LIMIT 100`,
        [req.params.customerId]
      );
      res.json({ ok: true, data: rows });
    } catch (err) {
      res.status(500).json({ error: 'Request failed' });
    }
  });

  // 3. 触发客户域名 AI 背调
  router.post('/customers/:customerId/enrich', async (req, res) => {
    try {
      const { domain, websiteText } = req.body;
      if (!domain || !websiteText) {
        return res.status(400).json({ error: 'domain and websiteText are required' });
      }
      const data = await enrichCustomerByDomain({
        db,
        customerId: req.params.customerId,
        domain,
        websiteText,
      });
      res.json({ ok: true, data });
    } catch (err) {
      res.status(500).json({ error: 'Request failed' });
    }
  });

  // 4. 创建外贸智能报价单
  router.post('/quotations', async (req, res) => {
    try {
      const quote = await createQuotation({ ...req.body, db });
      res.json({ ok: true, data: quote });
    } catch (err) {
      res.status(500).json({ error: 'Request failed' });
    }
  });

  return router;
}
