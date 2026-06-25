import { supabase } from './supabase';

/**
 * 评价服务
 */

// 提交评价
export const submitReview = async (params: {
  exchangeOrderId: string;
  toUserId: string;
  rating: number;
  tags: string[];
  comment?: string;
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const { exchangeOrderId, toUserId, rating, tags, comment } = params;

    // 验证评分范围
    if (rating < 1 || rating > 5) {
      return { success: false, error: '评分必须在1-5之间' };
    }

    // 检查是否已评价
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('exchange_order_id', exchangeOrderId)
      .eq('from_user_id', user.id)
      .eq('to_user_id', toUserId)
      .maybeSingle();

    if (existingReview) {
      return { success: false, error: '你已经评价过此次交换' };
    }

    // 创建评价
    const { error } = await supabase
      .from('reviews')
      .insert({
        exchange_order_id: exchangeOrderId,
        from_user_id: user.id,
        to_user_id: toUserId,
        rating,
        tags,
        comment: comment || '',
      });

    if (error) {
      console.error('提交评价失败:', error);
      return { success: false, error: error.message };
    }

    // 更新对方信用分
    await updateCreditScore(toUserId);

    return { success: true };
  } catch (err) {
    console.error('提交评价异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 获取用户对某交换单的评价状态
export const getReviewStatus = async (
  exchangeOrderId: string
): Promise<{ hasReviewed: boolean; canReview: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { hasReviewed: false, canReview: false, error: '请先登录' };
    }

    // 检查是否已评价
    const { data: review } = await supabase
      .from('reviews')
      .select('id')
      .eq('exchange_order_id', exchangeOrderId)
      .eq('from_user_id', user.id)
      .maybeSingle();

    // 检查交换单状态
    const { data: order } = await supabase
      .from('exchange_orders')
      .select('status')
      .eq('id', exchangeOrderId)
      .single();

    const hasReviewed = !!review;
    const canReview = order?.status === 'completed' && !hasReviewed;

    return { hasReviewed, canReview };
  } catch (err) {
    console.error('获取评价状态异常:', err);
    return { hasReviewed: false, canReview: false, error: '网络错误' };
  }
};

// 获取用户收到的评价列表
export const getUserReviews = async (
  userId: string,
  limit = 20
): Promise<{ data?: any[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        from_user:profiles!from_user_id(nickname, avatar),
        exchange_order:exchange_orders(order_number)
      `)
      .eq('to_user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { error: error.message };
    }

    return { data };
  } catch (err) {
    console.error('获取用户评价列表异常:', err);
    return { error: '网络错误' };
  }
};

// 计算用户平均评分
export const getUserAverageRating = async (
  userId: string
): Promise<{ averageRating?: number; totalReviews?: number; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('rating')
      .eq('to_user_id', userId);

    if (error) {
      return { error: error.message };
    }

    if (!data || data.length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    const totalReviews = data.length;
    const sum = data.reduce((acc, item) => acc + item.rating, 0);
    const averageRating = parseFloat((sum / totalReviews).toFixed(1));

    return { averageRating, totalReviews };
  } catch (err) {
    console.error('计算平均评分异常:', err);
    return { error: '网络错误' };
  }
};

// 更新用户信用分
export const updateCreditScore = async (userId: string): Promise<{ score?: number; error?: string }> => {
  try {
    // 调用数据库函数计算信用分
    const { data, error } = await supabase
      .rpc('calculate_credit_score', { user_uuid: userId });

    if (error) {
      console.error('计算信用分失败:', error);
      return { error: error.message };
    }

    // 更新用户资料中的信用分
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ credit_score: data })
      .eq('id', userId);

    if (updateError) {
      return { error: updateError.message };
    }

    return { score: data };
  } catch (err) {
    console.error('更新信用分异常:', err);
    return { error: '网络错误' };
  }
};

// 获取信用等级信息
export const getCreditLevelInfo = (score: number): {
  level: string;
  icon: string;
  color: string;
} => {
  if (score >= 90) {
    return { level: '极好', icon: '🥇', color: '#faad14' };
  } else if (score >= 75) {
    return { level: '良好', icon: '🥈', color: '#52c41a' };
  } else if (score >= 60) {
    return { level: '一般', icon: '🥉', color: '#1890ff' };
  } else if (score >= 45) {
    return { level: '较差', icon: '⚠️', color: '#fa8c16' };
  } else {
    return { level: '极差', icon: '❌', color: '#ff4d4f' };
  }
};

// 常用评价标签
export const REVIEW_TAGS = [
  '物品与描述一致',
  '发货及时',
  '包装完好',
  '态度友好',
  '准时赴约',
  '沟通顺畅',
  '物品质量好',
  '值得交换',
];
