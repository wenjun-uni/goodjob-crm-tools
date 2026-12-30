// backend/services/quotationService.js
import crypto from 'crypto';

/**
 * 外贸报价单自动核算（支持 EXW / FOB / CIF / DDP）与追踪 Token 生成
 */
export function calculateQuotation({ items = [], incoterm = 'FOB', freightCost = 0, insuranceCost = 0 }) {
  const normalizedItems = items.map((item) => {
    const qty = Number(item.qty) || 0;
    const unitPrice = Number(item.unit_price) || 0;
    return {
      ...item,
      qty,
      unit_price: unitPrice,
      subtotal: Number((qty * unitPrice).toFixed(2)),
    };
  });

  const goodsTotal = normalizedItems.reduce((sum, item) => sum + item.subtotal, 0);
  let extra = 0;

  if (incoterm === 'CIF' || incoterm === 'DDP') {
    extra = Number(freightCost) + Number(insuranceCost);
  }

  return {
    items: normalizedItems,
    goodsTotal: Number(goodsTotal.toFixed(2)),
    totalAmount: Number((goodsTotal + extra).toFixed(2)),
    trackingToken: crypto.randomBytes(16).toString('hex'),
  };
}

/**
 * 创建并保存报价单
 */
export async function createQuotation({
  db,
  customerId,
  dealId = null,
  incoterm = 'FOB',
  currency = 'USD',
  exchangeRate = 1.0,
  freightCost = 0,
  insuranceCost = 0,
  items = [],
}) {
  const calc = calculateQuotation({ items, incoterm, freightCost, insuranceCost });
  const quoteNo = `QT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

  const [result] = await db.query(
    `INSERT INTO quotations
      (quote_no, customer_id, deal_id, incoterm, currency, exchange_rate, freight_cost, insurance_cost, total_amount, items, tracking_token, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`,
    [
      quoteNo,
      customerId,
      dealId,
      incoterm,
      currency,
      exchangeRate,
      freightCost,
      insuranceCost,
      calc.totalAmount,
      JSON.stringify(calc.items),
      calc.trackingToken,
    ]
  );

  return {
    id: result.insertId,
    quoteNo,
    ...calc,
  };
}

/**
 * 记录客户查看报价单行为
 */
export async function recordQuotationView({ db, trackingToken }) {
  await db.query(
    `UPDATE quotations
     SET view_count = view_count + 1,
         last_viewed_at = NOW(),
         status = IF(status = 'sent' OR status = 'draft', 'viewed', status)
     WHERE tracking_token = ?`,
    [trackingToken]
  );

  const [rows] = await db.query(`SELECT * FROM quotations WHERE tracking_token = ? LIMIT 1`, [trackingToken]);
  return rows[0] || null;
}
