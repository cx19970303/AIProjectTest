import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProfileDAO } from './dao';
import { generateId } from './database';

/**
 * 认证服务（本地版本）
 */

const USER_STORAGE_KEY = '@huanhuan_current_user';

// 发送验证码（模拟）
export const sendVerificationCode = async (phone: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // 本地版本：模拟发送验证码，实际使用时可以集成短信 SDK
    console.log(`📱 验证码已发送到: ${phone}`);
    
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return { success: true };
  } catch (err) {
    console.error('发送验证码异常:', err);
    return { success: false, error: '发送失败，请重试' };
  }
};

// 手机号验证码登录/注册
export const signInWithPhone = async (
  phone: string,
  code: string
): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    // 本地版本：简单验证（实际应该验证真实验证码）
    if (!code || code.length !== 6) {
      return { success: false, error: '请输入6位验证码' };
    }

    // 查找用户
    let profile = await ProfileDAO.findByPhone(phone);

    // 如果用户不存在，创建新用户
    if (!profile) {
      const userId = generateId();
      profile = {
        id: userId,
        phone,
        nickname: `用户${phone.slice(-4)}`,
        credit_score: 60,
      };
      
      await ProfileDAO.create(profile);
      console.log('✅ 新用户创建成功:', userId);
    }

    // 保存当前用户到 AsyncStorage
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));

    return { success: true, user: profile };
  } catch (err) {
    console.error('登录异常:', err);
    return { success: false, error: '登录失败，请重试' };
  }
};

// 退出登录
export const signOut = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    return { success: true };
  } catch (err) {
    console.error('退出登录异常:', err);
    return { success: false, error: '退出失败' };
  }
};

// 获取当前用户
export const getCurrentUser = async (): Promise<{ user?: any; error?: string }> => {
  try {
    const userData = await AsyncStorage.getItem(USER_STORAGE_KEY);
    
    if (!userData) {
      return { error: '未登录' };
    }

    const user = JSON.parse(userData);
    return { user };
  } catch (err) {
    console.error('获取用户信息异常:', err);
    return { error: '获取用户失败' };
  }
};

// 获取当前用户的资料
export const getCurrentUserProfile = async (): Promise<{ profile?: any; error?: string }> => {
  try {
    const { user, error: userError } = await getCurrentUser();

    if (userError || !user) {
      return { error: userError || '未登录' };
    }

    // 从数据库重新获取最新资料
    const profile = await ProfileDAO.findById(user.id);
    
    if (!profile) {
      return { error: '用户资料不存在' };
    }

    return { profile };
  } catch (err) {
    console.error('获取用户资料异常:', err);
    return { error: '网络错误' };
  }
};

// 更新用户资料
export const updateProfile = async (updates: {
  nickname?: string;
  avatar?: string;
  gender?: 'male' | 'female';
  region?: string;
  bio?: string;
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const { user, error: userError } = await getCurrentUser();

    if (userError || !user) {
      return { success: false, error: '未登录' };
    }

    await ProfileDAO.update(user.id, updates);

    // 更新 AsyncStorage 中的用户信息
    const updatedProfile = await ProfileDAO.findById(user.id);
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedProfile));

    return { success: true };
  } catch (err) {
    console.error('更新资料异常:', err);
    return { success: false, error: '更新失败' };
  }
};

// 监听认证状态变化（本地版本使用事件模拟）
type AuthCallback = (event: string, session: any) => void;
let authCallbacks: AuthCallback[] = [];

export const onAuthStateChange = (callback: AuthCallback) => {
  authCallbacks.push(callback);
  
  // 返回一个取消订阅的函数
  return {
    unsubscribe: () => {
      authCallbacks = authCallbacks.filter(cb => cb !== callback);
    }
  };
};

// 触发认证状态变化
export const triggerAuthChange = (event: string, user: any) => {
  authCallbacks.forEach(callback => {
    callback(event, { user });
  });
};

// 开发模式：快速登录（仅用于测试）
export const devQuickLogin = async (): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    const testPhone = '13800138000';
    const testCode = '123456';
    
    return await signInWithPhone(testPhone, testCode);
  } catch (err) {
    console.error('快速登录异常:', err);
    return { success: false, error: '快速登录失败' };
  }
};
