-- GoodJob CRM Phase 1 AI Upgrade Migration
-- Target: MySQL 8.0+

-- 1. 全渠道统一消息时间线（聚合 Email / WhatsApp / 企微）
CREATE TABLE IF NOT EXISTS unified_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  channel ENUM('email', 'whatsapp', 'wecom', 'manual') NOT NULL,
  direction ENUM('inbound', 'outbound') NOT NULL,
  sender VARCHAR(255),
  content TEXT NOT NULL,
  ai_summary VARCHAR(500) COMMENT 'AI 一句话摘要',
  extracted_entities JSON COMMENT '提取的 MOQ/目标价/交期/痛点',
  sentiment ENUM('positive', 'neutral', 'hesitant', 'negative') DEFAULT 'neutral',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customer_time (customer_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. AI 客户背调与评分表
CREATE TABLE IF NOT EXISTS customer_enrichments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT NOT NULL UNIQUE,
  domain VARCHAR(255),
  company_overview TEXT,
  main_products JSON,
  decision_makers JSON COMMENT '关键决策人职位与建议切入点',
  lead_score TINYINT DEFAULT 50 COMMENT '0-100 意向度评分',
  lead_grade ENUM('S', 'A', 'B', 'C') DEFAULT 'B',
  outreach_angle TEXT COMMENT 'AI 生成的首封开发信切入建议',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 外贸智能报价单（支持多币种、贸易术语与查看追踪）
CREATE TABLE IF NOT EXISTS quotations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  quote_no VARCHAR(64) NOT NULL UNIQUE,
  customer_id BIGINT NOT NULL,
  deal_id BIGINT,
  incoterm ENUM('EXW', 'FOB', 'CIF', 'DDP') DEFAULT 'FOB',
  currency VARCHAR(10) DEFAULT 'USD',
  exchange_rate DECIMAL(10, 4) DEFAULT 1.0000,
  freight_cost DECIMAL(12, 2) DEFAULT 0.00,
  insurance_cost DECIMAL(12, 2) DEFAULT 0.00,
  total_amount DECIMAL(14, 2) NOT NULL,
  items JSON NOT NULL COMMENT '[{sku, name, qty, unit_price, moq, subtotal}]',
  tracking_token VARCHAR(64) UNIQUE COMMENT '用于追踪客户打开报价单的次数',
  view_count INT DEFAULT 0,
  last_viewed_at TIMESTAMP NULL,
  status ENUM('draft', 'sent', 'viewed', 'accepted', 'expired') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_quote_customer (customer_id),
  INDEX idx_quote_token (tracking_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
