import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const CATEGORIES = [
  '数码产品',
  '服饰鞋包',
  '书籍文具',
  '家居用品',
  '运动户外',
  '母婴用品',
  '美妆护肤',
  '其他',
];

const CONDITIONS = [
  { value: 'brand_new', label: '全新' },
  { value: 'like_new', label: '几乎全新' },
  { value: 'slight_used', label: '轻微使用痕迹' },
  { value: 'obvious_used', label: '明显使用痕迹' },
];

const PublishScreen = () => {
  const [images, setImages] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [valueReference, setValueReference] = useState('');
  const [condition, setCondition] = useState('');
  const [exchangePreferences, setExchangePreferences] = useState<string[]>([]);
  const [targetRegion, setTargetRegion] = useState('');

  // 添加图片（模拟）
  const addImage = () => {
    if (images.length >= 9) {
      Alert.alert('提示', '最多上传9张图片');
      return;
    }
    // TODO: 调用图片选择器
    setImages([...images, 'https://via.placeholder.com/200']);
  };

  // 删除图片
  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  // 切换交换偏好
  const togglePreference = (pref: string) => {
    if (exchangePreferences.includes(pref)) {
      setExchangePreferences(exchangePreferences.filter((p) => p !== pref));
    } else {
      setExchangePreferences([...exchangePreferences, pref]);
    }
  };

  // 提交发布
  const handleSubmit = () => {
    // 验证
    if (images.length === 0) {
      Alert.alert('提示', '请至少上传一张图片');
      return;
    }
    if (!name || name.length < 2 || name.length > 30) {
      Alert.alert('提示', '物品名称长度应为2-30个字符');
      return;
    }
    if (!category) {
      Alert.alert('提示', '请选择物品分类');
      return;
    }
    if (!description || description.length < 10 || description.length > 500) {
      Alert.alert('提示', '物品描述长度应为10-500个字符');
      return;
    }
    if (exchangePreferences.length === 0) {
      Alert.alert('提示', '请至少选择一个交换偏好');
      return;
    }

    // TODO: 调用发布API
    Alert.alert('提示', '发布成功，等待审核', [
      {
        text: '确定',
        onPress: () => {
          // 清空表单
          setImages([]);
          setName('');
          setCategory('');
          setDescription('');
          setValueReference('');
          setCondition('');
          setExchangePreferences([]);
          setTargetRegion('');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* 图片上传 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>物品图片</Text>
        <Text style={styles.sectionHint}>最多9张，第一张为封面</Text>
        <View style={styles.imageGrid}>
          {images.map((img, index) => (
            <View key={index} style={styles.imageItem}>
              <Image source={{ uri: img }} style={styles.imagePreview} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => removeImage(index)}
              >
                <Icon name="close-circle" size={20} color="#ff4d4f" />
              </TouchableOpacity>
            </View>
          ))}
          {images.length < 9 && (
            <TouchableOpacity style={styles.addImageButton} onPress={addImage}>
              <Icon name="camera-outline" size={32} color="#999" />
              <Text style={styles.addImageText}>添加图片</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 物品名称 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>物品名称</Text>
        <TextInput
          style={styles.input}
          placeholder="请输入物品名称（2-30字）"
          value={name}
          onChangeText={setName}
          maxLength={30}
        />
      </View>

      {/* 物品分类 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>物品分类</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryItem,
                category === cat && styles.categoryItemActive,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 物品描述 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>物品描述</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="详细描述物品的品牌、型号、使用情况等（10-500字）"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={6}
          maxLength={500}
        />
        <Text style={styles.charCount}>{description.length}/500</Text>
      </View>

      {/* 价值参考 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>价值参考（选填）</Text>
        <TextInput
          style={styles.input}
          placeholder="请输入参考价格（元）"
          value={valueReference}
          onChangeText={setValueReference}
          keyboardType="number-pad"
        />
      </View>

      {/* 新旧程度 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>新旧程度（选填）</Text>
        <View style={styles.conditionGrid}>
          {CONDITIONS.map((cond) => (
            <TouchableOpacity
              key={cond.value}
              style={[
                styles.conditionItem,
                condition === cond.value && styles.conditionItemActive,
              ]}
              onPress={() => setCondition(cond.value)}
            >
              <Text
                style={[
                  styles.conditionText,
                  condition === cond.value && styles.conditionTextActive,
                ]}
              >
                {cond.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 交换偏好 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>希望交换的物品类型</Text>
        <Text style={styles.sectionHint}>至少选择1个</Text>
        <View style={styles.preferenceGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.preferenceItem,
                exchangePreferences.includes(cat) && styles.preferenceItemActive,
              ]}
              onPress={() => togglePreference(cat)}
            >
              <Text
                style={[
                  styles.preferenceText,
                  exchangePreferences.includes(cat) && styles.preferenceTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 目标地区 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>目标地区（选填）</Text>
        <TextInput
          style={styles.input}
          placeholder="例如：北京市朝阳区"
          value={targetRegion}
          onChangeText={setTargetRegion}
        />
      </View>

      {/* 提交按钮 */}
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>发布物品</Text>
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
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 8,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  imageItem: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  addImageButton: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    backgroundColor: '#fafafa',
  },
  addImageText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  categoryItemActive: {
    borderColor: '#1890ff',
    backgroundColor: '#e6f7ff',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
  },
  categoryTextActive: {
    color: '#1890ff',
  },
  conditionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  conditionItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  conditionItemActive: {
    borderColor: '#1890ff',
    backgroundColor: '#e6f7ff',
  },
  conditionText: {
    fontSize: 14,
    color: '#666',
  },
  conditionTextActive: {
    color: '#1890ff',
  },
  preferenceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preferenceItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  preferenceItemActive: {
    borderColor: '#1890ff',
    backgroundColor: '#e6f7ff',
  },
  preferenceText: {
    fontSize: 14,
    color: '#666',
  },
  preferenceTextActive: {
    color: '#1890ff',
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
});

export default PublishScreen;
