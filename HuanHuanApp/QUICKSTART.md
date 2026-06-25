# 换换APP 快速启动指南

## 📋 前置要求

- Node.js >= 18.0
- npm 或 yarn
- iOS: Xcode 14+ (macOS only)
- Android: Android Studio + JDK 17

## 🚀 5分钟快速启动

### 步骤 1: 安装依赖

```bash
cd HuanHuanApp
npm install
```

### 步骤 2: 配置 Supabase（3分钟）

#### 2.1 创建 Supabase 项目
1. 访问 https://supabase.com
2. 点击 "New Project"
3. 填写项目名、密码、选择区域
4. 等待初始化完成（约2分钟）

#### 2.2 获取凭证
在 Supabase Dashboard → Settings → API 中复制：
- **Project URL**: `https://xxxx.supabase.co`
- **anon/public key**: `eyJhbG...`

#### 2.3 创建 .env 文件
```bash
# 在项目根目录创建 .env 文件
cp .env.example .env
```

编辑 `.env`，填入你的凭证：
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DEV_MODE=true
LOG_LEVEL=debug
```

#### 2.4 初始化数据库
1. 在 Supabase Dashboard 点击 **SQL Editor**
2. 点击 **New query**
3. 复制 `database/schema.sql` 全部内容
4. 粘贴并点击 **Run**
5. 看到绿色对勾表示成功 ✓

#### 2.5 创建 Storage Bucket
1. 点击 **Storage** → **New bucket**
2. 名称: `item-images`
3. 勾选 **Public bucket**
4. 点击保存

### 步骤 3: 运行应用

```bash
# iOS (仅 macOS)
npm run ios

# Android
npm run android

# 或者只启动 Metro Bundler
npm start
# 然后在终端按 i (iOS) 或 a (Android)
```

## 🧪 测试功能

### 测试账号
首次使用需要注册：
1. 打开应用，点击"立即注册"
2. 输入手机号（开发环境可用测试号）
3. 获取验证码（开发模式可输入任意6位数字）
4. 设置昵称完成注册

### 测试流程

#### 1. 发布物品
- 点击底部"发布"Tab
- 上传至少1张图片
- 填写名称、分类、描述
- 选择交换偏好
- 点击"发布物品"

#### 2. 浏览物品
- 切换到"首页"Tab
- 查看物品列表
- 点击物品查看详情

#### 3. 发起交换
- 在物品详情页点击"我想交换"
- 选择你的物品
- 填写留言（可选）
- 点击"发送意向"

#### 4. 管理交换
- 切换到"消息"Tab
- 查看收到的交换意向
- 点击"接受"或"拒绝"
- 接受后自动创建交换单

#### 5. 完成交换
- 进入"我的" → "交换记录"
- 点击交换单查看详情
- 确认交换方式
- 确认收货
- 评价对方

## 🔧 常见问题

### Q: 遇到 "Unable to resolve module" 错误
```bash
# 清除缓存
npm start -- --reset-cache

# 或者删除 node_modules 重新安装
rm -rf node_modules
npm install
```

### Q: iOS 编译失败
```bash
cd ios
pod install
cd ..
npm run ios
```

### Q: Android 编译失败
```bash
# 清理 Gradle 缓存
cd android
./gradlew clean
cd ..
npm run android
```

### Q: 无法连接 Supabase
1. 检查 `.env` 文件是否存在且配置正确
2. 确保网络连接正常
3. 在 Supabase Dashboard 检查项目状态
4. 验证 schema.sql 是否执行成功

### Q: 收不到验证码
开发环境建议：
1. 使用 Supabase 的测试手机号功能
2. 或在 SQL Editor 中手动创建测试用户：
```sql
-- 手动创建测试用户（需要在 Authentication 页面操作）
```

## 📱 模拟器/真机调试

### iOS
- 模拟器: `npm run ios` 自动启动
- 真机: 在 Xcode 中配置签名后运行

### Android
- 模拟器: 在 Android Studio 中创建 AVD
- 真机: 开启 USB 调试后 `npm run android`

## 🛠️ 开发工具推荐

- **React Native Debugger**: Chrome DevTools
- **网络请求**: Reactotron
- **UI组件库**: Ant Design Mobile RN
- **状态管理**: 可使用 React Hooks（当前项目）

## 📚 下一步

1. 阅读 `README.md` 了解项目架构
2. 查看 `PROJECT_SUMMARY.md` 了解完整功能
3. 参考 `SUPABASE_SETUP.md` 深入配置后端
4. 开始自定义开发和功能扩展

## 💡 开发提示

### 添加新页面
```typescript
// 1. 在 src/screens/ 创建新组件
// 2. 在 src/navigation/AppNavigator.tsx 中注册路由
// 3. 在导航中添加 <Stack.Screen name="..." component={...} />
```

### 调用 Supabase
```typescript
import { supabase } from '../services/supabase';

const fetchData = async () => {
  const { data, error } = await supabase
    .from('items')
    .select('*');

  if (error) console.error(error);
  return data;
};
```

### 环境变量
```typescript
import { config } from '../config/env';

console.log(config.supabase.url);
console.log(config.app.name);
```

---

祝你开发愉快！🎉

如有问题，请查看：
- `README.md` - 项目说明
- `SUPABASE_SETUP.md` - Supabase 详细配置
- `PROJECT_SUMMARY.md` - 完整开发总结
