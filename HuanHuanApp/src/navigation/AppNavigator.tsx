import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';

// 导入屏幕组件（稍后创建）
import HomeScreen from '../screens/HomeScreen';
import MessageScreen from '../screens/MessageScreen';
import PublishScreen from '../screens/PublishScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ItemDetailScreen from '../screens/ItemDetailScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MyItemsScreen from '../screens/MyItemsScreen';
import ExchangeRecordsScreen from '../screens/ExchangeRecordsScreen';
import ExchangeOrderDetailScreen from '../screens/ExchangeOrderDetailScreen';
import ReviewScreen from '../screens/ReviewScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 底部 Tab 导航
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Messages':
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
              break;
            case 'Publish':
              iconName = focused ? 'add-circle' : 'add-circle-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#1890ff',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首页' }} />
      <Tab.Screen name="Messages" component={MessageScreen} options={{ title: '消息' }} />
      <Tab.Screen
        name="Publish"
        component={PublishScreen}
        options={{ title: '发布' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: '我的' }} />
    </Tab.Navigator>
  );
};

// 主导航栈
const AppNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { color: '#333' },
      }}
    >
      {/* 认证相关 */}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: '注册' }}
      />

      {/* 主界面 */}
      <Stack.Screen
        name="Main"
        component={TabNavigator}
        options={{ headerShown: false }}
      />

      {/* 详情页 */}
      <Stack.Screen
        name="ItemDetail"
        component={ItemDetailScreen}
        options={{ title: '物品详情' }}
      />
      <Stack.Screen
        name="MyItems"
        component={MyItemsScreen}
        options={{ title: '我的物品' }}
      />
      <Stack.Screen
        name="ExchangeRecords"
        component={ExchangeRecordsScreen}
        options={{ title: '交换记录' }}
      />
      <Stack.Screen
        name="ExchangeOrderDetail"
        component={ExchangeOrderDetailScreen}
        options={{ title: '交换单详情' }}
      />
      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{ title: '评价' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
