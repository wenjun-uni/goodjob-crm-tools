// backend/services/aiEnrichmentService.js
import OpenAI from 'openai';

// 复杂背调与破冰切入点分析走旗舰模型
const smartLLM = new OpenAI({
  apiKey: process.env.SMART_LLM_API_KEY,
  baseURL: process.env.SMART_LLM_BASE_URL || 'https://api.openai.com/v1',
});

/**
 * 基于客户官网域名与抓取文本，生成结构化外贸背调报告并落库
 */
export async function enrichCustomerByDomain({ db, customerId, domain, websiteText }) {
  const prompt = `
基于以下海外客户官网文本（域名：${domain}），输出结构化外贸背调 JSON：
{
  "company_overview": "一句话概括公司定位与规模",
  "main_products": ["主营产品1", "主营产品2"],
  "decision_makers": ["建议在LinkedIn寻找的职位，如 Head of Procurement"],
  "lead_score": 75,
  "lead_grade": "S | A | B | C",
  "outreach_angle": "结合其产品线，给出极具针对性的首封开发信切入点（英文+中文说明）"
}
官网内容节选："""${(websiteText || '').slice(0, 6000)}"""
`;

  const res = await smartLLM.chat.completions.create({
    model: process.env.SMART_LLM_MODEL || 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });

  const data = JSON.parse(res.choices[0].message.content);

  await db.query(
    `INSERT INTO customer_enrichments (customer_id, domain, company_overview, main_products, decision_makers, lead_score, lead_grade, outreach_angle)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       domain = VALUES(domain),
       company_overview = VALUES(company_overview),
       main_products = VALUES(main_products),
       decision_makers = VALUES(decision_makers),
       lead_score = VALUES(lead_score),
       lead_grade = VALUES(lead_grade),
       outreach_angle = VALUES(outreach_angle)`,
    [
      customerId,
      domain,
      data.company_overview || '',
      JSON.stringify(data.main_products || []),
      JSON.stringify(data.decision_makers || []),
      Number(data.lead_score) || 50,
      ['S', 'A', 'B', 'C'].includes(data.lead_grade) ? data.lead_grade : 'B',
      data.outreach_angle || '',
    ]
  );

  return data;
}
