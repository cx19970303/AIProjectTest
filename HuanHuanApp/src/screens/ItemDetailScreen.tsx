import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ExchangeIntentModal from '../components/ExchangeIntentModal';

// 模拟数据
const MOCK_ITEM = {
  id: '1',
  name: 'iPhone 13 Pro 256G 远峰蓝',
  images: [
    'https://via.placeholder.com/400',
    'https://via.placeholder.com/400',
    'https://via.placeholder.com/400',
  ],
  description: '去年购买的iPhone 13 Pro，使用频率不高，成色很新。因为换了15所以出掉。功能完全正常，无拆无修，电池健康度92%。配件齐全，有原装盒子和充电器。',
  value_reference: 6000,
  condition: 'like_new',
  exchange_preferences: ['数码产品', '游戏设备', '智能手表'],
  target_region: '北京市朝阳区',
  user: {
    id: 'user1',
    nickname: '阿杰',
    avatar: 'https://via.placeholder.com/60',
    credit_score: 85,
    bio: '数码爱好者，经常折腾各种电子产品',
  },
  created_at: '2025-06-20T10:00:00Z',
};

const ItemDetailScreen = ({ route }: any) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showExchangeModal, setShowExchangeModal] = useState(false);

  const handleExchange = () => {
    setShowExchangeModal(true);
  };

  const handleExchangeSuccess = () => {
    // 交换意向发送成功后的处理
    console.log('交换意向发送成功');
  };

  const getConditionText = (condition: string) => {
    const map: Record<string, string> = {
      brand_new: '全新',
      like_new: '几乎全新',
      slight_used: '轻微使用痕迹',
      obvious_used: '明显使用痕迹',
    };
    return map[condition] || condition;
  };

  return (
    <ScrollView style={styles.container}>
      {/* 图片轮播 */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: MOCK_ITEM.images[currentImageIndex] }}
          style={styles.mainImage}
        />
        <View style={styles.imageIndicator}>
          {MOCK_ITEM.images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentImageIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* 基本信息 */}
      <View style={styles.infoSection}>
        <Text style={styles.title}>{MOCK_ITEM.name}</Text>
        <Text style={styles.value}>
          价值参考: ¥{MOCK_ITEM.value_reference}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            成色: {getConditionText(MOCK_ITEM.condition)}
          </Text>
          <Text style={styles.metaText}>地区: {MOCK_ITEM.target_region}</Text>
        </View>
      </View>

      {/* 发布者信息 */}
      <View style={styles.userSection}>
        <View style={styles.userHeader}>
          <Image source={{ uri: MOCK_ITEM.user.avatar }} style={styles.userAvatar} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{MOCK_ITEM.user.nickname}</Text>
            <Text style={styles.userBio}>{MOCK_ITEM.user.bio}</Text>
          </View>
          <View style={styles.creditBadge}>
            <Text style={styles.creditScore}>{MOCK_ITEM.user.credit_score}</Text>
            <Text style={styles.creditLabel}>信用分</Text>
          </View>
        </View>
      </View>

      {/* 物品描述 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>物品描述</Text>
        <Text style={styles.description}>{MOCK_ITEM.description}</Text>
      </View>

      {/* 交换偏好 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>希望交换</Text>
        <View style={styles.preferenceTags}>
          {MOCK_ITEM.exchange_preferences.map((tag, index) => (
            <View key={index} style={styles.preferenceTag}>
              <Text style={styles.preferenceTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 发布时间 */}
      <View style={styles.section}>
        <Text style={styles.publishTime}>
          发布于 {new Date(MOCK_ITEM.created_at).toLocaleDateString()}
        </Text>
      </View>

      {/* 底部操作栏 */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="heart-outline" size={24} color="#666" />
          <Text style={styles.actionButtonText}>收藏</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="share-outline" size={24} color="#666" />
          <Text style={styles.actionButtonText}>分享</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exchangeButton} onPress={handleExchange}>
          <Text style={styles.exchangeButtonText}>我想交换</Text>
        </TouchableOpacity>
      </View>

      {/* 交换意向弹窗 */}
      <ExchangeIntentModal
        visible={showExchangeModal}
        targetItemId={MOCK_ITEM.id}
        targetItemName={MOCK_ITEM.name}
        targetUserId={MOCK_ITEM.user.id}
        onClose={() => setShowExchangeModal(false)}
        onSuccess={handleExchangeSuccess}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  imageContainer: {
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: '#fff',
  },
  infoSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  value: {
    fontSize: 18,
    color: '#ff4d4f',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    fontSize: 14,
    color: '#666',
  },
  userSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userBio: {
    fontSize: 13,
    color: '#999',
  },
  creditBadge: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff7e6',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffd591',
  },
  creditScore: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fa8c16',
  },
  creditLabel: {
    fontSize: 11,
    color: '#fa8c16',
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
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  preferenceTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preferenceTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e6f7ff',
    borderRadius: 16,
  },
  preferenceTagText: {
    fontSize: 13,
    color: '#1890ff',
  },
  publishTime: {
    fontSize: 12,
    color: '#999',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  actionButton: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  exchangeButton: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 8,
  },
  exchangeButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ItemDetailScreen;
