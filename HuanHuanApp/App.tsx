import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { initializeDatabase } from './src/services/database';

const App = () => {
  const [isDbReady, setIsDbReady] = React.useState(false);
  const [dbError, setDbError] = React.useState<string | null>(null);

  useEffect(() => {
    // 初始化数据库
    initializeDatabase()
      .then(() => {
        console.log('✅ 数据库初始化成功');
        setIsDbReady(true);
      })
      .catch((error) => {
        console.error('❌ 数据库初始化失败:', error);
        setDbError('数据库初始化失败，请重启应用');
      });
  }, []);

  // 数据库加载中显示加载界面
  if (!isDbReady && !dbError) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
        <Text style={styles.loadingText}>正在初始化...</Text>
      </View>
    );
  }

  // 数据库加载失败显示错误信息
  if (dbError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{dbError}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ff4d4f',
    textAlign: 'center',
  },
});

export default App;
