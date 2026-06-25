import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

// 模拟数据
const MOCK_ITEMS = [
  {
    id: '1',
    name: 'iPhone 13 Pro 256G',
    images: ['https://via.placeholder.com/300'],
    value_reference: 6000,
    exchange_preferences: ['数码产品', '游戏设备'],
    user: {
      nickname: '阿杰',
      avatar: 'https://via.placeholder.com/50',
      credit_score: 85,
    },
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: '汉服一套 M码',
    images: ['https://via.placeholder.com/300'],
    value_reference: 500,
    exchange_preferences: ['服饰', '配饰'],
    user: {
      nickname: '小闲',
      avatar: 'https://via.placeholder.com/50',
      credit_score: 72,
    },
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Switch游戏卡带 x5',
    images: ['https://via.placeholder.com/300'],
    value_reference: 1000,
    exchange_preferences: ['数码产品', '书籍'],
    user: {
      nickname: '玩家小明',
      avatar: 'https://via.placeholder.com/50',
      credit_score: 90,
    },
    created_at: new Date().toISOString(),
  },
];

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const [items, setItems] = useState(MOCK_ITEMS);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟加载数据
    setTimeout(() => setLoading(false), 1000);
  }, []);

  // 下拉刷新
  const onRefresh = () => {
    setRefreshing(true);
    // TODO: 重新获取数据
    setTimeout(() => setRefreshing(false), 1500);
  };

  // 渲染物品卡片
  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ItemDetail', { itemId: item.id })}
    >
      <Image source={{ uri: item.images[0] }} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.cardValue}>
          价值参考: ¥{item.value_reference}
        </Text>
        <View style={styles.tagsContainer}>
          {item.exchange_preferences.map((tag: string, index: number) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.userRow}>
          <Image source={{ uri: item.user.avatar }} style={styles.userAvatar} />
          <Text style={styles.userName}>{item.user.nickname}</Text>
          <View style={styles.creditBadge}>
            <Text style={styles.creditText}>
              {item.user.credit_score >= 90 ? '🥇' :
               item.user.credit_score >= 75 ? '🥈' : '🥉'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 搜索栏 */}
      <View style={styles.searchBar}>
        <View style={styles.searchInput}>
          <Icon name="search" size={20} color="#999" />
          <Text style={styles.searchPlaceholder}>搜索物品...</Text>
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Icon name="options" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* 筛选标签 */}
      <View style={styles.filterTabs}>
        <TouchableOpacity style={[styles.filterTab, styles.filterTabActive]}>
          <Text style={styles.filterTabTextActive}>全部</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterTab}>
          <Text style={styles.filterTabText}>数码产品</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterTab}>
          <Text style={styles.filterTabText}>服饰鞋包</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterTab}>
          <Text style={styles.filterTabText}>同城</Text>
        </TouchableOpacity>
      </View>

      {/* 物品列表 */}
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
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
  },
  searchBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 40,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    gap: 8,
  },
  searchPlaceholder: {
    color: '#999',
    fontSize: 14,
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  filterTabActive: {
    backgroundColor: '#1890ff',
  },
  filterTabText: {
    fontSize: 13,
    color: '#666',
  },
  filterTabTextActive: {
    fontSize: 13,
    color: '#fff',
  },
  listContent: {
    padding: 8,
  },
  card: {
    flex: 1,
    margin: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  cardValue: {
    fontSize: 12,
    color: '#ff4d4f',
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#e6f7ff',
    borderRadius: 4,
  },
  tagText: {
    fontSize: 10,
    color: '#1890ff',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  userName: {
    fontSize: 11,
    color: '#999',
    flex: 1,
  },
  creditBadge: {
    fontSize: 12,
  },
  creditText: {
    fontSize: 12,
  },
});

export default HomeScreen;
