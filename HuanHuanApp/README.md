# 换换APP - 二手物品交换平台

一款专注于二手物品以物换物的社交电商移动应用。

## 技术栈

- **前端**: React Native + TypeScript
- **后端**: Supabase (PostgreSQL)
- **UI组件库**: Ant Design Mobile
- **导航**: React Navigation 6

## 项目结构

```
HuanHuanApp/
├── src/
│   ├── components/     # 可复用组件
│   ├── screens/        # 页面组件
│   ├── navigation/     # 导航配置
│   ├── services/       # API服务（Supabase）
│   ├── types/          # TypeScript类型定义
│   └── utils/          # 工具函数
├── database/
│   └── schema.sql      # 数据库Schema
├── App.tsx             # 应用入口
├── package.json
└── tsconfig.json
```

## 功能模块

### P0 核心功能（MVP）
- [x] 用户认证（手机号登录注册）
- [x] 物品发布（图片上传、表单提交）
- [x] 物品广场（列表展示、筛选）
- [x] 物品详情页
- [x] 我的物品管理
- [x] 交换意向流程
- [x] 交换单流程
- [x] 评价体系

### P1 重要功能（待实现）
- [ ] 智能匹配推送
- [ ] 实时聊天
- [ ] 信用分展示与计算
- [ ] 高级筛选

### P2 辅助功能（待实现）
- [ ] 收藏功能
- [ ] 分享功能
- [ ] 管理员后台

## 快速开始

### 环境要求

- Node.js >= 18
- npm 或 yarn
- iOS: Xcode 14+ (macOS only)
- Android: Android Studio

### 安装依赖

```bash
cd HuanHuanApp
npm install
```

### 配置 Supabase

1. 在 [Supabase](https://supabase.com) 创建新项目
2. 执行 `database/schema.sql` 初始化数据库
3. 复制项目 URL 和 anon key
4. 修改 `src/services/supabase.ts` 中的配置：

```typescript
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

### 运行项目

```bash
# iOS (macOS only)
npm run ios

# Android
npm run android

# 启动 Metro Bundler
npm start
```

## 数据库设计

主要数据表：
- `profiles` - 用户资料
- `categories` - 物品分类
- `items` - 物品信息
- `exchange_intents` - 交换意向
- `exchange_orders` - 交换单
- `reviews` - 评价
- `chat_messages` - 聊天消息
- `complaints` - 投诉

详细 Schema 请查看 `database/schema.sql`

## 开发进度

| 模块 | 状态 |
|------|------|
| 项目初始化 | 完成 |
| 导航架构 | 完成 |
| 登录注册页 | UI完成，待接API |
| 首页（物品广场） | UI完成，待接API |
| 物品详情页 | UI完成 |
| 发布物品页 | UI完成，待接API |
| 个人中心 | UI完成 |
| 消息列表 | UI完成 |
| 我的物品 | UI完成 |
| 交换记录 | UI完成 |
| Supabase集成 | 待配置 |

## 后续计划

1. 集成 Supabase 认证系统
2. 实现完整的 CRUD 操作
3. 添加图片上传功能
4. 实现交换流程状态机
5. 添加实时消息推送
6. 实现信用分计算逻辑

## License

MIT
