@echo off
echo ========================================
echo   换换APP - APK 构建脚本
echo ========================================
echo.

REM 检查 Node.js
echo [1/5] 检查 Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)
echo ✅ Node.js 已安装
node -v
echo.

REM 检查 Java
echo [2/5] 检查 Java...
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未找到 Java，请先安装 JDK 17
    pause
    exit /b 1
)
echo ✅ Java 已安装
java -version
echo.

REM 检查 npm 依赖
echo [3/5] 检查 npm 依赖...
if not exist "node_modules" (
    echo 📦 正在安装依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
    echo ✅ 依赖安装完成
) else (
    echo ✅ 依赖已存在
)
echo.

REM 检查 Android 目录
echo [4/5] 检查 Android 项目...
if not exist "android" (
    echo ⚠️  警告: 未找到 android 目录
    echo.
    echo 您需要先初始化 Android 项目，请选择以下方式之一：
    echo.
    echo 方式 1: 使用 Android Studio
    echo   1. 打开 Android Studio
    echo   2. File ^> New ^> New Project
    echo   3. 选择 "Empty Activity"
    echo   4. 项目名称: HuanHuanApp
    echo   5. Package name: com.huanhuanapp
    echo   6. 语言: Java
    echo   7. Minimum SDK: API 21
    echo   8. 创建后将生成的 android 目录复制到此项目
    echo.
    echo 方式 2: 使用 React Native CLI（需要完整环境）
    echo   npx react-native init TempProject --version 0.74.1
    echo   然后复制 android 目录到此项目
    echo.
    pause
    exit /b 1
)
echo ✅ Android 项目已存在
echo.

REM 构建 APK
echo [5/5] 开始构建 APK...
echo.
cd android

echo 正在清理之前的构建...
call gradlew.bat clean
if %errorlevel% neq 0 (
    echo ⚠️  清理失败，尝试继续构建...
)

echo.
echo 正在构建 Debug 版 APK...
call gradlew.bat assembleDebug

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo   ✅ APK 构建成功！
    echo ========================================
    echo.
    echo APK 位置:
    echo %CD%\app\build\outputs\apk\debug\app-debug.apk
    echo.
    echo 您可以通过以下方式安装：
    echo 1. 直接复制 APK 到手机安装
    echo 2. 使用 ADB: adb install app\build\outputs\apk\debug\app-debug.apk
    echo.
) else (
    echo.
    echo ========================================
    echo   ❌ APK 构建失败
    echo ========================================
    echo.
    echo 请检查错误信息并参考 APK_BUILD_GUIDE.md
    echo.
)

cd ..
pause
