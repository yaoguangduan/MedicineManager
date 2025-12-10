#!/bin/bash
# MySQL 字符集快速修复脚本

echo "🔧 开始修复 MySQL 字符集问题..."

# MySQL 连接信息
MYSQL_HOST="114.55.118.115"
MYSQL_PORT="3306"
MYSQL_USER="root"
MYSQL_PASS="dtdyq"
MYSQL_DB="mm"

# 执行修复 SQL
mysql -h $MYSQL_HOST -P $MYSQL_PORT -u $MYSQL_USER -p$MYSQL_PASS --default-character-set=utf8mb4 <<EOF

USE $MYSQL_DB;

-- 设置会话字符集
SET NAMES utf8mb4;

-- 修改数据库字符集
ALTER DATABASE $MYSQL_DB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- 修改表字符集
ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE medicine CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE record CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 显示修复后的字符集
SHOW VARIABLES LIKE 'character%';

-- 测试中文
SELECT '✅ 中文显示测试：你好世界' AS test;

EOF

echo "✅ 修复完成！"
echo ""
echo "⚠️  注意：如果数据已经显示为 ??，需要重新录入数据"
echo "    因为 ?? 表示数据在插入时就已经丢失"

