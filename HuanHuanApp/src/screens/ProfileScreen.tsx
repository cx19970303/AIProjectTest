import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

// 模拟用户数据
const MOCK_USER = {
  nickname: '小闲',
  avatar: 'https://via.placeholder.com/100',
  credit_score: 72,
  bio: '喜欢换物的城市白领',
  items_count: 5,
  exchanges_count: 12,
};

const ProfileScreen = () => {
  const navigation = useNavigation<any>();

  const getCreditLevel = (score: number) => {
    if (score >= 90) return { label: '极好', icon: '🥇' };
    if (score >= 75) return { label: '良好', icon: '🥈' };
    if (score >= 60) return { label: '一般', icon: '🥉' };
    if (score >= 45) return { label: '较差', icon: '⚠️' };
    return { label: '极差', icon: '❌' };
  };

  const creditInfo = getCreditLevel(MOCK_USER.credit_score);

  return (
    <ScrollView style={styles.container}>
      {/* 个人信息卡片 */}
      <View style={styles.profileCard}>
        <Image source={{ uri: MOCK_USER.avatar }} style={styles.avatar} />
        <View style={styles.profileInfo}>
          <Text style={styles.nickname}>{MOCK_USER.nickname}</Text>
          <Text style={styles.bio}>{MOCK_USER.bio}</Text>
        </View>
        <View style={styles.creditCard}>
          <Text style={styles.creditIcon}>{creditInfo.icon}</Text>
          <Text style={styles.creditScore}>{MOCK_USER.credit_score}</Text>
          <Text style={styles.creditLabel}>{creditInfo.label}</Text>
        </View>
      </View>

      {/* 统计数据 */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{MOCK_USER.items_count}</Text>
          <Text style={styles.statLabel}>发布物品</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{MOCK_USER.exchanges_count}</Text>
          <Text style={styles.statLabel}>完成交换</Text>
        </View>
      </View>

      {/* 功能菜单 */}
      <View style={styles.menuSection}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('MyItems')}
        >
          <View style={styles.menuLeft}>
            <Icon name="cube-outline" size={22} color="#1890ff" />
            <Text style={styles.menuText}>我的物品</Text>
          </View>
          <Icon name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('ExchangeRecords')}
        >
          <View style={styles.menuLeft}>
            <Icon name="swap-horizontal-outline" size={22} color="#1890ff" />
            <Text style={styles.menuText}>交换记录</Text>
          </View>
          <Icon name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      <View style={styles.menuSection}>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Icon name="heart-outline" size={22} color="#1890ff" />
            <Text style={styles.menuText}>我的收藏</Text>
          </View>
          <Icon name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Icon name="settings-outline" size={22} color="#1890ff" />
            <Text style={styles.menuText}>设置</Text>
          </View>
          <Icon name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {/* 退出登录 */}
      <TouchableOpacity style={styles.logoutButton}>
        <Text style={styles.logoutText}>退出登录</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  nickname: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  bio: {
    fontSize: 14,
    color: '#999',
  },
  creditCard: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff7e6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffd591',
  },
  creditIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  creditScore: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fa8c16',
  },
  creditLabel: {
    fontSize: 12,
    color: '#fa8c16',
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#999',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#eee',
  },
  menuSection: {
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#333',
  },
  logoutButton: {
    margin: 16,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff4d4f',
  },
  logoutText: {
    fontSize: 16,
    color: '#ff4d4f',
  },
});

export default ProfileScreen;
