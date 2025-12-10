-- 重置数据库并使用正确的字符集
-- ⚠️ 警告：此脚本会删除所有现有数据！

USE mm;

-- 1. 设置当前会话字符集
SET NAMES utf8mb4;

-- 2. 删除所有表（保留结构会重建）
DROP TABLE IF EXISTS medicine;
DROP TABLE IF EXISTS record;
DROP TABLE IF EXISTS users;

-- 3. 确保数据库使用正确字符集
ALTER DATABASE mm CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 4. 重新创建 users 表（使用 utf8mb4）
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME DEFAULT NULL,
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. 插入 root 用户
INSERT INTO users (id, email, password, name, createdAt)
VALUES (
    UUID(),
    'root@root.com',
    'root_pass',
    'root',
    NOW()
);

-- 6. 验证字符集
SHOW CREATE TABLE users;
SELECT * FROM users;

-- 7. 测试中文插入（如果需要手动测试）
-- INSERT INTO users (id, email, password, name, createdAt)
-- VALUES (UUID(), 'test@test.com', 'test123', '测试用户', NOW());
-- SELECT * FROM users WHERE name = '测试用户';

