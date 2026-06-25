import { supabase } from './supabase';
import type { Item, FilterOptions } from '../types';

/**
 * 物品服务
 */

// 发布物品
export const createItem = async (itemData: {
  name: string;
  description: string;
  category_id: string;
  images: string[];
  value_reference?: number;
  condition?: string;
  exchange_preferences: string[];
  target_region?: string;
}): Promise<{ success: boolean; itemId?: string; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const { data, error } = await supabase
      .from('items')
      .insert({
        user_id: user.id,
        name: itemData.name,
        description: itemData.description,
        category_id: itemData.category_id,
        images: itemData.images,
        value_reference: itemData.value_reference,
        condition: itemData.condition,
        exchange_preferences: itemData.exchange_preferences,
        target_region: itemData.target_region,
        status: 'pending_review',
      })
      .select('id')
      .single();

    if (error) {
      console.error('发布物品失败:', error);
      return { success: false, error: error.message };
    }

    return { success: true, itemId: data.id };
  } catch (err) {
    console.error('发布物品异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 获取物品列表（带筛选）
export const getItems = async (
  filters?: FilterOptions,
  limit = 50,
  offset = 0
): Promise<{ data?: Item[]; error?: string }> => {
  try {
    let query = supabase
      .from('items_with_user')
      .select('*')
      .eq('status', 'active');

    // 应用筛选条件
    if (filters) {
      if (filters.category_id) {
        query = query.eq('category_id', filters.category_id);
      }

      if (filters.region) {
        query = query.ilike('target_region', `%${filters.region}%`);
      }

      if (filters.value_min) {
        query = query.gte('value_reference', filters.value_min);
      }

      if (filters.value_max) {
        query = query.lte('value_reference', filters.value_max);
      }

      if (filters.time_range) {
        const now = new Date();
        let dateFilter = new Date();

        switch (filters.time_range) {
          case '1d':
            dateFilter.setDate(now.getDate() - 1);
            break;
          case '7d':
            dateFilter.setDate(now.getDate() - 7);
            break;
          case '30d':
            dateFilter.setDate(now.getDate() - 30);
            break;
        }

        query = query.gte('created_at', dateFilter.toISOString());
      }
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return { error: error.message };
    }

    return { data: data as Item[] };
  } catch (err) {
    console.error('获取物品列表异常:', err);
    return { error: '网络错误' };
  }
};

// 获取物品详情
export const getItemById = async (itemId: string): Promise<{ data?: Item; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('items_with_user')
      .select('*')
      .eq('id', itemId)
      .single();

    if (error) {
      return { error: error.message };
    }

    return { data: data as Item };
  } catch (err) {
    console.error('获取物品详情异常:', err);
    return { error: '网络错误' };
  }
};

// 获取我的物品
export const getMyItems = async (
  status?: string,
  limit = 20,
  offset = 0
): Promise<{ data?: Item[]; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: '请先登录' };
    }

    let query = supabase
      .from('items')
      .select('*')
      .eq('user_id', user.id);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return { error: error.message };
    }

    return { data: data as Item[] };
  } catch (err) {
    console.error('获取我的物品异常:', err);
    return { error: '网络错误' };
  }
};

// 更新物品
export const updateItem = async (
  itemId: string,
  updates: Partial<Item>
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const { data: item } = await supabase
      .from('items')
      .select('user_id')
      .eq('id', itemId)
      .single();

    if (!item || item.user_id !== user.id) {
      return { success: false, error: '无权修改此物品' };
    }

    const { error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', itemId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('更新物品异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 删除物品
export const deleteItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const { data: item } = await supabase
      .from('items')
      .select('user_id, status')
      .eq('id', itemId)
      .single();

    if (!item || item.user_id !== user.id) {
      return { success: false, error: '无权删除此物品' };
    }

    // 如果物品正在交换中，不允许删除
    if (item.status === 'exchanging') {
      return { success: false, error: '交换中的物品不能删除' };
    }

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', itemId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('删除物品异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 下架物品
export const deactivateItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const { error } = await supabase
      .from('items')
      .update({ status: 'inactive' })
      .eq('id', itemId)
      .eq('user_id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('下架物品异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 重新上架物品
export const reactivateItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    const { error } = await supabase
      .from('items')
      .update({ status: 'active' })
      .eq('id', itemId)
      .eq('user_id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('重新上架物品异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 上传图片到 Supabase Storage
export const uploadImage = async (
  file: File | Blob,
  fileName: string
): Promise<{ url?: string; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { error: '请先登录' };
    }

    const fileExt = fileName.split('.').pop();
    const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('item-images')
      .upload(filePath, file);

    if (uploadError) {
      return { error: uploadError.message };
    }

    // 获取公开URL
    const { data: { publicUrl } } = supabase.storage
      .from('item-images')
      .getPublicUrl(filePath);

    return { url: publicUrl };
  } catch (err) {
    console.error('上传图片异常:', err);
    return { error: '网络错误' };
  }
};

// 删除图片
export const deleteImage = async (imageUrl: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: '请先登录' };
    }

    // 从URL提取文件路径
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const userId = urlParts[urlParts.length - 2];
    const filePath = `${userId}/${fileName}`;

    const { error } = await supabase.storage
      .from('item-images')
      .remove([filePath]);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('删除图片异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 获取分类列表
export const getCategories = async (): Promise<{ data?: any[]; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('parent_id', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      return { error: error.message };
    }

    return { data };
  } catch (err) {
    console.error('获取分类列表异常:', err);
    return { error: '网络错误' };
  }
};
