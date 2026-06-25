import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getMyReceivedIntents, acceptExchangeIntent, rejectExchangeIntent } from '../services/exchangeService';
import type { ExchangeIntent } from '../types';

const ExchangeIntentsScreen = () => {
  const [intents, setIntents] = useState<ExchangeIntent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadIntents();
  }, []);

  const loadIntents = async () => {
    try {
      const result = await getMyReceivedIntents();
      if (result.data) {
        setIntents(result.data as any);
      } else if (result.error) {
        Alert.alert('错误', result.error);
      }
    } catch (error) {
      Alert.alert('错误', '加载失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadIntents();
  };

  const handleAccept = async (intentId: string) => {
    Alert.alert('确认接受', '接受后将创建交换单，确定吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: async () => {
          const result = await acceptExchangeIntent(intentId);
          if (result.success) {
            Alert.alert('成功', '已接受交换意向，请在交换记录中查看');
            loadIntents();
          } else {
            Alert.alert('失败', result.error || '操作失败');
          }
        },
      },
    ]);
  };

  const handleReject = async (intentId: string) => {
    Alert.alert('确认拒绝', '确定要拒绝这个交换意向吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '拒绝',
        style: 'destructive',
        onPress: async () => {
          const result = await rejectExchangeIntent(intentId);
          if (result.success) {
            Alert.alert('已拒绝');
            loadIntents();
          } else {
            Alert.alert('失败', result.error || '操作失败');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.intentCard}>
      {/* 头部：发起人信息 */}
      <View style={styles.cardHeader}>
        <View style={styles.userRow}>
          <Image
            source={{ uri: item.from_user?.avatar || 'https://via.placeholder.com/40' }}
            style={styles.userAvatar}
          />
          <View>
            <Text style={styles.userName}>{item.from_user?.nickname || '用户'}</Text>
            <Text style={styles.intentTime}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      {/* 交换物品信息 */}
      <View style={styles.exchangeContent}>
        <View style={styles.exchangeSection}>
          <Text style={styles.exchangeLabel}>想要你的</Text>
          <View style={styles.itemBox}>
            <Icon name="cube" size={16} color="#1890ff" />
            <Text style={styles.itemName} numberOfLines={1}>
              {item.item?.name || '物品'}
            </Text>
          </View>
        </View>

        <View style={styles.arrowDivider}>
          <Icon name="arrow-down" size={20} color="#999" />
        </View>

        <View style={styles.exchangeSection}>
          <Text style={styles.exchangeLabel}>提供给你</Text>
          <View style={styles.offeredItems}>
            {(item.offered_item_ids || []).map((id: string, index: number) => (
              <View key={index} style={styles.offeredItemTag}>
                <Text style={styles.offeredItemText}>物品 {index + 1}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* 留言 */}
      {item.message && item.message.length > 0 && (
        <View style={styles.messageBox}>
          <Text style={styles.messageLabel}>留言</Text>
          <Text style={styles.messageText}>{item.message}</Text>
        </View>
      )}

      {/* 操作按钮 */}
      {item.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={() => handleReject(item.id)}
          >
            <Text style={styles.rejectButtonText}>拒绝</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => handleAccept(item.id)}
          >
            <Text style={styles.acceptButtonText}>接受</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return { backgroundColor: '#fff7e6', borderColor: '#ffd591' };
      case 'accepted':
        return { backgroundColor: '#f6ffed', borderColor: '#b7eb8f' };
      case 'rejected':
        return { backgroundColor: '#fff1f0', borderColor: '#ffccc7' };
      default:
        return { backgroundColor: '#f5f5f5', borderColor: '#ddd' };
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待处理';
      case 'accepted':
        return '已接受';
      case 'rejected':
        return '已拒绝';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={intents}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <View />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="chatbubbles-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>暂无交换意向</Text>
            <Text style={styles.emptyHint}>有人想和你交换时会显示在这里</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 12,
  },
  intentCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  intentTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
  },
  exchangeContent: {
    marginBottom: 12,
  },
  exchangeSection: {
    marginBottom: 12,
  },
  exchangeLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
  },
  itemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
  },
  itemName: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  arrowDivider: {
    alignItems: 'center',
    marginVertical: 4,
  },
  offeredItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  offeredItemTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e6f7ff',
    borderRadius: 16,
  },
  offeredItemText: {
    fontSize: 13,
    color: '#1890ff',
  },
  messageBox: {
    padding: 12,
    backgroundColor: '#fafafa',
    borderRadius: 6,
    marginBottom: 12,
  },
  messageLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  messageText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  acceptButton: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 6,
  },
  acceptButtonText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: 'bold',
  },
  rejectButton: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
  },
  rejectButtonText: {
    fontSize: 15,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    marginTop: 16,
  },
  emptyHint: {
    fontSize: 13,
    color: '#ccc',
    marginTop: 8,
  },
});

export default ExchangeIntentsScreen;
