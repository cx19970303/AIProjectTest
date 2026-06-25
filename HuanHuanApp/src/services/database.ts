import SQLite from 'react-native-sqlite-storage';

// 启用 SQLite 调试
SQLite.enablePromise(true);

const DB_NAME = 'huanhuan.db';
const DB_VERSION = '1.0';
const DB_DISPLAY_NAME = 'HuanHuan Database';
const DB_SIZE = 20 * 1024 * 1024; // 20MB

let database: SQLite.SQLiteDatabase | null = null;

/**
 * 获取数据库实例（单例模式）
 */
export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (database) {
    return database;
  }

  try {
    database = await SQLite.openDatabase(
      DB_NAME,
      DB_VERSION,
      DB_DISPLAY_NAME,
      DB_SIZE
    );
    console.log('✅ 数据库打开成功');
    return database;
  } catch (error) {
    console.error('❌ 数据库打开失败:', error);
    throw error;
  }
};

/**
 * 关闭数据库
 */
export const closeDatabase = async (): Promise<void> => {
  if (database) {
    await database.close();
    database = null;
    console.log('数据库已关闭');
  }
};

/**
 * 执行 SQL 查询
 */
export const executeQuery = async (
  sql: string,
  params: any[] = []
): Promise<SQLite.ResultSet> => {
  const db = await getDatabase();
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        sql,
        params,
        (_, results) => {
          resolve(results);
        },
        (_, error) => {
          console.error('SQL 执行错误:', error, '\nSQL:', sql);
          reject(error);
          return false;
        }
      );
    });
  });
};

/**
 * 初始化数据库表结构
 */
