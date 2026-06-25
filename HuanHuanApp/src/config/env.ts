/**
 * 环境变量配置
 */

// Supabase 配置
export const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// 应用配置
export const APP_NAME = '换换APP';
export const APP_VERSION = '1.0.0';

// 开发模式
export const DEV_MODE = process.env.DEV_MODE === 'true' || false;

// 日志级别
export const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

// 验证配置
if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
  console.warn('⚠️  Supabase 配置未设置，请检查 .env 文件');
  if (DEV_MODE) {
    console.warn('💡 开发模式下请确保已配置环境变量');
  }
}

// 导出配置对象
export const config = {
  supabase: {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
  },
  app: {
    name: APP_NAME,
    version: APP_VERSION,
  },
  dev: {
    mode: DEV_MODE,
    logLevel: LOG_LEVEL,
  },
};
