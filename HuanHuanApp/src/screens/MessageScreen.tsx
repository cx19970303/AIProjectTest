import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ExchangeIntentsScreen from './ExchangeIntentsScreen';

// 模拟消息列表数据
const MOCK_MESSAGES = [
  {
    id: '1',
    itemName: 'iPhone 13 Pro',
    lastMessage: '好的，我们周末可以面交',
    time: '10分钟前',
    unread: 2,
  },
  {
    id: '2',
    itemName: 'Switch游戏卡带',
    lastMessage: '我已经发货了，注意查收',
    time: '2小时前',
    unread: 0,
  },
];

const MessageScreen = () => {
  const [activeTab, setActiveTab] = useState<'intents' | 'messages'>('intents');

  const renderMessageItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.messageItem}>
      <View style={styles.messageContent}>
        <Text style={styles.itemName}>{item.itemName}</Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      <View style={styles.messageMeta}>
        <Text style={styles.time}>{item.time}</Text>
        {item.unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Tab切换 */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'intents' && styles.tabActive]}
          onPress={() => setActiveTab('intents')}
        >
          <Text style={activeTab === 'intents' ? styles.tabTextActive : styles.tabText}>
            交换意向
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'messages' && styles.tabActive]}
          onPress={() => setActiveTab('messages')}
        >
          <Text style={activeTab === 'messages' ? styles.tabTextActive : styles.tabText}>
            交换消息
          </Text>
        </TouchableOpacity>
      </View>

      {/* 内容区域 */}
      {activeTab === 'intents' ? (
        <ExchangeIntentsScreen />
      ) : (
        /* 消息列表 */
        <FlatList
          data={MOCK_MESSAGES}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="chatbubbles-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>暂无消息</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#1890ff',
  },
  tabText: {
    fontSize: 15,
    color: '#666',
  },
  tabTextActive: {
    fontSize: 15,
    color: '#1890ff',
    fontWeight: 'bold',
  },
  listContent: {
    padding: 12,
  },
  messageItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  messageContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
  },
  messageMeta: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  unreadBadge: {
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ff4d4f',
    borderRadius: 9,
  },
  unreadText: {
    fontSize: 11,
    color: '#fff',
    paddingHorizontal: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 16,
  },
});

export default MessageScreen;
