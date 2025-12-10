-- 检查 MySQL 字符集设置

-- 1. 查看服务器字符集
SHOW VARIABLES LIKE 'character%';

-- 2. 查看数据库字符集
SELECT schema_name, default_character_set_name, default_collation_name 
FROM information_schema.schemata 
WHERE schema_name = 'mm';

-- 3. 查看表字符集
SELECT table_name, table_collation 
FROM information_schema.tables 
WHERE table_schema = 'mm';

-- 4. 查看列字符集
SELECT table_name, column_name, character_set_name, collation_name
FROM information_schema.columns 
WHERE table_schema = 'mm' AND character_set_name IS NOT NULL;

