import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

// 模拟数据
const MOCK_EXCHANGES = [
  {
    id: '1',
    orderNumber: 'EX20250620001',
    myItem: 'iPhone 13 Pro',
    theirItem: 'Switch游戏卡带 x5',
    partner: '阿杰',
    status: 'completed',
    method: 'face_to_face',
    date: '2025-06-20',
  },
  {
    id: '2',
    orderNumber: 'EX20250618002',
    myItem: '汉服一套',
    theirItem: '包包',
    partner: '小美',
    status: 'exchanging',
    method: 'shipping',
    date: '2025-06-18',
  },
  {
    id: '3',
    orderNumber: 'EX20250615003',
    myItem: '旧书包',
    theirItem: '运动鞋',
    partner: '小李',
    status: 'cancelled',
    method: 'face_to_face',
    date: '2025-06-15',
  },
];

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: '待确认', color: '#faad14' },
  confirmed: { label: '已确认', color: '#1890ff' },
  waiting_shipment: { label: '待发货', color: '#1890ff' },
  exchanging: { label: '交换中', color: '#1890ff' },
  completed: { label: '已完成', color: '#52c41a' },
  cancelled: { label: '已取消', color: '#999' },
};

const METHOD_MAP: Record<string, string> = {
  face_to_face: '面交',
  shipping: '快递',
};

const ExchangeRecordsScreen = () => {
  const navigation = useNavigation<any>();
  const [filter, setFilter] = useState('all');

  const filteredExchanges = filter === 'all'
    ? MOCK_EXCHANGES
    : MOCK_EXCHANGES.filter((item) => item.status === filter);

  const handleViewDetail = (orderId: string) => {
    navigation.navigate('ExchangeOrderDetail', { orderId });
  };

  const renderItem = ({ item }: { item: any }) => {
    const statusInfo = STATUS_MAP[item.status];
    return (
      <TouchableOpacity
        style={styles.exchangeCard}
        onPress={() => handleViewDetail(item.id)}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.orderNumber}>{item.orderNumber}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '15' }]}>
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.label}
            </Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.exchangeItems}>
            <View style={styles.itemBox}>
              <Text style={styles.itemLabel}>我的物品</Text>
              <Text style={styles.itemName}>{item.myItem}</Text>
            </View>
            <Text style={styles.exchangeArrow}>=></Text>
            <View style={styles.itemBox}>
              <Text style={styles.itemLabel}>对方物品</Text>
              <Text style={styles.itemName}>{item.theirItem}</Text>
            </View>
          </View>

          <View style={styles.exchangeMeta}>
            <Text style={styles.metaText}>交换对象: {item.partner}</Text>
            <Text style={styles.metaText}>
              交换方式: {METHOD_MAP[item.method]}
            </Text>
            <Text style={styles.metaText}>创建时间: {item.date}</Text>
          </View>
        </View>

        <View style={styles.cardActions}>
          {item.status === 'pending' && (
            <>
              <TouchableOpacity style={[styles.primaryButton, { flex: 1 }]}>
                <Text style={styles.primaryButtonText}>接受</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.secondaryButton, { flex: 1 }]}>
                <Text style={styles.secondaryButtonText}>拒绝</Text>
              </TouchableOpacity>
            </>
          )}
          {item.status === 'confirmed' && (
            <TouchableOpacity style={[styles.primaryButton, { width: '100%' }]}>
              <Text style={styles.primaryButtonText}>确认交换方式</Text>
            </TouchableOpacity>
          )}
          {item.status === 'completed' && (
            <TouchableOpacity style={[styles.primaryButton, { width: '100%' }]}>
              <Text style={styles.primaryButtonText}>去评价</Text>
            </TouchableOpacity>
          )}
          {(item.status === 'exchanging' || item.status === 'waiting_shipment') && (
            <TouchableOpacity style={[styles.primaryButton, { width: '100%' }]}>
              <Text style={styles.primaryButtonText}>查看详情</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* 筛选标签 */}
      <View style={styles.filters}>
        {[
          { key: 'all', label: '全部' },
          { key: 'pending', label: '待处理' },
          { key: 'exchanging', label: '进行中' },
          { key: 'completed', label: '已完成' },
          { key: 'cancelled', label: '已取消' },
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

      {/* 交换记录列表 */}
      <FlatList
        data={filteredExchanges}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无交换记录</Text>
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
  exchangeCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  orderNumber: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
  },
  cardContent: {
    padding: 12,
  },
  exchangeItems: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemBox: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 14,
    color: '#333',
  },
  exchangeArrow: {
    fontSize: 16,
    color: '#999',
    marginHorizontal: 8,
  },
  exchangeMeta: {
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#666',
  },
  cardActions: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
    gap: 8,
  },
  primaryButton: {
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 6,
  },
  primaryButtonText: {
    fontSize: 14,
    color: '#fff',
  },
  secondaryButton: {
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: '#666',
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

export default ExchangeRecordsScreen;
