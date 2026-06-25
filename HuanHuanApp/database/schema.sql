-- =====================================================
-- 换换APP 数据库 Schema (Supabase / PostgreSQL)
-- =====================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. 用户表
-- =====================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone VARCHAR(20) UNIQUE,
  nickname VARCHAR(50) NOT NULL,
  avatar TEXT,
  gender VARCHAR(10) CHECK (gender IN ('male', 'female')),
  region VARCHAR(100),
  bio TEXT,
  credit_score INTEGER DEFAULT 60 CHECK (credit_score >= 0 AND credit_score <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户资料触发器：新用户注册时自动创建
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nickname, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'nickname', NEW.raw_user_meta_data->>'phone');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- =====================================================
-- 2. 物品分类表
-- =====================================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  parent_id UUID REFERENCES categories(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 插入默认分类数据
INSERT INTO categories (name, parent_id) VALUES
  ('数码产品', NULL),
  ('服饰鞋包', NULL),
  ('书籍文具', NULL),
  ('家居用品', NULL),
  ('运动户外', NULL),
  ('母婴用品', NULL),
  ('美妆护肤', NULL),
  ('其他', NULL);

-- 二级分类
INSERT INTO categories (name, parent_id)
SELECT '手机', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '电脑', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '平板', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '相机', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '耳机', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '智能手表', id FROM categories WHERE name = '数码产品';
INSERT INTO categories (name, parent_id)
SELECT '服装', id FROM categories WHERE name = '服饰鞋包';
INSERT INTO categories (name, parent_id)
SELECT '鞋子', id FROM categories WHERE name = '服饰鞋包';
INSERT INTO categories (name, parent_id)
SELECT '包包', id FROM categories WHERE name = '服饰鞋包';
INSERT INTO categories (name, parent_id)
SELECT '图书', id FROM categories WHERE name = '书籍文具';
INSERT INTO categories (name, parent_id)
SELECT '家具', id FROM categories WHERE name = '家居用品';
INSERT INTO categories (name, parent_id)
SELECT '运动装备', id FROM categories WHERE name = '运动户外';
INSERT INTO categories (name, parent_id)
SELECT '玩具', id FROM categories WHERE name = '母婴用品';
INSERT INTO categories (name, parent_id)
SELECT '护肤品', id FROM categories WHERE name = '美妆护肤';

-- =====================================================
-- 3. 物品表
-- =====================================================
CREATE TYPE item_status AS ENUM ('draft', 'pending_review', 'rejected', 'active', 'inactive', 'exchanging', 'exchanged');
CREATE TYPE condition_level AS ENUM ('brand_new', 'like_new', 'slight_used', 'obvious_used');

CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) NOT NULL,
  images TEXT[] NOT NULL, -- 图片URL数组
  value_reference INTEGER, -- 价值参考（元）
  condition condition_level,
  exchange_preferences UUID[], -- 可接受的物品分类ID数组
  target_region VARCHAR(100),
  status item_status DEFAULT 'pending_review',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 30),
  CONSTRAINT description_length CHECK (char_length(description) >= 10 AND char_length(description) <= 500)
);

-- 物品索引
CREATE INDEX items_user_id_idx ON items(user_id);
CREATE INDEX items_category_id_idx ON items(category_id);
CREATE INDEX items_status_idx ON items(status);
CREATE INDEX items_created_at_idx ON items(created_at DESC);

-- =====================================================
-- 4. 交换意向表
-- =====================================================
CREATE TYPE intent_status AS ENUM ('pending', 'accepted', 'rejected');

CREATE TABLE exchange_intents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID REFERENCES items(id) ON DELETE CASCADE NOT NULL, -- 目标物品
  from_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL, -- 发起方
  to_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL, -- 接收方
  offered_item_ids UUID[] NOT NULL, -- 发起方提供的物品ID列表
  message VARCHAR(200),
  status intent_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- 确保同一物品同一时间只有一个进行中的意向
  CONSTRAINT unique_pending_intent UNIQUE (item_id, status) DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX exchange_intents_item_id_idx ON exchange_intents(item_id);
