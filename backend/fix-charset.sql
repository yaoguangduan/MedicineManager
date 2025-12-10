-- MySQL 字符集修复脚本
-- 在 MySQL 客户端中执行此脚本

USE mm;

-- 1. 设置当前会话字符集
SET NAMES utf8mb4;

-- 2. 修改数据库字符集
ALTER DATABASE mm CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 3. 修改 users 表字符集
ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 4. 修改 medicine 表字符集（如果存在）
ALTER TABLE medicine CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 5. 修改 record 表字符集（如果存在）
ALTER TABLE record CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 6. 查看修复后的结果
SHOW VARIABLES LIKE 'character%';
SELECT * FROM medicine LIMIT 5;
SELECT * FROM record LIMIT 5;

-- 注意：如果数据已经乱码（显示为 ??），需要重新插入数据
-- 因为 ?? 表示数据在插入时就已经丢失，修改字符集无法恢复

