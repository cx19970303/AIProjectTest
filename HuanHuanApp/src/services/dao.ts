import { executeQuery, generateId } from './database';

/**
 * 用户数据访问对象
 */
export class ProfileDAO {
  /**
   * 创建用户
   */
  static async create(profile: {
    id: string;
    phone?: string;
    nickname: string;
    avatar?: string;
    gender?: 'male' | 'female';
    region?: string;
    bio?: string;
  }): Promise<void> {
    await executeQuery(
      `INSERT INTO profiles (id, phone, nickname, avatar, gender, region, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profile.id, profile.phone, profile.nickname, profile.avatar, profile.gender, profile.region, profile.bio]
    );
  }

  /**
   * 根据 ID 查询用户
   */
  static async findById(id: string): Promise<any> {
    const result = await executeQuery(
      'SELECT * FROM profiles WHERE id = ?',
      [id]
    );
    return result.rows.length > 0 ? result.rows.item(0) : null;
  }

  /**
   * 根据手机号查询用户
   */
  static async findByPhone(phone: string): Promise<any> {
    const result = await executeQuery(
      'SELECT * FROM profiles WHERE phone = ?',
      [phone]
    );
    return result.rows.length > 0 ? result.rows.item(0) : null;
  }

  /**
   * 更新用户资料
   */
  static async update(id: string, updates: Partial<{
    nickname: string;
    avatar: string;
    gender: 'male' | 'female';
    region: string;
    bio: string;
  }>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.nickname !== undefined) {
      fields.push('nickname = ?');
      values.push(updates.nickname);
    }
    if (updates.avatar !== undefined) {
      fields.push('avatar = ?');
      values.push(updates.avatar);
    }
    if (updates.gender !== undefined) {
      fields.push('gender = ?');
      values.push(updates.gender);
    }
    if (updates.region !== undefined) {
      fields.push('region = ?');
      values.push(updates.region);
    }
    if (updates.bio !== undefined) {
      fields.push('bio = ?');
      values.push(updates.bio);
    }

    fields.push("updated_at = datetime('now')");
    values.push(id);

    await executeQuery(
      `UPDATE profiles SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  /**
   * 更新信用分
   */
  static async updateCreditScore(id: string, score: number): Promise<void> {
    await executeQuery(
      'UPDATE profiles SET credit_score = ?, updated_at = datetime(\'now\') WHERE id = ?',
      [score, id]
    );
  }
}

/**
 * 物品数据访问对象
 */
export class ItemDAO {
  /**
   * 创建物品
   */
  static async create(item: {
    id: string;
    user_id: string;
    name: string;
    description: string;
    category_id: string;
    images: string[];
    value_reference?: number;
    condition?: 'brand_new' | 'like_new' | 'slight_used' | 'obvious_used';
    exchange_preferences?: string[];
    target_region?: string;
    status?: string;
  }): Promise<void> {
    await executeQuery(
      `INSERT INTO items (id, user_id, name, description, category_id, images, 
       value_reference, condition, exchange_preferences, target_region, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.user_id,
        item.name,
        item.description,
        item.category_id,
        JSON.stringify(item.images),
        item.value_reference,
        item.condition,
        item.exchange_preferences ? JSON.stringify(item.exchange_preferences) : null,
        item.target_region,
        item.status || 'pending_review'
      ]
    );
  }

  /**
   * 根据 ID 查询物品
   */
  static async findById(id: string): Promise<any> {
    const result = await executeQuery(
      `SELECT i.*, p.nickname as user_nickname, p.avatar as user_avatar, 
       p.credit_score as user_credit_score, c.name as category_name
       FROM items i
       LEFT JOIN profiles p ON i.user_id = p.id
       LEFT JOIN categories c ON i.category_id = c.id
       WHERE i.id = ?`,
      [id]
    );
    
    if (result.rows.length === 0) return null;
    
    const item = result.rows.item(0);
    // 解析 JSON 字段
    item.images = JSON.parse(item.images);
    if (item.exchange_preferences) {
      item.exchange_preferences = JSON.parse(item.exchange_preferences);
    }
    return item;
  }

  /**
   * 查询用户的物品
   */
  static async findByUserId(userId: string, status?: string): Promise<any[]> {
    let sql = `SELECT i.*, c.name as category_name FROM items i
               LEFT JOIN categories c ON i.category_id = c.id
               WHERE i.user_id = ?`;
    const params: any[] = [userId];

    if (status) {
      sql += ' AND i.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY i.created_at DESC';

    const result = await executeQuery(sql, params);
    const items = [];
    for (let i = 0; i < result.rows.length; i++) {
      const item = result.rows.item(i);
      item.images = JSON.parse(item.images);
      if (item.exchange_preferences) {
        item.exchange_preferences = JSON.parse(item.exchange_preferences);
      }
      items.push(item);
    }
    return items;
  }

  /**
   * 查询活跃物品列表
   */
  static async findActiveItems(categoryId?: string, limit: number = 20): Promise<any[]> {
    let sql = `SELECT i.*, p.nickname as user_nickname, p.avatar as user_avatar,
               p.credit_score as user_credit_score, c.name as category_name
               FROM items i
               LEFT JOIN profiles p ON i.user_id = p.id
               LEFT JOIN categories c ON i.category_id = c.id
               WHERE i.status = 'active'`;
    const params: any[] = [];

    if (categoryId) {
      sql += ' AND i.category_id = ?';
      params.push(categoryId);
    }

    sql += ' ORDER BY i.created_at DESC LIMIT ?';
    params.push(limit);

    const result = await executeQuery(sql, params);
    const items = [];
    for (let i = 0; i < result.rows.length; i++) {
      const item = result.rows.item(i);
      item.images = JSON.parse(item.images);
      if (item.exchange_preferences) {
        item.exchange_preferences = JSON.parse(item.exchange_preferences);
      }
      items.push(item);
    }
    return items;
  }

  /**
   * 更新物品状态
   */
  static async updateStatus(id: string, status: string): Promise<void> {
    await executeQuery(
      "UPDATE items SET status = ?, updated_at = datetime('now') WHERE id = ?",
      [status, id]
    );
  }

  /**
   * 更新物品信息
   */
  static async update(id: string, updates: Partial<{
    name: string;
    description: string;
    category_id: string;
    images: string[];
    value_reference: number;
    condition: string;
    exchange_preferences: string[];
    target_region: string;
  }>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.category_id !== undefined) {
      fields.push('category_id = ?');
      values.push(updates.category_id);
    }
    if (updates.images !== undefined) {
      fields.push('images = ?');
      values.push(JSON.stringify(updates.images));
    }
    if (updates.value_reference !== undefined) {
      fields.push('value_reference = ?');
      values.push(updates.value_reference);
    }
    if (updates.condition !== undefined) {
      fields.push('condition = ?');
      values.push(updates.condition);
    }
    if (updates.exchange_preferences !== undefined) {
      fields.push('exchange_preferences = ?');
      values.push(JSON.stringify(updates.exchange_preferences));
    }
    if (updates.target_region !== undefined) {
      fields.push('target_region = ?');
      values.push(updates.target_region);
    }

    fields.push("updated_at = datetime('now')");
    values.push(id);

    await executeQuery(
      `UPDATE items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  /**
   * 删除物品
   */
  static async delete(id: string): Promise<void> {
    await executeQuery('DELETE FROM items WHERE id = ?', [id]);
  }
}

/**
 * 分类数据访问对象
 */
export class CategoryDAO {
  /**
   * 获取所有分类
   */
  static async findAll(): Promise<any[]> {
    const result = await executeQuery(
      'SELECT * FROM categories ORDER BY id'
    );
    const categories = [];
    for (let i = 0; i < result.rows.length; i++) {
      categories.push(result.rows.item(i));
    }
    return categories;
  }

  /**
   * 获取一级分类
   */
  static async findParentCategories(): Promise<any[]> {
    const result = await executeQuery(
      'SELECT * FROM categories WHERE parent_id IS NULL ORDER BY id'
    );
    const categories = [];
    for (let i = 0; i < result.rows.length; i++) {
      categories.push(result.rows.item(i));
    }
    return categories;
  }

  /**
   * 获取子分类
   */
  static async findChildCategories(parentId: string): Promise<any[]> {
    const result = await executeQuery(
      'SELECT * FROM categories WHERE parent_id = ? ORDER BY id',
      [parentId]
    );
    const categories = [];
    for (let i = 0; i < result.rows.length; i++) {
      categories.push(result.rows.item(i));
    }
    return categories;
  }
}
