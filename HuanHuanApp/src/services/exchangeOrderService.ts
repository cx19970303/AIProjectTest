import { supabase } from './supabase';

/**
 * 交换单服务
 */

// 获取我的交换单列表
export const getMyExchangeOrders = async (
  type: 'sent' | 'received' = 'sent',
  limit = 20
): Promise<{ data?: any[]; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: '请先登录' };
    }

    const userIdColumn = type === 'sent' ? 'user_a_id' : 'user_b_id';

    const { data, error } = await supabase
      .from('exchange_orders')
      .select(`
        *,
        item_a:items!item_a_id(name, images),
        item_b:items!item_b_id(name, images),
        user_a:profiles!user_a_id(nickname, avatar),
        user_b:profiles!user_b_id(nickname, avatar)
      `)
      .eq(userIdColumn, user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { error: error.message };
    }

    return { data };
  } catch (err) {
    console.error('获取交换单列表异常:', err);
    return { error: '网络错误' };
  }
};

// 获取交换单详情
export const getExchangeOrderDetail = async (
  orderId: string
): Promise<{ data?: any; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('exchange_orders')
      .select(`
        *,
        item_a:items!item_a_id(name, images, description),
        item_b:items!item_b_id(name, images, description),
        user_a:profiles!user_a_id(nickname, avatar, credit_score),
        user_b:profiles!user_b_id(nickname, avatar, credit_score)
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      return { error: error.message };
    }

    return { data };
  } catch (err) {
    console.error('获取交换单详情异常:', err);
    return { error: '网络错误' };
  }
};

// 确认交换方式
export const confirmExchangeMethod = async (
  orderId: string,
  method: 'face_to_face' | 'shipping',
  meetingLocation?: string,
  meetingTime?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const { data: order } = await supabase
      .from('exchange_orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (!order || (order.user_a_id !== user.id && order.user_b_id !== user.id)) {
      return { success: false, error: '无权操作此交换单' };
    }

    const updates: any = {
      method,
      status: 'confirmed',
      updated_at: new Date().toISOString(),
    };

    if (method === 'face_to_face') {
      updates.meeting_location = meetingLocation;
      updates.meeting_time = meetingTime;
    }

    const { error } = await supabase
      .from('exchange_orders')
      .update(updates)
      .eq('id', orderId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('确认交换方式异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 确认发货（快递方式）
export const confirmShipment = async (
  orderId: string,
  isUserA: boolean
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const shipmentField = isUserA ? 'shipped_by_a' : 'shipped_by_b';

    const { error } = await supabase
      .from('exchange_orders')
      .update({
        [shipmentField]: true,
        status: 'exchanging',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('确认发货异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 确认收货
export const confirmReceipt = async (
  orderId: string,
  isUserA: boolean
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 获取交换单信息
    const { data: order } = await supabase
      .from('exchange_orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (!order) {
      return { success: false, error: '交换单不存在' };
    }

    const confirmField = isUserA ? 'confirmed_by_a' : 'confirmed_by_b';
    const otherConfirmField = isUserA ? 'confirmed_by_b' : 'confirmed_by_a';

    // 更新确认状态
    const { error } = await supabase
      .from('exchange_orders')
      .update({
        [confirmField]: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) {
      return { success: false, error: error.message };
    }

    // 检查对方是否也已确认
    const { data: updatedOrder } = await supabase
      .from('exchange_orders')
      .select('*')
      .eq('id', orderId)
      .single();

    // 如果双方都确认，标记为已完成
    if (updatedOrder && updatedOrder[otherConfirmField]) {
      await supabase
        .from('exchange_orders')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', orderId);

      // 更新物品状态为已交换
      await supabase
        .from('items')
        .update({ status: 'exchanged' })
        .in('id', [order.item_a_id, order.item_b_id]);
    }

    return { success: true };
  } catch (err) {
    console.error('确认收货异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 取消交换单
export const cancelExchangeOrder = async (
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const { error } = await supabase
      .from('exchange_orders')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancel_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('取消交换单异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 获取交换单状态文本
export const getOrderStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    waiting_shipment: '待发货',
    exchanging: '交换中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return statusMap[status] || status;
};

// 获取交换方式文本
export const getMethodText = (method: string): string => {
  return method === 'face_to_face' ? '线下面交' : '快递寄出';
};
