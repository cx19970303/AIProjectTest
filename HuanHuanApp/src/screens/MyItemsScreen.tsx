import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

// 模拟数据
const MOCK_ITEMS = [
  {
    id: '1',
    name: 'iPhone 13 Pro 256G',
    images: ['https://via.placeholder.com/200'],
    status: 'active',
    created_at: '2025-06-20',
  },
  {
    id: '2',
    name: 'Switch游戏卡带 x5',
    images: ['https://via.placeholder.com/200'],
    status: 'exchanging',
    created_at: '2025-06-18',
  },
  {
    id: '3',
    name: '旧书包',
    images: ['https://via.placeholder.com/200'],
    status: 'inactive',
    created_at: '2025-06-15',
  },
];

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  active: { label: '已上架', color: '#52c41a' },
  pending_review: { label: '待审核', color: '#faad14' },
  exchanging: { label: '交换中', color: '#1890ff' },
  inactive: { label: '已下架', color: '#999' },
  exchanged: { label: '已交换', color: '#999' },
};

const MyItemsScreen = () => {
  const [filter, setFilter] = useState('all');

  const filteredItems = filter === 'all'
    ? MOCK_ITEMS
    : MOCK_ITEMS.filter((item) => item.status === filter);

  const renderItem = ({ item }: { item: any }) => {
    const statusInfo = STATUS_MAP[item.status];
    return (
      <View style={styles.itemCard}>
        <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
        <View style={styles.itemContent}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemTime}>{item.created_at}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '15' }]}>
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.label}
            </Text>
          </View>
        </View>
        <View style={styles.itemActions}>
          {item.status === 'active' && (
            <>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>编辑</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={[styles.actionButtonText, { color: '#ff4d4f' }]}>
                  下架
                </Text>
              </TouchableOpacity>
            </>
          )}
          {item.status === 'inactive' && (
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>重新上架</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* 筛选标签 */}
      <View style={styles.filters}>
        {[
          { key: 'all', label: '全部' },
          { key: 'pending_review', label: '待审核' },
          { key: 'active', label: '已上架' },
          { key: 'exchanging', label: '交换中' },
          { key: 'inactive', label: '已下架' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.filterTab, filter === tab.key && styles.filterTabActive]}
            onPress={() => setFilter(tab.key)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === tab.key && styles.filterTabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 物品列表 */}
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无物品</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filters: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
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
    padding: 12,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  itemImage: {
    width: 100,
    height: 100,
  },
  itemContent: {
    flex: 1,
    padding: 12,
  },
  itemName: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
  },
  itemTime: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
  },
  itemActions: {
    justifyContent: 'center',
    paddingRight: 12,
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#1890ff',
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});

export default MyItemsScreen;
