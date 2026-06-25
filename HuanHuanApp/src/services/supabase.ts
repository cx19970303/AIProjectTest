import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/env';

/**
 * Supabase 客户端
 * 
 * 配置说明：
 * - URL 和 Key 从环境变量读取（.env 文件）
 * - 使用 AsyncStorage 持久化会话
 * - 自动刷新 Token
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// 导出类型以便其他模块使用
export type SupabaseClient = typeof supabase;
