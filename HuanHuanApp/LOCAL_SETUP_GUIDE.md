# 换换APP - 本地SQLite版本迁移指南

## 📋 概述

本文档说明如何将换换APP从 Supabase 云端数据库迁移到本地 SQLite 数据库，以生成单机版 APK 安装包。

## ✅ 已完成的迁移工作

### 1. 依赖包更新
- ❌ 移除: `@supabase/supabase-js`
- ✅ 新增: `react-native-sqlite-storage@^6.0.1`

### 2. 数据库层创建
- ✅ `src/services/database.ts` - SQLite 数据库初始化和操作工具
- ✅ `src/services/dao.ts` - 数据访问对象（ProfileDAO, ItemDAO, CategoryDAO）

### 3. 服务层迁移
- ✅ `src/services/authService.ts` - 认证服务（使用 AsyncStorage + SQLite）
- ✅ `src/services/itemService.ts` - 物品服务（使用 SQLite）

### 4. 待迁移的服务
以下服务需要继续迁移（参考 authService 和 itemService 的模式）：
- ⏳ `src/services/exchangeService.ts` - 交换意向服务
- ⏳ `src/services/exchangeOrderService.ts` - 交换单服务
- ⏳ `src/services/reviewService.ts` - 评价服务

## 🚀 安装步骤

### 1. 安装依赖

```bash
cd HuanHuanApp
npm install
```

如果 npm 缓存有问题，可以尝试：
```bash
npm install --cache /tmp/npm-cache
```

或者使用 yarn：
```bash
yarn install
```

### 2. Android 原生配置

#### 2.1 修改 `android/app/build.gradle`

在 `dependencies` 中添加：
```gradle
implementation project(':react-native-sqlite-storage')
```

#### 2.2 修改 `android/settings.gradle`

添加：
```gradle
include ':react-native-sqlite-storage'
project(':react-native-sqlite-storage').projectDir = new File(rootProject.projectDir, '../node_modules/react-native-sqlite-storage/src/android')
```

#### 2.3 修改 `android/app/src/main/java/com/huanhuanapp/MainApplication.java`

在 `getPackages()` 方法中添加：
```java
import org.pgsqlite.SQLitePluginPackage;

// 在 getPackages() 返回的列表中添加
new SQLitePluginPackage()
```

### 3. 初始化数据库

在 App 启动时（`App.tsx`）添加数据库初始化：

```typescript
import { useEffect } from 'react';
import { initializeDatabase } from './src/services/database';

export default function App() {
  useEffect(() => {
    // 初始化数据库
    initializeDatabase().catch(error => {
      console.error('数据库初始化失败:', error);
    });
  }, []);

  // ... 其余代码
}
```

## 📱 生成 APK

### 开发版 APK（用于测试）

```bash
cd android
./gradlew assembleDebug
```

生成的 APK 位置：
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### 发布版 APK（需要签名）

1. **生成密钥库**（首次需要）：
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. **配置签名**（`android/app/build.gradle`）：
```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file(MYAPP_RELEASE_STORE_FILE)
            storePassword MYAPP_RELEASE_STORE_PASSWORD
            keyAlias MYAPP_RELEASE_KEY_ALIAS
            keyPassword MYAPP_RELEASE_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            ...
            signingConfig signingConfigs.release
        }
    }
}
```

3. **在 `android/gradle.properties` 中添加**：
```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=你的密码
MYAPP_RELEASE_KEY_PASSWORD=你的密码
```

4. **生成发布版 APK**：
```bash
cd android
./gradlew assembleRelease
```

生成的 APK 位置：
```
android/app/build/outputs/apk/release/app-release.apk
```

## 🔧 后续工作清单

### 必须完成
1. ⏳ 迁移 `exchangeService.ts`
2. ⏳ 迁移 `exchangeOrderService.ts`  
3. ⏳ 迁移 `reviewService.ts`
4. ⏳ 配置 Android 原生模块
5. ⏳ 测试所有功能

### 可选优化
1. 💡 添加数据库迁移脚本（版本升级时）
2. 💡 实现数据备份/恢复功能
3. 💡 添加数据库加密（保护用户隐私）
4. 💡 优化图片存储（使用 react-native-fs）

## ⚠️ 注意事项

### 1. 数据持久化
- SQLite 数据存储在设备本地
- 卸载应用会清除所有数据
- 建议实现数据导出/导入功能

### 2. 图片存储
- 当前版本使用 base64 或本地 URI
- 大量图片会占用较多存储空间
- 建议使用 `react-native-fs` 管理图片文件

### 3. 用户认证
- 本地版本没有真正的身份验证
- 验证码是模拟的（任何6位数字都可以）
- 如需真实短信验证，需要集成第三方 SDK

### 4. 数据同步
- 本地版本不支持多设备同步
- 每个设备的数据是独立的

## 🐛 常见问题

### Q1: npm install 失败
**A:** 清理 npm 缓存或使用 yarn：
```bash
npm cache clean --force
npm install
```

### Q2: Android 编译错误
**A:** 确保正确配置了 react-native-sqlite-storage 的原生模块链接

### Q3: 数据库初始化失败
**A:** 检查 Android 权限配置，确保有存储读写权限

### Q4: APK 安装后闪退
**A:** 查看 logcat 日志，通常是数据库初始化或原生模块问题

## 📞 技术支持

如遇到问题，请检查：
1. React Native 版本兼容性
2. Android SDK 版本
3. 原生模块是否正确链接
4. 数据库表结构是否完整

---

**最后更新**: 2026-06-24
**版本**: v1.0.0 (Local SQLite)