CREATE INDEX exchange_intents_from_user_id_idx ON exchange_intents(from_user_id);
CREATE INDEX exchange_intents_to_user_id_idx ON exchange_intents(to_user_id);

-- =====================================================
-- 5. 交换单表
-- =====================================================
CREATE TYPE exchange_method AS ENUM ('face_to_face', 'shipping');
CREATE TYPE exchange_order_status AS ENUM ('pending', 'confirmed', 'waiting_shipment', 'exchanging', 'completed', 'cancelled');

CREATE TABLE exchange_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(32) UNIQUE NOT NULL, -- 交换单号
  intent_id UUID REFERENCES exchange_intents(id) ON DELETE SET NULL,
  item_a_id UUID REFERENCES items(id) ON DELETE SET NULL, -- 物品A（发起方）
  item_b_id UUID REFERENCES items(id) ON DELETE SET NULL, -- 物品B（接收方）
  user_a_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_b_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  method exchange_method NOT NULL,
  status exchange_order_status DEFAULT 'pending',
  meeting_location TEXT, -- 面交地点
  meeting_time TIMESTAMP WITH TIME ZONE, -- 面交时间
  shipped_by_a BOOLEAN DEFAULT FALSE,
  shipped_by_b BOOLEAN DEFAULT FALSE,
  confirmed_by_a BOOLEAN DEFAULT FALSE,
  confirmed_by_b BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancel_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX exchange_orders_user_a_id_idx ON exchange_orders(user_a_id);
CREATE INDEX exchange_orders_user_b_id_idx ON exchange_orders(user_b_id);
CREATE INDEX exchange_orders_status_idx ON exchange_orders(status);

-- =====================================================
-- 6. 评价表
-- =====================================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exchange_order_id UUID REFERENCES exchange_orders(id) ON DELETE CASCADE NOT NULL,
  from_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  to_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  tags TEXT[], -- 评价标签
  comment VARCHAR(200),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- 每个交换单每对用户只能评价一次
  CONSTRAINT unique_review UNIQUE (exchange_order_id, from_user_id, to_user_id)
);

CREATE INDEX reviews_exchange_order_id_idx ON reviews(exchange_order_id);
CREATE INDEX reviews_to_user_id_idx ON reviews(to_user_id);

