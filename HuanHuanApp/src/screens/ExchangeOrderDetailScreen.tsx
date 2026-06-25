import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import {
  getExchangeOrderDetail,
  confirmExchangeMethod,
  confirmShipment,
  confirmReceipt,
  cancelExchangeOrder,
  getOrderStatusText,
  getMethodText,
} from '../services/exchangeOrderService';

const ExchangeOrderDetailScreen = ({ route }: any) => {
  const navigation = useNavigation<any>();
  const { orderId } = route.params;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUserA, setIsUserA] = useState(true); // 当前用户是否是发起方

  useEffect(() => {
    loadOrderDetail();
  }, []);

  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      const result = await getExchangeOrderDetail(orderId);
      if (result.data) {
        setOrder(result.data);
        // TODO: 从 Supabase Auth 获取当前用户ID，判断是否是user_a
        setIsUserA(true);
      } else if (result.error) {
        Alert.alert('错误', result.error);
      }
    } catch (error) {
      Alert.alert('错误', '加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmMethod = async () => {
    // 选择交换方式
    Alert.prompt(
      '确认交换方式',
      '请选择交换方式（1-面交，2-快递）',
      [
        {
          text: '线下面交',
          onPress: async () => {
            Alert.prompt(
              '约定地点',
              '请输入面交地点',
              async (location) => {
                if (!location) return;
                Alert.prompt(
                  '约定时间',
                  '请输入面交时间（如：2025-06-25 14:00）',
                  async (time) => {
                    const result = await confirmExchangeMethod(
                      orderId,
                      'face_to_face',
                      location,
                      time
                    );
                    if (result.success) {
                      Alert.alert('成功', '交换方式已确认');
                      loadOrderDetail();
                    } else {
                      Alert.alert('失败', result.error);
                    }
                  }
                );
              }
            );
          },
        },
        {
          text: '快递寄出',
          onPress: async () => {
            const result = await confirmExchangeMethod(
              orderId,
              'shipping'
            );
            if (result.success) {
              Alert.alert('成功', '请各自准备发货');
              loadOrderDetail();
            } else {
              Alert.alert('失败', result.error);
            }
          },
        },
        { text: '取消', style: 'cancel' },
      ]
    );
  };

  const handleConfirmShipment = async () => {
    Alert.alert('确认发货', '确认你已经将物品寄出？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确认',
        onPress: async () => {
          const result = await confirmShipment(orderId, isUserA);
          if (result.success) {
            Alert.alert('成功', '已确认发货');
            loadOrderDetail();
          } else {
            Alert.alert('失败', result.error);
          }
        },
      },
    ]);
  };

  const handleConfirmReceipt = async () => {
    Alert.alert('确认收货', '确认已经收到对方物品？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确认',
        onPress: async () => {
          const result = await confirmReceipt(orderId, isUserA);
          if (result.success) {
            Alert.alert('成功', '交换完成！快去评价对方吧~');
            loadOrderDetail();
          } else {
            Alert.alert('失败', result.error);
          }
        },
      },
    ]);
  };

  const handleCancel = async () => {
    Alert.prompt(
      '取消交换',
      '请输入取消原因',
      async (reason) => {
        if (!reason) {
          Alert.alert('提示', '请输入取消原因');
          return;
        }
        const result = await cancelExchangeOrder(orderId, reason);
        if (result.success) {
          Alert.alert('已取消');
          loadOrderDetail();
        } else {
          Alert.alert('失败', result.error);
        }
      }
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.container}>
        <Text>加载失败</Text>
      </View>
    );
  }

  const statusColorMap: Record<string, string> = {
    pending: '#faad14',
    confirmed: '#1890ff',
    waiting_shipment: '#1890ff',
    exchanging: '#1890ff',
    completed: '#52c41a',
    cancelled: '#999',
  };

  return (
    <ScrollView style={styles.container}>
      {/* 状态卡片 */}
      <View style={styles.statusCard}>
        <View style={[styles.statusBadge, { backgroundColor: statusColorMap[order.status] + '20' }]}>
          <Text style={[styles.statusText, { color: statusColorMap[order.status] }]}>
            {getOrderStatusText(order.status)}
          </Text>
        </View>
        <Text style={styles.orderNumber}>{order.order_number}</Text>
        <Text style={styles.createTime}>
          创建时间: {new Date(order.created_at).toLocaleString()}
        </Text>
      </View>

      {/* 交换物品信息 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>交换物品</Text>

        <View style={styles.exchangeBox}>
          <View style={styles.exchangeItem}>
            <Text style={styles.exchangeLabel}>
              {order.user_a?.nickname || '发起方'} 提供
            </Text>
            <View style={styles.itemInfo}>
              <Icon name="cube" size={20} color="#1890ff" />
              <Text style={styles.itemName} numberOfLines={1}>
                {order.item_a?.name || '物品'}
              </Text>
            </View>
          </View>

          <View style={styles.exchangeArrow}>
            <Icon name="arrow-down" size={24} color="#999" />
          </View>

          <View style={styles.exchangeItem}>
            <Text style={styles.exchangeLabel}>
              {order.user_b?.nickname || '接收方'} 提供
            </Text>
            <View style={styles.itemInfo}>
              <Icon name="cube" size={20} color="#52c41a" />
              <Text style={styles.itemName} numberOfLines={1}>
                {order.item_b?.name || '物品'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 交换方式 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>交换方式</Text>
        <View style={styles.methodBox}>
          <Icon name="swap-horizontal" size={20} color="#666" />
          <Text style={styles.methodText}>{getMethodText(order.method)}</Text>
        </View>

        {order.method === 'face_to_face' && order.meeting_location && (
          <View style={styles.meetingInfo}>
            <Text style={styles.meetingLabel}>约定地点</Text>
            <Text style={styles.meetingValue}>{order.meeting_location}</Text>
            {order.meeting_time && (
              <>
                <Text style={styles.meetingLabel}>约定时间</Text>
                <Text style={styles.meetingValue}>
                  {new Date(order.meeting_time).toLocaleString()}
                </Text>
              </>
            )}
          </View>
        )}
      </View>

      {/* 交换进度 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>交换进度</Text>
        <View style={styles.progressList}>
          {order.method === 'shipping' && (
            <>
              <View style={styles.progressItem}>
                <Icon
                  name={order.shipped_by_a ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={order.shipped_by_a ? '#52c41a' : '#ccc'}
                />
                <Text style={styles.progressText}>
                  {order.user_a?.nickname} {order.shipped_by_a ? '已发货' : '待发货'}
                </Text>
              </View>
              <View style={styles.progressItem}>
                <Icon
                  name={order.shipped_by_b ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={order.shipped_by_b ? '#52c41a' : '#ccc'}
                />
                <Text style={styles.progressText}>
                  {order.user_b?.nickname} {order.shipped_by_b ? '已发货' : '待发货'}
                </Text>
              </View>
            </>
          )}
          <View style={styles.progressItem}>
            <Icon
              name={order.confirmed_by_a ? 'checkmark-circle' : 'ellipse-outline'}
              size={20}
              color={order.confirmed_by_a ? '#52c41a' : '#ccc'}
            />
            <Text style={styles.progressText}>
              {order.user_a?.nickname} {order.confirmed_by_a ? '已确认' : '待确认'}
            </Text>
          </View>
          <View style={styles.progressItem}>
            <Icon
              name={order.confirmed_by_b ? 'checkmark-circle' : 'ellipse-outline'}
              size={20}
              color={order.confirmed_by_b ? '#52c41a' : '#ccc'}
            />
            <Text style={styles.progressText}>
              {order.user_b?.nickname} {order.confirmed_by_b ? '已确认' : '待确认'}
            </Text>
          </View>
        </View>
      </View>

      {/* 操作按钮区域 */}
      <View style={styles.actionSection}>
        {/* 已完成状态 - 显示评价按钮 */}
        {order.status === 'completed' && (
          <TouchableOpacity
            style={styles.reviewButton}
            onPress={() => {
              const partnerId = isUserA ? order.user_b_id : order.user_a_id;
              const partnerName = isUserA ? order.user_b?.nickname : order.user_a?.nickname;
              navigation.navigate('Review', {
                exchangeOrderId: order.id,
                partnerName,
                partnerId,
              });
            }}
          >
            <Icon name="star" size={20} color="#fff" />
            <Text style={styles.reviewButtonText}>评价对方</Text>
          </TouchableOpacity>
        )}

        {/* 待确认状态 */}
        {order.status === 'pending' && isUserA && (
          <TouchableOpacity style={styles.primaryButton} onPress={handleConfirmMethod}>
            <Text style={styles.primaryButtonText}>确认交换方式</Text>
          </TouchableOpacity>
        )}

        {/* 待发货状态 */}
        {order.status === 'waiting_shipment' && order.method === 'shipping' && (
          <TouchableOpacity style={styles.primaryButton} onPress={handleConfirmShipment}>
            <Text style={styles.primaryButtonText}>我已完成发货</Text>
          </TouchableOpacity>
        )}

        {/* 交换中/待确认收货 */}
        {(order.status === 'exchanging' || order.status === 'confirmed') && !order[`confirmed_by_${isUserA ? 'a' : 'b'}`] && (
          <TouchableOpacity style={styles.successButton} onPress={handleConfirmReceipt}>
            <Text style={styles.successButtonText}>确认收到物品</Text>
          </TouchableOpacity>
        )}

        {/* 取消按钮（未完成状态都可取消） */}
        {['pending', 'confirmed', 'waiting_shipment', 'exchanging'].includes(order.status) && (
          <TouchableOpacity style={styles.dangerButton} onPress={handleCancel}>
            <Text style={styles.dangerButtonText}>取消交换</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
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
  statusCard: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderNumber: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  createTime: {
    fontSize: 12,
    color: '#999',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  exchangeBox: {
    gap: 12,
  },
  exchangeItem: {
    gap: 8,
  },
  exchangeLabel: {
    fontSize: 13,
    color: '#999',
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  itemName: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  exchangeArrow: {
    alignItems: 'center',
  },
  methodBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  methodText: {
    fontSize: 15,
    color: '#333',
  },
  meetingInfo: {
    marginTop: 12,
    gap: 8,
  },
  meetingLabel: {
    fontSize: 13,
    color: '#999',
  },
  meetingValue: {
    fontSize: 14,
    color: '#333',
  },
  progressList: {
    gap: 12,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  actionSection: {
    padding: 16,
    gap: 12,
  },
  primaryButton: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  successButton: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#52c41a',
    borderRadius: 8,
  },
  successButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  reviewButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#faad14',
    borderRadius: 8,
    gap: 8,
  },
  reviewButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  dangerButton: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff4d4f',
    borderRadius: 8,
  },
  dangerButtonText: {
    fontSize: 16,
    color: '#ff4d4f',
  },
});

export default ExchangeOrderDetailScreen;
