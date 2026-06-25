# 换换APP - APK 生成完整指南

## 📋 前置要求

在生成 APK 之前，请确保您的系统已安装：

1. **Node.js** (v18 或更高版本)
2. **Java Development Kit (JDK)** 17
3. **Android Studio** (包含 Android SDK)
4. **Android SDK Platform-Tools**
5. **Gradle** (通常随 Android Studio 安装)

## 🚀 方法一：使用 React Native CLI（推荐）

### 步骤 1: 初始化 Android 项目

由于当前项目缺少原生目录，需要先创建：

```bash
cd HuanHuanApp

# 方法 A: 使用 react-native-community/cli
npx @react-native-community/cli init HuanHuanAppTemp --version 0.74.1

# 然后将生成的 android 和 ios 目录复制到当前项目
# 或者重新创建一个完整的项目
```

### 步骤 2: 安装依赖

```bash
npm install
```

如果 npm 缓存有问题：
```bash
npm cache clean --force
npm install --no-cache
```

### 步骤 3: 配置 react-native-sqlite-storage

#### 3.1 自动链接（RN 0.60+）

React Native 0.60+ 支持自动链接，但需要确认：

```bash
npx react-native config
```

#### 3.2 手动配置（如果需要）

编辑 `android/settings.gradle`：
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
    @SuppressWarnings("UnnecessaryLocalVariable")
    List<ReactPackage> packages = new PackageList(this).getPackages();
    packages.add(new SQLitePluginPackage());
    return packages;
}
```

### 步骤 4: 生成开发版 APK

```bash
cd android
./gradlew assembleDebug
```

**Windows PowerShell:**
```powershell
cd android
.\gradlew.bat assembleDebug
```

生成的 APK 位置：
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### 步骤 5: 安装到设备

```bash
# 通过 ADB 安装
adb install app/build/outputs/apk/debug/app-debug.apk

# 或者直接复制 APK 到手机手动安装
```

## 🔐 方法二：生成签名版 APK（发布用）

### 步骤 1: 生成密钥库

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

按提示输入：
- 密码（记住这个密码）
- 姓名、组织单位、组织、城市、省份、国家代码

### 步骤 2: 配置签名

将生成的 `my-release-key.keystore` 文件放到 `android/app/` 目录下。

编辑 `android/gradle.properties`：
```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=你的密码
MYAPP_RELEASE_KEY_PASSWORD=你的密码
```

编辑 `android/app/build.gradle`：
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
            minifyEnabled true
            proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
            signingConfig signingConfigs.release
        }
    }
}
```

### 步骤 3: 生成发布版 APK

```bash
cd android
./gradlew assembleRelease
```

**Windows PowerShell:**
```powershell
.\gradlew.bat assembleRelease
```

生成的 APK 位置：
```
android/app/build/outputs/apk/release/app-release.apk
```

## 🛠️ 方法三：使用 Android Studio（图形界面）

### 步骤 1: 打开项目

1. 启动 Android Studio
2. 选择 "Open an Existing Project"
3. 选择 `HuanHuanApp/android` 目录

### 步骤 2: 同步 Gradle

等待 Gradle 同步完成（首次可能需要较长时间下载依赖）

### 步骤 3: 构建 APK

1. 菜单栏选择 **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. 等待构建完成
3. 点击弹窗中的 **locate** 链接找到生成的 APK

### 步骤 4: 生成签名 APK

1. 菜单栏选择 **Build** → **Generate Signed Bundle / APK**
2. 选择 **APK**
3. 创建新的密钥库或使用现有的
4. 选择构建变体（release）
5. 点击 **Finish**

## 📱 方法四：快速测试（连接真机/模拟器）

### 步骤 1: 启动 Metro Bundler

```bash
npm start
```

### 步骤 2: 运行到设备

```bash
# 连接到 Android 设备或启动模拟器后
npx react-native run-android
```

这会自动：
1. 编译应用
2. 安装到设备
3. 启动应用

## ⚠️ 常见问题解决

### 问题 1: npm install 失败

**解决方案：**
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules 和 package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

### 问题 2: Gradle 构建失败

**解决方案：**
```bash
# 清理 Gradle 缓存
cd android
./gradlew clean

# 重新构建
./gradlew assembleDebug
```

### 问题 3: SDK 路径错误

**解决方案：**

创建或编辑 `android/local.properties`：
```properties
sdk.dir=C:\\Users\\YourUsername\\AppData\\Local\\Android\\Sdk
```

### 问题 4: Java 版本不匹配

**解决方案：**

确保使用 JDK 17：
```bash
java -version
```

如果不是 JDK 17，设置环境变量：
```bash
# Windows
set JAVA_HOME=C:\Program Files\Java\jdk-17

# macOS/Linux
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
```

### 问题 5: 内存不足

**解决方案：**

编辑 `android/gradle.properties`：
```properties
org.gradle.jvmargs=-Xmx4g -XX:MaxMetaspaceSize=512m
```

### 问题 6: react-native-sqlite-storage 编译错误

**解决方案：**

确保在 `MainApplication.java` 中正确导入和注册插件：
```java
import org.pgsqlite.SQLitePluginPackage;

// 在 getPackages() 方法中
packages.add(new SQLitePluginPackage());
```

## 📊 检查清单

生成 APK 前请确认：

- [ ] Node.js 已安装（`node -v`）
- [ ] JDK 17 已安装（`java -version`）
- [ ] Android Studio 已安装
- [ ] Android SDK 已配置
- [ ] 环境变量 ANDROID_HOME 已设置
- [ ] 设备已连接或模拟器已启动（用于测试）
- [ ] npm 依赖已安装（`node_modules` 存在）
- [ ] 数据库初始化代码已添加到 App.tsx

## 🎯 快速开始（最简单的方式）

如果您想最快看到效果：

1. **安装 Android Studio**
2. **克隆项目并安装依赖**：
   ```bash
   git clone https://github.com/cx19970303/AIProjectTest.git
   cd AIProjectTest/HuanHuanApp
   npm install
   ```

3. **用 Android Studio 打开**：
   - 打开 Android Studio
   - Open → 选择 `HuanHuanApp/android` 目录
   - 等待 Gradle 同步

4. **构建 APK**：
   - Build → Build APK(s)
   - 完成后在提示的位置找到 APK

5. **安装到手机**：
   - 复制 APK 到手机
   - 允许安装未知来源应用
   - 点击安装

## 📞 需要帮助？

如果遇到问题，请提供：
1. 错误信息的完整截图
2. 操作系统版本
3. Node.js 版本（`node -v`）
4. Java 版本（`java -version`）
5. Android Studio 版本

---

**最后更新**: 2026-06-24
**适用版本**: React Native 0.74.1
