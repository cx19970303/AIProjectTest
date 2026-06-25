import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { submitReview, REVIEW_TAGS } from '../services/reviewService';

interface ReviewScreenProps {
  route: {
    params: {
      exchangeOrderId: string;
      partnerName: string;
      partnerId: string;
    };
  };
  navigation: any;
}

const ReviewScreen: React.FC<ReviewScreenProps> = ({ route, navigation }) => {
  const { exchangeOrderId, partnerName, partnerId } = route.params;
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (selectedTags.length === 0) {
      Alert.alert('提示', '请至少选择一个评价标签');
      return;
    }

    if (comment.length > 200) {
      Alert.alert('提示', '评价不能超过200字');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitReview({
        exchangeOrderId,
        toUserId: partnerId,
        rating,
        tags: selectedTags,
        comment: comment.trim(),
      });

      if (result.success) {
        Alert.alert('成功', '评价提交成功！', [
          {
            text: '确定',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('失败', result.error || '提交失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
          >
            <Icon
              name={star <= rating ? 'star' : 'star-outline'}
              size={40}
              color={star <= rating ? '#faad14' : '#ddd'}
              style={styles.star}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getRatingText = (rating: number): string => {
    const texts = ['非常不满意', '不满意', '一般', '满意', '非常满意'];
    return texts[rating - 1];
  };

  return (
    <ScrollView style={styles.container}>
      {/* 评价对象 */}
      <View style={styles.partnerCard}>
        <Text style={styles.partnerLabel}>评价对象</Text>
        <View style={styles.partnerInfo}>
          <Icon name="person-circle" size={40} color="#1890ff" />
          <Text style={styles.partnerName}>{partnerName}</Text>
        </View>
      </View>

      {/* 评分 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>整体评分</Text>
        {renderStars()}
        <Text style={styles.ratingText}>{getRatingText(rating)}</Text>
      </View>

      {/* 评价标签 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>选择标签</Text>
        <Text style={styles.sectionHint}>（至少选择1个）</Text>
        <View style={styles.tagsContainer}>
          {REVIEW_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, isSelected && styles.tagSelected]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.tagText, isSelected && styles.tagTextSelected]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 文字评价 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>文字评价</Text>
        <Text style={styles.sectionHint}>（选填，200字以内）</Text>
        <TextInput
          style={styles.commentInput}
          placeholder="分享一下这次交换的体验吧..."
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={6}
          maxLength={200}
        />
        <Text style={styles.charCount}>{comment.length}/200</Text>
      </View>

      {/* 提示信息 */}
      <View style={styles.tipSection}>
        <Icon name="information-circle" size={16} color="#999" />
        <Text style={styles.tipText}>
          你的评价和对方的评价互相不可见，请放心评价
        </Text>
      </View>

      {/* 提交按钮 */}
      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitButtonText}>
          {submitting ? '提交中...' : '提交评价'}
        </Text>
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
  partnerCard: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  partnerLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 12,
  },
  partnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 13,
    color: '#999',
    marginBottom: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 16,
  },
  star: {
    marginHorizontal: 4,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 15,
    color: '#faad14',
    marginTop: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  tagSelected: {
    borderColor: '#1890ff',
    backgroundColor: '#e6f7ff',
  },
  tagText: {
    fontSize: 14,
    color: '#666',
  },
  tagTextSelected: {
    color: '#1890ff',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    backgroundColor: '#f9f9f9',
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 8,
  },
  tipSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#999',
  },
  submitButton: {
    margin: 16,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1890ff',
    borderRadius: 8,
  },
  submitButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
});

export default ReviewScreen;
