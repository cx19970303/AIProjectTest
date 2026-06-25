import { ItemDAO, CategoryDAO } from './dao';
import { getCurrentUser } from './authService';
import { generateId } from './database';
import type { Item, FilterOptions } from '../types';

/**
 * 物品服务（本地版本）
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
    const { user, error } = await getCurrentUser();
    if (error || !user) {
      return { success: false, error: '请先登录' };
    }

    const itemId = generateId();
    await ItemDAO.create({
      id: itemId,
      user_id: user.id,
      ...itemData,
    });

    return { success: true, itemId };
  } catch (err) {
    console.error('发布物品异常:', err);
    return { success: false, error: '发布失败，请重试' };
  }
};

// 获取物品列表（带筛选）
export const getItems = async (
  filters?: FilterOptions,
  limit = 50,
  offset = 0
): Promise<{ data?: Item[]; error?: string }> => {
  try {
    let items: any[];

    if (filters?.category_id) {
      // 按分类筛选
      items = await ItemDAO.findActiveItems(filters.category_id, limit);
    } else {
      // 获取所有活跃物品
      items = await ItemDAO.findActiveItems(undefined, limit + offset);
    }

    // 应用其他筛选条件
    if (filters) {
      if (filters.region) {
        items = items.filter(item => 
          item.target_region?.includes(filters.region!)
        );
      }

      if (filters.value_min) {
        items = items.filter(item => 
          item.value_reference >= filters.value_min!
        );
      }

      if (filters.value_max) {
        items = items.filter(item => 
          item.value_reference <= filters.value_max!
        );
      }
    }

    // 分页
    const paginatedItems = items.slice(offset, offset + limit);

    return { data: paginatedItems };
  } catch (err) {
    console.error('获取物品列表异常:', err);
    return { error: '加载失败' };
  }
};

// 获取物品详情
export const getItemById = async (itemId: string): Promise<{ data?: Item; error?: string }> => {
  try {
    const item = await ItemDAO.findById(itemId);
    
    if (!item) {
      return { error: '物品不存在' };
    }

    return { data: item };
  } catch (err) {
    console.error('获取物品详情异常:', err);
    return { error: '加载失败' };
  }
};

// 获取我的物品
export const getMyItems = async (
  status?: string,
  limit = 20,
  offset = 0
): Promise<{ data?: Item[]; error?: string }> => {
  try {
    const { user, error } = await getCurrentUser();
    if (error || !user) {
      return { error: '请先登录' };
    }

    const items = await ItemDAO.findByUserId(user.id, status === 'all' ? undefined : status);
    
    // 分页
    const paginatedItems = items.slice(offset, offset + limit);

    return { data: paginatedItems };
  } catch (err) {
    console.error('获取我的物品异常:', err);
    return { error: '加载失败' };
  }
};

// 更新物品
export const updateItem = async (
  itemId: string,
  updates: Partial<Item>
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { user, error } = await getCurrentUser();
    if (error || !user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const item = await ItemDAO.findById(itemId);
    if (!item || item.user_id !== user.id) {
      return { success: false, error: '无权修改此物品' };
    }

    await ItemDAO.update(itemId, updates);

    return { success: true };
  } catch (err) {
    console.error('更新物品异常:', err);
    return { success: false, error: '更新失败' };
  }
};

// 删除物品
export const deleteItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const { user, error } = await getCurrentUser();
    if (error || !user) {
      return { success: false, error: '请先登录' };
    }

    // 验证权限
    const item = await ItemDAO.findById(itemId);
    if (!item || item.user_id !== user.id) {
      return { success: false, error: '无权删除此物品' };
    }

    // 如果物品正在交换中，不允许删除
    if (item.status === 'exchanging') {
      return { success: false, error: '交换中的物品不能删除' };
    }

    await ItemDAO.delete(itemId);

    return { success: true };
  } catch (err) {
    console.error('删除物品异常:', err);
    return { success: false, error: '删除失败' };
  }
};

// 下架物品
export const deactivateItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    await ItemDAO.updateStatus(itemId, 'inactive');
    return { success: true };
  } catch (err) {
    console.error('下架物品异常:', err);
    return { success: false, error: '操作失败' };
  }
};

// 重新上架物品
export const reactivateItem = async (itemId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    await ItemDAO.updateStatus(itemId, 'active');
    return { success: true };
  } catch (err) {
    console.error('重新上架物品异常:', err);
    return { success: false, error: '操作失败' };
  }
};

// 上传图片（本地版本使用 base64 或本地路径）
export const uploadImage = async (
  file: any,
  fileName: string
): Promise<{ url?: string; error?: string }> => {
  try {
    // 本地版本：返回文件的 base64 或本地 URI
    // 实际项目中可以使用 react-native-fs 保存到本地存储
    console.log('📸 图片上传（本地模式）:', fileName);
    
    // 如果是 File 对象，转换为 base64
    if (file instanceof File) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({ url: reader.result as string });
        };
        reader.readAsDataURL(file);
      });
    }
    
    // 否则直接返回文件路径
    return { url: typeof file === 'string' ? file : undefined };
  } catch (err) {
    console.error('上传图片异常:', err);
    return { error: '上传失败' };
  }
};

// 删除图片（本地版本无需操作）
export const deleteImage = async (imageUrl: string): Promise<{ success: boolean; error?: string }> => {
  // 本地版本：不需要删除操作
  return { success: true };
};

// 获取分类列表
export const getCategories = async (): Promise<{ data?: any[]; error?: string }> => {
  try {
    const categories = await CategoryDAO.findAll();
    return { data: categories };
  } catch (err) {
    console.error('获取分类列表异常:', err);
    return { error: '加载失败' };
  }
};
