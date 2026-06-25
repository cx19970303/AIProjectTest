// 用户类型
export interface User {
  id: string;
  phone: string;
  nickname: string;
  avatar?: string;
  gender?: 'male' | 'female';
  region?: string;
  bio?: string;
  credit_score: number;
  credit_level: CreditLevel;
  created_at: string;
  updated_at: string;
}

// 信用等级
export type CreditLevel = 'excellent' | 'good' | 'normal' | 'poor' | 'very_poor';

// 物品分类
export interface Category {
  id: string;
  name: string;
  parent_id?: string;
}

// 物品状态
export type ItemStatus = 'draft' | 'pending_review' | 'rejected' | 'active' | 'inactive' | 'exchanging' | 'exchanged';

// 新旧程度
export type ConditionLevel = 'brand_new' | 'like_new' | 'slight_used' | 'obvious_used';

// 交换方式
export type ExchangeMethod = 'face_to_face' | 'shipping';

// 交换单状态
export type ExchangeStatus = 'pending' | 'confirmed' | 'waiting_shipment' | 'exchanging' | 'completed' | 'cancelled';

// 物品类型
export interface Item {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category_id: string;
  images: string[];
  value_reference?: number;
  condition?: ConditionLevel;
  exchange_preferences: string[]; // 可接受的物品类型ID列表
  target_region?: string;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
  // 关联信息
  user?: Pick<User, 'id' | 'nickname' | 'avatar' | 'credit_score' | 'credit_level'>;
  category?: Category;
}

// 交换意向
export interface ExchangeIntent {
  id: string;
  item_id: string; // 想要交换的目标物品
  from_user_id: string; // 发起方
  to_user_id: string; // 接收方
  offered_item_ids: string[]; // 发起方提供的物品ID列表
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}

// 交换单
export interface ExchangeOrder {
  id: string;
  order_number: string;
  intent_id: string;
  item_a_id: string; // 物品A（发起方）
  item_b_id: string; // 物品B（接收方）
  user_a_id: string;
  user_b_id: string;
  method: ExchangeMethod;
  status: ExchangeStatus;
  meeting_location?: string; // 面交地点
  meeting_time?: string; // 面交时间
  shipped_by_a?: boolean; // A是否已发货
  shipped_by_b?: boolean; // B是否已发货
  confirmed_by_a?: boolean; // A是否确认收货
  confirmed_by_b?: boolean; // B是否确认收货
  completed_at?: string;
  cancelled_at?: string;
  cancel_reason?: string;
  created_at: string;
  updated_at: string;
}

// 评价
export interface Review {
  id: string;
  exchange_order_id: string;
  from_user_id: string;
  to_user_id: string;
  rating: number; // 1-5星
  tags: string[]; // 评价标签
  comment?: string;
  created_at: string;
}

// 聊天消息
export interface ChatMessage {
  id: string;
  exchange_order_id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'image' | 'location';
  created_at: string;
}

// 筛选条件
export interface FilterOptions {
  category_id?: string;
  region?: string;
  exchange_preferences?: string[];
  value_min?: number;
  value_max?: number;
  time_range?: '1d' | '7d' | '30d';
}
