import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getUserItems, createExchangeIntent } from '../services/exchangeService';
import type { Item } from '../types';

interface ExchangeIntentModalProps {
  visible: boolean;
  targetItemId: string;
  targetItemName: string;
  targetUserId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const ExchangeIntentModal: React.FC<ExchangeIntentModalProps> = ({
  visible,
  targetItemId,
  targetItemName,
  targetUserId,
  onClose,
  onSuccess,
}) => {
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      loadMyItems();
    }
  }, [visible]);

  const loadMyItems = async () => {
    setLoading(true);
    try {
      // TODO: 从 Supabase Auth 获取当前用户ID
      // 这里暂时使用模拟数据
      const mockItems: Item[] = [
        {
          id: 'my_item_1',
          user_id: 'current_user',
          name: 'Switch OLED 主机',
          images: ['https://via.placeholder.com/200'],
          category_id: 'cat1',
          exchange_preferences: [],
          status: 'active',
          description: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: 'my_item_2',
          user_id: 'current_user',
          name: 'AirPods Pro 2',
          images: ['https://via.placeholder.com/200'],
          category_id: 'cat2',
          exchange_preferences: [],
          status: 'active',
          description: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: 'my_item_3',
          user_id: 'current_user',
          name: 'Kindle Paperwhite',
          images: ['https://via.placeholder.com/200'],
          category_id: 'cat3',
          exchange_preferences: [],
          status: 'active',
          description: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
      setMyItems(mockItems);
    } catch (error) {
      Alert.alert('错误', '加载物品列表失败');
    } finally {
      setLoading(false);
    }
  };

  const toggleItemSelection = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(selectedItems.filter((id) => id !== itemId));
    } else {
      setSelectedItems([...selectedItems, itemId]);
    }
  };

  const handleSubmit = async () => {
    if (selectedItems.length === 0) {
      Alert.alert('提示', '请至少选择一个用于交换的物品');
      return;
    }

    if (message.length > 100) {
      Alert.alert('提示', '留言不能超过100字');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createExchangeIntent({
        itemId: targetItemId,
        offeredItemIds: selectedItems,
        message: message.trim(),
        toUserId: targetUserId,
      });

      if (result.success) {
        Alert.alert('成功', '交换意向已发送', [
          {
            text: '确定',
            onPress: () => {
              onSuccess();
              onClose();
            },
          },
        ]);
      } else {
        Alert.alert('失败', result.error || '发起失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const renderItem = ({ item }: { item: Item }) => {
    const isSelected = selectedItems.includes(item.id);
    return (
      <TouchableOpacity
        style={[styles.itemCard, isSelected && styles.itemCardSelected]}
        onPress={() => toggleItemSelection(item.id)}
      >
        <Image source={{ uri: item.images[0] }} style={styles.itemImage} />
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
        </View>
        <View style={styles.checkBox}>
          <Icon
            name={isSelected ? 'checkbox' : 'square-outline'}
            size={24}
            color={isSelected ? '#1890ff' : '#999'}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* 头部 */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>我想交换</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* 目标物品信息 */}
          <View style={styles.targetSection}>
            <Text style={styles.sectionLabel}>想要交换的物品</Text>
            <View style={styles.targetItem}>
              <Icon name="cube" size={20} color="#1890ff" />
              <Text style={styles.targetItemName}>{targetItemName}</Text>
            </View>
          </View>

          {/* 选择我的物品 */}
          <View style={styles.myItemsSection}>
            <Text style={styles.sectionLabel}>
              选择你的物品用于交换
              <Text style={styles.hint}>（可多选）</Text>
            </Text>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1890ff" />
              </View>
            ) : myItems.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>你还没有发布任何物品</Text>
                <Text style={styles.emptyHint}>先去发布物品吧~</Text>
              </View>
            ) : (
              <FlatList
                data={myItems}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                style={styles.itemsList}
              />
            )}
          </View>

          {/* 留言 */}
          <View style={styles.messageSection}>
            <Text style={styles.sectionLabel}>
              附加留言（选填）
              <Text style={styles.charCount}>{message.length}/100</Text>
            </Text>
            <TextInput
              style={styles.messageInput}
              placeholder="可以说明一下交换原因、期望的交换方式等..."
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={3}
              maxLength={100}
            />
          </View>

          {/* 底部按钮 */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={submitting}
            >
              <Text style={styles.cancelButtonText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.submitButtonText}>
                {submitting ? '发送中...' : '发送意向'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  targetSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  sectionLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  targetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  targetItemName: {
    fontSize: 15,
    color: '#333',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  myItemsSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 12,
    color: '#ccc',
  },
  itemsList: {
    maxHeight: 200,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 8,
  },
  itemCardSelected: {
    borderColor: '#1890ff',
    backgroundColor: '#e6f7ff',
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 14,
    color: '#333',
  },
  checkBox: {
    width: 32,
    alignItems: 'center',
  },
  messageSection: {
    padding: 16,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    backgroundColor: '#f9f9f9',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  submitButton: {
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 8,
  },
  submitButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
});

export default ExchangeIntentModal;
