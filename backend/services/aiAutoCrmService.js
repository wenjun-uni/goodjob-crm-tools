// backend/services/aiAutoCrmService.js
import OpenAI from 'openai';

// 可插拔模型路由：信息提取走低成本高速模型（DeepSeek / Gemini Flash 等 OpenAI 兼容接口）
const fastLLM = new OpenAI({
  apiKey: process.env.FAST_LLM_API_KEY,
  baseURL: process.env.FAST_LLM_BASE_URL || 'https://api.deepseek.com/v1',
});

/**
 * 处理客户入站消息：AI 自动摘要、实体抽取、情绪识别并写入统一时间线，同时推进商机阶段
 */
export async function processInboundMessage({ db, customerId, channel, sender = '', content }) {
  const prompt = `
你是一名资深外贸销售总监。请分析以下客户发来的 ${channel} 消息，严格输出 JSON：
{
  "summary": "20字以内中文摘要",
  "sentiment": "positive | neutral | hesitant | negative",
  "entities": {
    "target_price": "客户提到的目标价或预算，无则null",
    "moq": "客户提到的采购数量，无则null",
    "lead_time": "客户要求的交期，无则null",
    "certifications": ["提到的认证如CE/UL/FCC，无则空数组"],
    "objections": ["客户顾虑或压价点"]
  },
  "suggested_stage": "inquiry | contacted | quoted | sample | negotiation | null",
  "next_action": "建议业务员下一步做什么及截止小时数"
}
客户消息："""${content}"""
`;

  const res = await fastLLM.chat.completions.create({
    model: process.env.FAST_LLM_MODEL || 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.1,
  });

  const parsed = JSON.parse(res.choices[0].message.content);

  // 1. 写入统一时间线
  await db.query(
    `INSERT INTO unified_messages (customer_id, channel, direction, sender, content, ai_summary, extracted_entities, sentiment)
     VALUES (?, ?, 'inbound', ?, ?, ?, ?, ?)`,
    [
      customerId,
      channel,
      sender,
      content,
      parsed.summary || '',
      JSON.stringify(parsed.entities || {}),
      parsed.sentiment || 'neutral',
    ]
  );

  // 由宿主在人工审核后处理建议。
  return parsed;
}