export const initializeDatabase = async (): Promise<void> => {
  const db = await getDatabase();

  try {
    // 启用外键支持
    await new Promise<void>((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql('PRAGMA foreign_keys = ON;', [], () => {
          console.log('✅ 外键支持已启用');
          resolve();
        }, (_, error) => {
          reject(error);
          return false;
        });
      });
    });

    // 创建用户表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        phone TEXT UNIQUE,
        nickname TEXT NOT NULL,
        avatar TEXT,
        gender TEXT CHECK(gender IN ('male', 'female')),
        region TEXT,
        bio TEXT,
        credit_score INTEGER DEFAULT 60 CHECK(credit_score >= 0 AND credit_score <= 100),
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `);

    // 创建物品分类表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        parent_id TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (parent_id) REFERENCES categories(id)
      )
    `);

    // 创建物品表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL CHECK(length(name) >= 2 AND length(name) <= 30),
        description TEXT NOT NULL CHECK(length(description) >= 10 AND length(description) <= 500),
        category_id TEXT NOT NULL,
        images TEXT NOT NULL, -- JSON 数组字符串
        value_reference INTEGER,
        condition TEXT CHECK(condition IN ('brand_new', 'like_new', 'slight_used', 'obvious_used')),
        exchange_preferences TEXT, -- JSON 数组字符串
        target_region TEXT,
        status TEXT DEFAULT 'pending_review' CHECK(status IN ('draft', 'pending_review', 'rejected', 'active', 'inactive', 'exchanging', 'exchanged')),
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      )
    `);

    // 创建交换意向表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS exchange_intents (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL,
        from_user_id TEXT NOT NULL,
        to_user_id TEXT NOT NULL,
        offered_item_ids TEXT NOT NULL, -- JSON 数组字符串
        message TEXT CHECK(length(message) <= 200),
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
        FOREIGN KEY (from_user_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (to_user_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `);

    // 创建交换单表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS exchange_orders (
        id TEXT PRIMARY KEY,
        order_number TEXT UNIQUE NOT NULL,
        intent_id TEXT,
        item_a_id TEXT,
        item_b_id TEXT,
        user_a_id TEXT,
        user_b_id TEXT,
        method TEXT NOT NULL CHECK(method IN ('face_to_face', 'shipping')),
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'waiting_shipment', 'exchanging', 'completed', 'cancelled')),
        meeting_location TEXT,
        meeting_time TEXT,
        shipped_by_a INTEGER DEFAULT 0,
        shipped_by_b INTEGER DEFAULT 0,
        confirmed_by_a INTEGER DEFAULT 0,
        confirmed_by_b INTEGER DEFAULT 0,
        completed_at TEXT,
        cancelled_at TEXT,
        cancel_reason TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (intent_id) REFERENCES exchange_intents(id) ON DELETE SET NULL,
        FOREIGN KEY (item_a_id) REFERENCES items(id) ON DELETE SET NULL,
        FOREIGN KEY (item_b_id) REFERENCES items(id) ON DELETE SET NULL,
        FOREIGN KEY (user_a_id) REFERENCES profiles(id) ON DELETE SET NULL,
        FOREIGN KEY (user_b_id) REFERENCES profiles(id) ON DELETE SET NULL
      )
    `);

    // 创建评价表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        exchange_order_id TEXT NOT NULL,
        from_user_id TEXT NOT NULL,
        to_user_id TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        tags TEXT, -- JSON 数组字符串
        comment TEXT CHECK(length(comment) <= 200),
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(exchange_order_id, from_user_id, to_user_id),
        FOREIGN KEY (exchange_order_id) REFERENCES exchange_orders(id) ON DELETE CASCADE,
        FOREIGN KEY (from_user_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (to_user_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `);

    // 创建聊天消息表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        exchange_order_id TEXT NOT NULL,
        sender_id TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT DEFAULT 'text' CHECK(type IN ('text', 'image', 'location')),
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (exchange_order_id) REFERENCES exchange_orders(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `);

    // 创建投诉表
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        complainant_id TEXT NOT NULL,
        respondent_id TEXT NOT NULL,
        exchange_order_id TEXT,
        reason TEXT NOT NULL,
        evidence_images TEXT, -- JSON 数组字符串
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'resolved', 'rejected')),
        handled_by TEXT,
        handled_at TEXT,
        result TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (complainant_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (respondent_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (exchange_order_id) REFERENCES exchange_orders(id) ON DELETE SET NULL
      )
    `);

    // 创建索引
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_items_status ON items(status)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at DESC)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_intents_item_id ON exchange_intents(item_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_intents_from_user ON exchange_intents(from_user_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_intents_to_user ON exchange_intents(to_user_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_orders_user_a ON exchange_orders(user_a_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_orders_user_b ON exchange_orders(user_b_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_exchange_orders_status ON exchange_orders(status)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_reviews_to_user ON reviews(to_user_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_chat_messages_order ON chat_messages(exchange_order_id)');
    await executeQuery('CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at ASC)');

    // 插入默认分类数据
    await insertDefaultCategories();

    console.log('✅ 数据库初始化完成');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
};

/**
 * 插入默认分类数据
 */
const insertDefaultCategories = async (): Promise<void> => {
  const categories = [
    { id: 'cat_1', name: '数码产品', parent_id: null },
    { id: 'cat_2', name: '服饰鞋包', parent_id: null },
    { id: 'cat_3', name: '书籍文具', parent_id: null },
    { id: 'cat_4', name: '家居用品', parent_id: null },
    { id: 'cat_5', name: '运动户外', parent_id: null },
    { id: 'cat_6', name: '母婴用品', parent_id: null },
    { id: 'cat_7', name: '美妆护肤', parent_id: null },
    { id: 'cat_8', name: '其他', parent_id: null },
    // 二级分类
    { id: 'cat_1_1', name: '手机', parent_id: 'cat_1' },
    { id: 'cat_1_2', name: '电脑', parent_id: 'cat_1' },
    { id: 'cat_1_3', name: '平板', parent_id: 'cat_1' },
    { id: 'cat_1_4', name: '相机', parent_id: 'cat_1' },
    { id: 'cat_1_5', name: '耳机', parent_id: 'cat_1' },
    { id: 'cat_1_6', name: '智能手表', parent_id: 'cat_1' },
    { id: 'cat_2_1', name: '服装', parent_id: 'cat_2' },
    { id: 'cat_2_2', name: '鞋子', parent_id: 'cat_2' },
    { id: 'cat_2_3', name: '包包', parent_id: 'cat_2' },
    { id: 'cat_3_1', name: '图书', parent_id: 'cat_3' },
    { id: 'cat_4_1', name: '家具', parent_id: 'cat_4' },
    { id: 'cat_5_1', name: '运动装备', parent_id: 'cat_5' },
    { id: 'cat_6_1', name: '玩具', parent_id: 'cat_6' },
    { id: 'cat_7_1', name: '护肤品', parent_id: 'cat_7' },
  ];

  for (const cat of categories) {
    try {
      await executeQuery(
        'INSERT OR IGNORE INTO categories (id, name, parent_id) VALUES (?, ?, ?)',
        [cat.id, cat.name, cat.parent_id]
      );
    } catch (error) {
      console.warn('分类插入跳过:', cat.name);
    }
  }
};

/**
 * 生成唯一 ID
 */
export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 生成交换单号
 */
export const generateOrderNumber = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
  return `EX${dateStr}${random}`;
};
