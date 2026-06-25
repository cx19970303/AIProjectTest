# Supabase 设置指南

## 1. 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project" 或 "New Project"
3. 登录/注册 GitHub 账号
4. 填写项目信息：
   - **Name**: huanhuan-app（或自定义）
   - **Database Password**: 设置一个强密码（请牢记）
   - **Region**: 选择离你最近的区域（如 Asia East - Singapore）
   - **Pricing Plan**: Free Tier（免费层足够开发使用）

5. 点击 "Create new project"，等待约 2 分钟初始化完成

## 2. 获取项目凭证

项目创建完成后，在 Dashboard 中：

1. 点击左侧菜单的 **Settings** (齿轮图标)
2. 点击 **API**
3. 找到以下信息：
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: 一串以 `eyJ` 开头的字符串

## 3. 配置环境变量

在项目根目录创建 `.env` 文件：

```bash
# .env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

**重要**: 将 `your-project-id` 和 `your-anon-key-here` 替换为实际值。

## 4. 初始化数据库

### 方法一：通过 SQL Editor（推荐）

1. 在 Supabase Dashboard 点击左侧 **SQL Editor**
2. 点击 **New query**
3. 复制 `database/schema.sql` 的全部内容
4. 粘贴到编辑器中
5. 点击 **Run** 按钮执行
6. 等待执行成功（会显示绿色对勾）

### 方法二：通过命令行

```bash
# 安装 Supabase CLI
npm install -g supabase

# 登录
supabase login

# 链接项目（需要项目ID）
supabase link --project-ref your-project-ref

# 执行迁移
supabase db push
```

## 5. 验证安装

执行以下 SQL 查询验证表是否创建成功：

```sql
-- 查看所有表
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public';

-- 应该看到: profiles, categories, items, exchange_intents,
--           exchange_orders, reviews, chat_messages, complaints
```

## 6. 配置认证（手机号登录）

### 启用手机号认证

1. 在 Dashboard 点击 **Authentication** → **Providers**
2. 找到 **Phone**，点击启用
3. 配置选项：
   - Enable phone signups: **开启**
   - Enable SMS templates: **开启**

### 开发环境简化（跳过真实短信）

对于开发测试，可以使用以下方式绕过短信验证：

1. 在 **Authentication** → **Settings**
2. 找到 **Secure email change** 设为关闭
3. 使用测试手机号和固定验证码

或者使用 Supabase 的测试模式：
```typescript
// 开发模式下直接使用测试账号
const { data, error } = await supabase.auth.signInWithPassword({
  phone: '+8613800138000',
  password: 'test123456'
});
```

## 7. 配置文件存储（图片上传）

### 创建 Storage Bucket

1. 在 Dashboard 点击 **Storage**
2. 点击 **New bucket**
3. 名称: `item-images`
4. 设置为 **Public bucket**（公开访问）
5. 点击保存

### 配置 RLS 策略

在 SQL Editor 中执行：

```sql
-- 允许认证用户上传文件
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'item-images');

-- 允许所有人读取文件
CREATE POLICY "Anyone can view files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'item-images');

-- 允许用户删除自己的文件
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (owner = auth.uid());
```

## 8. 更新应用配置

修改 `src/services/supabase.ts`：

```typescript
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

## 9. 测试连接

创建一个简单的测试组件验证连接：

```typescript
// TestSupabase.tsx
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { supabase } from './src/services/supabase';

const TestSupabase = () => {
  const [status, setStatus] = useState('检查中...');

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('count')
        .single();

      if (error) {
        setStatus(`错误: ${error.message}`);
      } else {
        setStatus('连接成功！');
      }
    } catch (err) {
      setStatus(`异常: ${err}`);
    }
  };

  return (
    <View>
      <Text>Supabase 连接状态: {status}</Text>
    </View>
  );
};
```

## 10. 常见问题

### Q: 遇到 "Invalid API key" 错误
A: 检查 `.env` 中的 key 是否正确，确保没有多余空格。

### Q: RLS 策略阻止了操作
A: 确保已登录，检查当前用户是否有权限执行该操作。

### Q: 图片上传失败
A: 检查 bucket 是否创建并设置为 public，确认 RLS 策略正确。

### Q: 手机号收不到验证码
A: 开发环境建议使用测试账号或禁用短信验证，参考第6节。

## 11. 安全建议

1. **永远不要**将 `.env` 文件提交到 Git
2. 生产环境使用不同的 API key（service_role key 仅服务器端使用）
3. 定期轮换密钥
4. 启用双因素认证（2FA）保护 Supabase 账号

---

完成以上步骤后，你的 Supabase 后端就配置完成了！接下来可以运行应用进行测试。
