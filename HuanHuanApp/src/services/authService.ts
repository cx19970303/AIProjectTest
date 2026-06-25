import { supabase } from './supabase';

/**
 * 认证服务
 */

// 发送验证码
export const sendVerificationCode = async (phone: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // 格式化手机号（确保是国际格式）
    const formattedPhone = phone.startsWith('+') ? phone : `+86${phone}`;

    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });

    if (error) {
      console.error('发送验证码失败:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('发送验证码异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 手机号验证码登录/注册
export const signInWithPhone = async (
  phone: string,
  code: string
): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    const formattedPhone = phone.startsWith('+') ? phone : `+86${phone}`;

    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: code,
      type: 'sms',
    });

    if (error) {
      console.error('验证失败:', error);
      return { success: false, error: error.message };
    }

    if (!data.user) {
      return { success: false, error: '登录失败，未获取到用户信息' };
    }

    // 检查是否是新用户，如果是则创建默认资料
    if (data.user) {
      await ensureUserProfile(data.user.id);
    }

    return { success: true, user: data.user };
  } catch (err) {
    console.error('登录异常:', err);
    return { success: false, error: '网络错误，请重试' };
  }
};

// 确保用户资料存在
const ensureUserProfile = async (userId: string) => {
  try {
    // 检查资料是否已存在（触发器会自动创建）
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    // 如果不存在，手动创建
    if (!data) {
      await supabase.from('profiles').insert({
        id: userId,
        nickname: `用户${userId.slice(0, 6)}`,
        credit_score: 60,
      });
    }
  } catch (err) {
    console.error('创建用户资料失败:', err);
  }
};

// 退出登录
export const signOut = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('退出登录异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 获取当前用户
export const getCurrentUser = async (): Promise<{ user?: any; error?: string }> => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      return { error: error.message };
    }

    return { user: data.user };
  } catch (err) {
    console.error('获取用户信息异常:', err);
    return { error: '网络错误' };
  }
};

// 获取当前用户的资料
export const getCurrentUserProfile = async (): Promise<{ profile?: any; error?: string }> => {
  try {
    const { user, error: userError } = await getCurrentUser();

    if (userError || !user) {
      return { error: userError || '未登录' };
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      return { error: error.message };
    }

    return { profile: data };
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

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('更新资料异常:', err);
    return { success: false, error: '网络错误' };
  }
};

// 监听认证状态变化
export const onAuthStateChange = (callback: (event: any, session: any) => void) => {
  const { data } = supabase.auth.onAuthStateChange(callback);
  return data.subscription;
};

// 开发模式：快速登录（仅用于测试）
export const devQuickLogin = async (): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    // 创建一个测试账号并直接登录
    const testPhone = '+8613800138000';
    const testPassword = 'test123456';

    // 尝试登录
    const { data, error } = await supabase.auth.signInWithPassword({
      phone: testPhone,
      password: testPassword,
    });

    if (data.user) {
      await ensureUserProfile(data.user.id);
      return { success: true, user: data.user };
    }

    // 如果账号不存在，先注册
    if (error?.message?.includes('Invalid login credentials')) {
      // 这里可以添加注册逻辑
      return { success: false, error: '请先注册测试账号' };
    }

    return { success: false, error: error?.message || '登录失败' };
  } catch (err) {
    console.error('快速登录异常:', err);
    return { success: false, error: '网络错误' };
  }
};
