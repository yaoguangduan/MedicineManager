// 测试 MySQL 连接
import mysql from "mysql2/promise";

const dbConfig = {
    host: "114.55.118.115",
    port: 3306,
    user: "root",
    password: "dtdyq",
    waitForConnections: true,
    connectionLimit: 10,
};

async function testConnection() {
    console.log("🔍 测试 MySQL 连接...");
    console.log("配置:", {
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: "***",
    });

    try {
        // 1. 测试服务器连接
        console.log("\n1️⃣ 连接到 MySQL 服务器...");
        const pool = mysql.createPool(dbConfig);
        const connection = await pool.getConnection();
        console.log("✅ MySQL 服务器连接成功！");

        // 2. 创建数据库
        console.log("\n2️⃣ 创建数据库 mm...");
        await connection.query(
            `CREATE DATABASE IF NOT EXISTS mm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
        console.log("✅ 数据库 mm 已创建/已存在");

        // 3. 选择数据库
        console.log("\n3️⃣ 切换到数据库 mm...");
        await connection.query("USE mm");
        console.log("✅ 已切换到数据库 mm");

        // 4. 创建测试表
        console.log("\n4️⃣ 创建测试表...");
        await connection.query(`
            CREATE TABLE IF NOT EXISTS test_table (
                id INT AUTO_INCREMENT PRIMARY KEY,
                message VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("✅ 测试表已创建");

        // 5. 插入测试数据
        console.log("\n5️⃣ 插入测试数据...");
        const [result] = await connection.query(
            "INSERT INTO test_table (message) VALUES (?)",
            ["测试连接成功！"]
        );
        console.log("✅ 测试数据已插入，ID:", result.insertId);

        // 6. 查询测试数据
        console.log("\n6️⃣ 查询测试数据...");
        const [rows] = await connection.query("SELECT * FROM test_table LIMIT 1");
        console.log("✅ 查询成功:", rows[0]);

        // 7. 删除测试表
        console.log("\n7️⃣ 清理测试表...");
        await connection.query("DROP TABLE test_table");
        console.log("✅ 测试表已删除");

        await connection.release();
        await pool.end();

        console.log("\n🎉 所有测试通过！MySQL 连接完全正常！");
    } catch (error) {
        console.error("\n❌ 测试失败:", error.message);
        console.error("错误详情:", error);
        process.exit(1);
    }
}

testConnection();

