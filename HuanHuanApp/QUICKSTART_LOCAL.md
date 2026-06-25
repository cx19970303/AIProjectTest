# 🚀 换换APP - 快速开始指南

## 📱 三种运行方式

### 方式一：Expo Go（最简单，无需配置环境）⭐推荐

适合快速预览和测试 UI，但**不支持 SQLite**。

1. **安装 Expo Go App**
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent
   - iOS: https://apps.apple.com/app/expo-go/id982107779

2. **启动开发服务器**
   ```bash
   npm install
   npx expo start
   ```

3. **扫描二维码**
   - 用 Expo Go 扫描终端显示的二维码
   - 应用会在手机上运行

**注意**: Expo Go 不支持原生模块（如 SQLite），仅用于 UI 预览。

---

### 方式二：React Native CLI + Android Studio（完整功能）

适合生成可安装的 APK，支持所有功能包括 SQLite。

#### 前置要求

1. **安装必需软件**
   - [Node.js](https://nodejs.org/) (v18+)
   - [JDK 17](https://www.oracle.com/java/technologies/downloads/#java17)
   - [Android Studio](https://developer.android.com/studio)

2. **配置环境变量**
   
   Windows:
   ```powershell
   # 添加到系统环境变量
   ANDROID_HOME = C:\Users\你的用户名\AppData\Local\Android\Sdk
   Path 中添加: %ANDROID_HOME%\platform-tools
   ```

3. **安装依赖**
   ```bash
   cd HuanHuanApp
   npm install
   ```

#### 初始化 Android 项目

由于当前项目缺少原生目录，需要创建：

**选项 A: 使用 Android Studio（推荐）**

1. 打开 Android Studio
2. File → New → New Project
3. 选择 "Empty Activity"
4. 配置：
   - Name: HuanHuanApp
   - Package name: com.huanhuanapp
   - Language: Java
   - Minimum SDK: API 21 (Android 5.0)
5. 创建完成后，将生成的 `android` 目录复制到 `HuanHuanApp/` 下

**选项 B: 使用 React Native CLI**

```bash
# 在临时目录创建新项目
npx react-native@0.74.1 init TempProject --directory TempProject

# 复制 android 目录到当前项目
xcopy /E /I /Y TempProject\android HuanHuanApp\android\

# 删除临时项目
rmdir /S /Q TempProject
```

#### 配置 SQLite

编辑 `android/settings.gradle`，添加：
```gradle
include ':react-native-sqlite-storage'
project(':react-native-sqlite-storage').projectDir = new File(rootProject.projectDir, '../node_modules/react-native-sqlite-storage/src/android')
```

编辑 `android/app/build.gradle`，在 dependencies 中添加：
```gradle
implementation project(':react-native-sqlite-storage')
```

编辑 `android/app/src/main/java/com/huanhuanapp/MainApplication.java`：
```java
import org.pgsqlite.SQLitePluginPackage;

@Override
protected List<ReactPackage> getPackages() {
    List<ReactPackage> packages = new PackageList(this).getPackages();
    packages.add(new SQLitePluginPackage());
    return packages;
}
```

#### 运行应用

**在模拟器中运行：**
```bash
# 启动 Metro Bundler
npm start

# 新终端窗口，运行到 Android
npx react-native run-android
```

**在真机上运行：**
1. 手机开启开发者模式和 USB 调试
2. 连接电脑
3. 运行 `npx react-native run-android`

#### 生成 APK

**Debug 版（用于测试）：**
```bash
cd android
.\gradlew.bat assembleDebug
```

APK 位置：`android/app/build/outputs/apk/debug/app-debug.apk`

**Release 版（用于发布）：**

1. 生成密钥库：
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. 将 `my-release-key.keystore` 放到 `android/app/` 目录

3. 编辑 `android/gradle.properties`：
```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=你的密码
MYAPP_RELEASE_KEY_PASSWORD=你的密码
```

4. 编辑 `android/app/build.gradle`，添加签名配置（详见 APK_BUILD_GUIDE.md）

5. 构建：
```bash
.\gradlew.bat assembleRelease
```

APK 位置：`android/app/build/outputs/apk/release/app-release.apk`

---

### 方式三：使用自动化脚本（Windows）

双击运行 `build-apk.bat`，脚本会自动：
1. 检查环境
2. 安装依赖
3. 构建 APK

如果缺少 Android 目录，脚本会提示您如何创建。

---

## 🐛 常见问题

### Q1: npm install 失败

**A:** 清理缓存后重试
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Q2: Gradle 同步失败

**A:** 
1. 检查网络连接（可能需要代理）
2. 编辑 `android/gradle/wrapper/gradle-wrapper.properties`，修改 distributionUrl 为国内镜像
3. 或者手动下载 Gradle 并配置本地路径

### Q3: 找不到 SDK

**A:** 创建 `android/local.properties`：
```properties
sdk.dir=C:\\Users\\你的用户名\\AppData\\Local\\Android\\Sdk
```

### Q4: 编译错误

**A:** 
1. 确保 JDK 版本是 17
2. 清理重建：`cd android && .\gradlew.bat clean`
3. 查看详细错误信息

### Q5: SQLite 相关错误

**A:** 
1. 确认已正确配置 react-native-sqlite-storage
2. 检查 MainApplication.java 中的导入和注册
3. 重新运行 `npm install`

---

## 📋 功能清单

当前已完成的功能：
- ✅ 用户登录/注册（本地）
- ✅ 物品发布
- ✅ 物品浏览
- ✅ 物品详情
- ✅ 我的物品管理
- ✅ 分类筛选
- ✅ SQLite 本地数据库

待完成的功能：
- ⏳ 交换意向
- ⏳ 交换单管理
- ⏳ 评价系统
- ⏳ 聊天功能

---

## 📞 获取帮助

1. 查看 [APK_BUILD_GUIDE.md](./APK_BUILD_GUIDE.md) 获取详细的构建指南
2. 查看 [LOCAL_SETUP_GUIDE.md](./LOCAL_SETUP_GUIDE.md) 了解本地版本配置
3. 提交 Issue: https://github.com/cx19970303/AIProjectTest/issues

---

**祝您使用愉快！** 🎉
