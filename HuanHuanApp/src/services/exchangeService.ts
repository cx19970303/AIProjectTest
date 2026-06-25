import { supabase } from './supabase';
import type { ExchangeIntent, Item, User } from '../types';

/**
 * 交换意向服务
 */

// 发起交换意向
export const createExchangeIntent = async (params: {
  itemId: string;
  offeredItemIds: string[];
  message?: string;
  toUserId: string;
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const { itemId, offeredItemIds, message, toUserId } = params;

    // 获取当前用户
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 检查每日发起上限（10条）
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const { count } = await supabase
      .from('exchange_intents')
      .select('*', { count: 'exact', head: true })
      .eq('from_user_id', user.id)
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString());

    if (count && count >= 10) {
      return { success: false, error: '今日发起交换意向次数已达上限（10次）' };
    }

    // 检查该物品是否已有进行中的意向
    const { data: existingIntent } = await supabase
      .from('exchange_intents')
      .select('id')
      .eq('item_id', itemId)
      .eq('status', 'pending')
      .maybeSingle();

    if (existingIntent) {
      return { success: false, error: '该物品已有进行中的交换意向' };
    }

    // 创建交换意向
    const { error } = await supabase
      .from('exchange_intents')
      .insert({
        item_id: itemId,
        from_user_id: user.id,
        to_user_id: toUserId,
        offered_item_ids: offeredItemIds,
        message: message || '',
        status: 'pending',
      });

    if (error) {
      console.error('创建交换意向失败:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('发起交换意向异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 接受交换意向
export const acceptExchangeIntent = async (intentId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 获取意向信息
    const { data: intent, error: fetchError } = await supabase
      .from('exchange_intents')
      .select('*')
      .eq('id', intentId)
      .single();

    if (fetchError || !intent) {
      return { success: false, error: '交换意向不存在' };
    }

    if (intent.to_user_id !== user.id) {
      return { success: false, error: '无权操作此交换意向' };
    }

    if (intent.status !== 'pending') {
      return { success: false, error: '该意向已处理' };
    }

    // 更新意向状态为已接受
    const { error: updateError } = await supabase
      .from('exchange_intents')
      .update({ status: 'accepted', updated_at: new Date().toISOString() })
      .eq('id', intentId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 创建交换单
    const orderNumber = generateOrderNumber();
    const { error: orderError } = await supabase
      .from('exchange_orders')
      .insert({
        order_number: orderNumber,
        intent_id: intentId,
        item_a_id: intent.offered_item_ids[0], // 第一个物品作为主要交换物
        item_b_id: intent.item_id,
        user_a_id: intent.from_user_id,
        user_b_id: intent.to_user_id,
        method: 'face_to_face', // 默认面交，后续可修改
        status: 'pending',
      });

    if (orderError) {
      console.error('创建交换单失败:', orderError);
      // 回滚意向状态
      await supabase
        .from('exchange_intents')
        .update({ status: 'pending' })
        .eq('id', intentId);
      return { success: false, error: '创建交换单失败' };
    }

    return { success: true };
  } catch (err) {
    console.error('接受交换意向异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 拒绝交换意向
export const rejectExchangeIntent = async (intentId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const { data: intent } = await supabase
      .from('exchange_intents')
      .select('*')
      .eq('id', intentId)
      .single();

    if (!intent || intent.to_user_id !== user.id) {
      return { success: false, error: '无权操作此交换意向' };
    }

    if (intent.status !== 'pending') {
      return { success: false, error: '该意向已处理' };
    }

    // 更新状态为已拒绝
    const { error } = await supabase
      .from('exchange_intents')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', intentId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('拒绝交换意向异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 获取我发起的交换意向
export const getMySentIntents = async (limit = 20): Promise<{ data?: ExchangeIntent[]; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: '请先登录' };
    }

    const { data, error } = await supabase
      .from('exchange_intents')
      .select(`
        *,
        item:items(name, images),
        to_user:profiles!to_user_id(nickname, avatar)
      `)
      .eq('from_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { error: error.message };
    }

    return { data: data as unknown as ExchangeIntent[] };
  } catch (err) {
    console.error('获取发送意向列表异常:', err);
    return { error: '网络错误' };
  }
};

// 获取我收到的交换意向
export const getMyReceivedIntents = async (limit = 20): Promise<{ data?: ExchangeIntent[]; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: '请先登录' };
    }

    const { data, error } = await supabase
      .from('exchange_intents')
      .select(`
        *,
        item:items(name, images),
        from_user:profiles!from_user_id(nickname, avatar)
      `)
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { error: error.message };
    }

    return { data: data as unknown as ExchangeIntent[] };
  } catch (err) {
    console.error('获取接收意向列表异常:', err);
    return { error: '网络错误' };
  }
};

// 获取用户的物品列表（用于选择交换物品）
export const getUserItems = async (userId: string): Promise<{ data?: Item[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) {
      return { error: error.message };
    }

    return { data: data as Item[] };
  } catch (err) {
    console.error('获取用户物品列表异常:', err);
    return { error: '网络错误' };
  }
};

// 生成交换单号
const generateOrderNumber = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `EX${dateStr}${random}`;
};