-- =====================================================
-- 7. 聊天消息表
-- =====================================================
CREATE TYPE message_type AS ENUM ('text', 'image', 'location');

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exchange_order_id UUID REFERENCES exchange_orders(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  type message_type DEFAULT 'text',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX chat_messages_exchange_order_id_idx ON chat_messages(exchange_order_id);
CREATE INDEX chat_messages_created_at_idx ON chat_messages(created_at ASC);

-- =====================================================
-- 8. 投诉表
-- =====================================================
CREATE TYPE complaint_status AS ENUM ('pending', 'resolved', 'rejected');

CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complainant_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL, -- 投诉人
  respondent_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL, -- 被投诉人
  exchange_order_id UUID REFERENCES exchange_orders(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  evidence_images TEXT[], -- 证据图片
  status complaint_status DEFAULT 'pending',
  handled_by UUID, -- 管理员ID
  handled_at TIMESTAMP WITH TIME ZONE,
  result TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX complaints_complainant_id_idx ON complaints(complainant_id);
CREATE INDEX complaints_respondent_id_idx ON complaints(respondent_id);
CREATE INDEX complaints_status_idx ON complaints(status);

-- =====================================================
-- RLS (Row Level Security) 策略
-- =====================================================

-- 启用 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_intents ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- profiles: 用户可以查看和更新自己的资料
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- items: 所有人可以查看已上架的物品，用户可以管理自己的物品
CREATE POLICY "Anyone can view active items" ON items
  FOR SELECT USING (status = 'active' OR auth.uid() = user_id);

CREATE POLICY "Users can insert own items" ON items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items" ON items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own items" ON items
  FOR DELETE USING (auth.uid() = user_id);

-- exchange_intents: 相关用户可以查看和操作
CREATE POLICY "Related users can view intents" ON exchange_intents
  FOR SELECT USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

CREATE POLICY "Users can create intents" ON exchange_intents
  FOR INSERT WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Receiver can update intents" ON exchange_intents
  FOR UPDATE USING (auth.uid() = to_user_id);

-- exchange_orders: 参与用户可以查看
CREATE POLICY "Participants can view orders" ON exchange_orders
  FOR SELECT USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Users can create orders" ON exchange_orders
  FOR INSERT WITH CHECK (auth.uid() = user_a_id);

CREATE POLICY "Participants can update orders" ON exchange_orders
  FOR UPDATE USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- reviews: 相关用户可以查看和创建
CREATE POLICY "Anyone can view reviews" ON reviews
  FOR SELECT USING (true);

CREATE POLICY "Users can create reviews" ON reviews
  FOR INSERT WITH CHECK (auth.uid() = from_user_id);

-- chat_messages: 交换单参与者可以查看
CREATE POLICY "Participants can view messages" ON chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM exchange_orders
      WHERE exchange_orders.id = chat_messages.exchange_order_id
      AND (exchange_orders.user_a_id = auth.uid() OR exchange_orders.user_b_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages" ON chat_messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- complaints: 投诉人可以查看自己的投诉
CREATE POLICY "Users can view own complaints" ON complaints
  FOR SELECT USING (auth.uid() = complainant_id);

CREATE POLICY "Users can create complaints" ON complaints
  FOR INSERT WITH CHECK (auth.uid() = complainant_id);

-- =====================================================
-- 函数：自动更新 updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为所有需要 updated_at 的表添加触发器
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_items_updated_at BEFORE UPDATE ON items
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_exchange_intents_updated_at BEFORE UPDATE ON exchange_intents
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_exchange_orders_updated_at BEFORE UPDATE ON exchange_orders
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =====================================================
-- 函数：生成交换单号
-- =====================================================
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  order_num TEXT;
BEGIN
  order_num := 'EX' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(CAST(EXTRACT(EPOCH FROM NOW())::INTEGER % 100000 AS TEXT), 5, '0');
  RETURN order_num;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 函数：计算信用分
-- =====================================================
CREATE OR REPLACE FUNCTION calculate_credit_score(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  base_score INTEGER := 60;
  completed_count INTEGER;
  good_review_count INTEGER;
  bad_review_count INTEGER;
  complaint_count INTEGER;
  final_score INTEGER;
BEGIN
  -- 完成的交换数
  SELECT COUNT(*) INTO completed_count
  FROM exchange_orders
  WHERE (user_a_id = user_uuid OR user_b_id = user_uuid) AND status = 'completed';

  -- 好评数
  SELECT COUNT(*) INTO good_review_count
  FROM reviews
  WHERE to_user_id = user_uuid AND rating >= 4;

  -- 差评数
  SELECT COUNT(*) INTO bad_review_count
  FROM reviews
  WHERE to_user_id = user_uuid AND rating <= 2;

  -- 投诉成立数（简化：这里假设有记录就算）
  SELECT COUNT(*) INTO complaint_count
  FROM complaints
  WHERE respondent_id = user_uuid AND status = 'resolved';

  -- 计算最终分数
  final_score := base_score
    + LEAST(completed_count * 5, 40) -- 最多+40分
    + good_review_count
    - bad_review_count * 2
    - complaint_count * 5;

  -- 限制在0-100之间
  RETURN GREATEST(0, LEAST(100, final_score));
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 视图：带用户信息的物品列表
-- =====================================================
CREATE VIEW items_with_user AS
SELECT
  i.*,
  p.nickname AS user_nickname,
  p.avatar AS user_avatar,
  p.credit_score AS user_credit_score,
  c.name AS category_name
FROM items i
LEFT JOIN profiles p ON i.user_id = p.id
LEFT JOIN categories c ON i.category_id = c.id;
