// 使用 MySQL 数据库
import mysql from "mysql2/promise";
import { v4 as uuidv4 } from "uuid";

// MySQL 连接配置
const dbConfig = {
  host: "114.55.118.115",
  port: 3306,
  user: "root",
  password: "dtdyq",
  database: "mm",
  charset: "utf8mb4",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
};

// 创建连接池‘no'
let pool;

// 获取数据库连接
async function getConnection() {
  if (!pool) {
    // 首先连接到 MySQL 服务器（不指定数据库）
    const tempPool = mysql.createPool({
      ...dbConfig,
      database: undefined,
    });

    try {
      // 检查并创建数据库
      const conn = await tempPool.getConnection();
      await conn.query(
        `CREATE DATABASE IF NOT EXISTS mm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      console.log("✅ 数据库 mm 已就绪");
      await conn.release();
    } catch (error) {
      console.error("❌ 创建数据库失败:", error.message);
      throw error;
    } finally {
      await tempPool.end();
    }

    // 创建正式连接池（指定数据库）
    pool = mysql.createPool(dbConfig);
    console.log("✅ MySQL 连接池已创建");
  }
  return pool;
}

// 导出连接池以供其他模块使用
export const db = {
  async query(sql, params = []) {
    const connection = await getConnection();
    return connection.query(sql, params);
  },
  async execute(sql, params = []) {
    const connection = await getConnection();
    return connection.execute(sql, params);
  },
};

// 存储已创建的表
const createdTables = new Set();

// 初始化数据库
export async function initDB() {
  try {
    const connection = await getConnection();

    // 创建用户表
    await connection.query(`
            CREATE TABLE IF NOT EXISTS users
            (
                id        VARCHAR(36) PRIMARY KEY,
                email     VARCHAR(255) UNIQUE NOT NULL,
                password  VARCHAR(255) NOT NULL,
                name      VARCHAR(100) NOT NULL,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME DEFAULT NULL,
                INDEX idx_users_email (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

    // 检查是否已存在root用户
    const [rows] = await connection.query(
      "SELECT id FROM users WHERE name = ?",
      ["root"]
    );

    if (rows.length === 0) {
      // 插入默认root用户（密码明文存储）
      const rootId = uuidv4();
      const now = new Date();

      await connection.query(
        `INSERT INTO users (id, email, password, name, createdAt)
                 VALUES (?, ?, ?, ?, ?)`,
        [rootId, "root@root.com", "root_pass", "root", now]
      );

      console.log(
        "✅ 默认root用户已创建 (email: root@root.com, password: root_pass)"
      );
    }

    console.log("✅ 数据库初始化完成");
  } catch (error) {
    console.error("❌ 数据库初始化失败:", error.message);
    throw error;
  }
}

// 确保表存在
async function ensureTable(resource) {
  const tableName = resource.toLowerCase();

  if (createdTables.has(tableName)) {
    return;
  }

  const connection = await getConnection();

  // 创建通用表结构（带用户 ID 字段以支持多租户）
  await connection.query(`
        CREATE TABLE IF NOT EXISTS ${tableName}
        (
            id        VARCHAR(36) PRIMARY KEY,
            userId    VARCHAR(36) NOT NULL,
            data      TEXT NOT NULL,
            createdAt DATETIME NOT NULL,
            updatedAt DATETIME DEFAULT NULL,
            INDEX idx_${tableName}_userId (userId)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

  createdTables.add(tableName);
}

// 数据库操作封装
export const dbOps = {
  // 获取列表（按用户过滤，支持限制数量）
  async getList(resource, userId, limit = null) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();

    let sql = `SELECT * FROM ${tableName} WHERE userId = ? ORDER BY createdAt DESC`;
    const params = [userId];

    if (limit) {
      sql += ` LIMIT ?`;
      params.push(parseInt(limit, 10));
    }

    const connection = await getConnection();
    const [rows] = await connection.query(sql, params);

    return rows.map(row => ({
      id: row.id,
      ...JSON.parse(row.data),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  },

  // 根据 ID 获取（验证用户权限）
  async getById(resource, id, userId) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();

    const connection = await getConnection();
    const [rows] = await connection.query(
      `SELECT * FROM ${tableName} WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    if (rows.length === 0) {
      throw new Error(`${resource} with id ${id} not found`);
    }

    const row = rows[0];
    return {
      id: row.id,
      ...JSON.parse(row.data),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  },

  // 根据名称获取（按用户过滤）
  async getByName(resource, name, userId) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();

    const connection = await getConnection();
    const [rows] = await connection.query(
      `SELECT * FROM ${tableName} WHERE userId = ?`,
      [userId]
    );

    return rows
      .map(row => ({
        id: row.id,
        ...JSON.parse(row.data),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }))
      .filter(item => item.name === name);
  },

  // 创建新记录（关联用户）
  async create(resource, data, userId) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();
    const id = data.id || crypto.randomUUID();
    const createdAt = new Date();

    // 分离 id, createdAt, updatedAt, userId，其余数据存储为 JSON
    const {
      id: _,
      createdAt: __,
      updatedAt: ___,
      userId: ____,
      ...restData
    } = data;

    const connection = await getConnection();
    await connection.query(
      `INSERT INTO ${tableName} (id, userId, data, createdAt)
             VALUES (?, ?, ?, ?)`,
      [id, userId, JSON.stringify(restData), createdAt]
    );

    return {
      id,
      ...restData,
      createdAt,
    };
  },

  // 更新记录（验证用户权限）
  async update(resource, data, userId) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();
    const updatedAt = new Date();

    // 先检查记录是否存在且属于该用户
    const connection = await getConnection();
    const [exists] = await connection.query(
      `SELECT id FROM ${tableName} WHERE id = ? AND userId = ?`,
      [data.id, userId]
    );

    if (exists.length === 0) {
      throw new Error(`${resource} with id ${data.id} not found`);
    }

    // 分离 id, createdAt, updatedAt, userId，其余数据存储为 JSON
    const { id, createdAt, updatedAt: _, userId: __, ...restData } = data;

    await connection.query(
      `UPDATE ${tableName}
             SET data = ?,
                 updatedAt = ?
             WHERE id = ?
               AND userId = ?`,
      [JSON.stringify(restData), updatedAt, id, userId]
    );

    return this.getById(resource, id, userId);
  },

  // 删除记录（验证用户权限）
  async delete(resource, id, userId) {
    await ensureTable(resource);
    const tableName = resource.toLowerCase();

    // 先获取要删除的记录（会验证权限）
    const item = await this.getById(resource, id, userId);

    const connection = await getConnection();
    await connection.query(
      `DELETE FROM ${tableName}
             WHERE id = ?
               AND userId = ?`,
      [id, userId]
    );

    return item;
  },
};

// 用户操作封装
export const userOps = {
  // 创建用户
  async create(email, password, name) {
    const id = crypto.randomUUID();
    const createdAt = new Date();

    try {
      const connection = await getConnection();
      await connection.query(
        `INSERT INTO users (id, email, password, name, createdAt)
                 VALUES (?, ?, ?, ?, ?)`,
        [id, email.toLowerCase(), password, name, createdAt]
      );

      return {
        id,
        email: email.toLowerCase(),
        name,
        createdAt,
      };
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        throw new Error("该邮箱已被注册");
      }
      throw error;
    }
  },

  // 根据邮箱获取用户
  async getByEmail(email) {
    const connection = await getConnection();
    const [rows] = await connection.query(
      `SELECT * FROM users WHERE email = ?`,
      [email.toLowerCase()]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  // 根据 ID 获取用户
  async getById(id) {
    const connection = await getConnection();
    const [rows] = await connection.query(
      `SELECT * FROM users WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      throw new Error("用户不存在");
    }

    // 不返回密码
    const { password, ...userWithoutPassword } = rows[0];
    return userWithoutPassword;
  },

  // 更新用户信息
  async update(id, updates) {
    const updatedAt = new Date();
    const allowedUpdates = ["name", "email"];
    const sets = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        sets.push(`${key} = ?`);
        values.push(key === "email" ? value.toLowerCase() : value);
      }
    }

    if (sets.length === 0) {
      throw new Error("没有可更新的字段");
    }

    sets.push("updatedAt = ?");
    values.push(updatedAt, id);

    try {
      const connection = await getConnection();
      await connection.query(
        `UPDATE users
                 SET ${sets.join(", ")}
                 WHERE id = ?`,
        values
      );

      return this.getById(id);
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        throw new Error("该邮箱已被使用");
      }
      throw error;
    }
  },

  // 更新密码
  async updatePassword(id, newPassword) {
    const updatedAt = new Date();
    const connection = await getConnection();
    await connection.query(
      `UPDATE users
             SET password = ?,
                 updatedAt = ?
             WHERE id = ?`,
      [newPassword, updatedAt, id]
    );
  },
};
