import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/bun";
import { db, dbOps, initDB, userOps } from "./db.js";
import { authMiddleware, generateToken } from "./auth.js";

await initDB();
const app = new Hono();

// 启用 CORS
app.use("/*", cors());

// 静态文件服务（生产环境）
// 注意：静态文件路由必须在 API 路由之前，但要排除 /api 路径
app.use("/*", async (c, next) => {
  const path = c.req.path;
  // 如果是 API 请求，跳过静态文件服务
  if (path.startsWith("/api")) {
    return next();
  }
  // 尝试提供静态文件
  return serveStatic({ root: "./backend/static" })(c, next);
});

// 首页路由（SPA 回退）
app.get("/", serveStatic({ path: "./backend/static/index.html" }));

// ========== 用户认证路由（无需登录） ==========

// 用户注册
app.post("/api/auth/register", async c => {
  try {
    const { email, password, name } = await c.req.json();

    // 验证输入
    if (!email || !password || !name) {
      return c.json({ error: "邮箱、密码和名称都是必填项" }, 400);
    }

    if (!password || password.trim() === "") {
      return c.json({ error: "密码不能为空" }, 400);
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: "邮箱格式不正确" }, 400);
    }

    // 不允许使用root名称
    if (name.toLowerCase() === "root") {
      return c.json({ error: "不允许使用root作为用户名" }, 400);
    }

    // 创建用户（密码直接存储）
    const user = await userOps.create(email, password, name);

    // 生成 token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      name: user.name
    });

    return c.json({
      message: "注册成功",
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      token
    });
  } catch (error) {
    return c.json({ error: error.message }, 400);
  }
});

// 用户登录
app.post("/api/auth/login", async c => {
  try {
    const { email, password } = await c.req.json();

    // 验证输入
    if (!email || !password) {
      return c.json({ error: "邮箱和密码都是必填项" }, 400);
    }

    // 查找用户
    const user = await userOps.getByEmail(email);
    if (!user) {
      return c.json({ error: "邮箱或密码错误" }, 401);
    }

    // 验证密码（直接比较）
    if (password !== user.password) {
      return c.json({ error: "邮箱或密码错误" }, 401);
    }

    // 生成 token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      name: user.name
    });

    return c.json({
      message: "登录成功",
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      token
    });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

// 获取当前用户信息
app.get("/api/auth/me", authMiddleware, async c => {
  try {
    const userPayload = c.get("user");
    const user = await userOps.getById(userPayload.userId);
    return c.json({ user });
  } catch (error) {
    return c.json({ error: error.message }, 404);
  }
});

// 更新用户信息
app.put("/api/auth/profile", authMiddleware, async c => {
  try {
    const userPayload = c.get("user");
    const updates = await c.req.json();

    // 不允许修改为root名称
    if (updates.name && updates.name.toLowerCase() === "root") {
      return c.json({ error: "不允许使用root作为用户名" }, 400);
    }

    const user = await userOps.update(userPayload.userId, updates);
    return c.json({
      message: "更新成功",
      user
    });
  } catch (error) {
    return c.json({ error: error.message }, 400);
  }
});

// 修改密码
app.put("/api/auth/password", authMiddleware, async c => {
  try {
    const userPayload = c.get("user");
    const { oldPassword, newPassword } = await c.req.json();

    if (!oldPassword || !newPassword) {
      return c.json({ error: "旧密码和新密码都是必填项" }, 400);
    }

    if (!newPassword || newPassword.trim() === "") {
      return c.json({ error: "新密码不能为空" }, 400);
    }

    // 验证旧密码
    const user = await userOps.getByEmail(userPayload.email);
    if (oldPassword !== user.password) {
      return c.json({ error: "旧密码错误" }, 401);
    }

    // 更新密码（直接存储）
    await userOps.updatePassword(userPayload.userId, newPassword);

    return c.json({ message: "密码修改成功" });
  } catch (error) {
    return c.json({ error: error.message }, 400);
  }
});

// ========== 资源 API 路由（需要登录） ==========
// 解析action，提取操作类型和资源名称
const parseAction = action => {
  // 支持的操作模式：get[Resource]List, get[Resource]ById, get[Resource]ByName, new[Resource], update[Resource], delete[Resource]
  const patterns = [
    { regex: /^get(.+)List$/, type: "getList" },
    { regex: /^get(.+)ById$/, type: "getById" },
    { regex: /^get(.+)ByName$/, type: "getByName" },
    { regex: /^new(.+)$/, type: "new" },
    { regex: /^update(.+)$/, type: "update" },
    { regex: /^delete(.+)$/, type: "delete" }
  ];

  for (const pattern of patterns) {
    const match = action.match(pattern.regex);
    if (match) {
      return {
        type: pattern.type,
        resource: match[1]
      };
    }
  }

  return null;
};

app.post("/api/:action", authMiddleware, async c => {
  const action = c.req.param("action");
  const parsed = parseAction(action);

  if (!parsed) {
    return c.json({ error: `Invalid action: ${action}` }, 400);
  }

  const { type, resource } = parsed;
  const userPayload = c.get("user");
  const userId = userPayload.userId;

  try {
    switch (type) {
      case "getList": {
        const body = await c.req.json().catch(() => ({}));
        const limit = body.limit || null;
        const list = await dbOps.getList(resource, userId, limit);
        return c.json(list);
      }
      case "getById": {
        const body = await c.req.json();
        const result = await dbOps.getById(resource, body.id, userId);
        return c.json(result);
      }
      case "getByName": {
        const body = await c.req.json();
        const result = await dbOps.getByName(resource, body.name, userId);
        return c.json(result);
      }
      case "new": {
        const body = await c.req.json();
        const result = await dbOps.create(resource, body, userId);
        return c.json(result);
      }
      case "update": {
        const body = await c.req.json();
        const result = await dbOps.update(resource, body, userId);
        return c.json(result);
      }
      case "delete": {
        const body = await c.req.json();
        const result = await dbOps.delete(resource, body.id, userId);
        return c.json(result);
      }
      default: {
        return c.json({ error: `Unknown operation: ${type}` }, 400);
      }
    }
  } catch (error) {
    return c.json({ error: error.message }, 404);
  }
});

// ==================== 管理员API ====================

// 获取所有用户列表
app.get("/api/admin/users", async c => {
  try {
    const [users] = await db.query(
      "SELECT id, email, name, createdAt, updatedAt FROM users ORDER BY createdAt DESC"
    );
    return c.json(users);
  } catch (error) {
    console.error("获取用户列表失败:", error);
    return c.json({ error: "获取用户列表失败" }, 500);
  }
});

// 获取指定用户信息（包含密码用于显示）
app.get("/api/admin/users/:userId", async c => {
  try {
    const userId = c.req.param("userId");
    const user = await userOps.getById(userId);
    if (!user) {
      return c.json({ error: "用户不存在" }, 404);
    }
    // 返回完整用户信息（包括密码哈希，虽然不能直接看到明文）
    return c.json(user);
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return c.json({ error: "获取用户信息失败" }, 500);
  }
});

// 获取指定用户的药物列表
app.get("/api/admin/users/:userId/medicines", async c => {
  try {
    const userId = c.req.param("userId");
    const medicines = await dbOps.getList("Medicine", userId);
    return c.json(medicines);
  } catch (error) {
    console.error("获取用户药物列表失败:", error);
    return c.json({ error: "获取用户药物列表失败" }, 500);
  }
});

// 获取指定用户的录入记录列表
app.get("/api/admin/users/:userId/records", async c => {
  try {
    const userId = c.req.param("userId");
    const records = await dbOps.getList("Record", userId);
    return c.json(records);
  } catch (error) {
    console.error("获取用户录入记录失败:", error);
    return c.json({ error: "获取用户录入记录失败" }, 500);
  }
});

// SPA 回退路由：所有非 API 路由返回 index.html（用于 Vue Router history 模式）
app.get("*", async c => {
  const path = c.req.path;
  // API 路由已经在前面处理了，这里只处理前端路由
  if (!path.startsWith("/api")) {
    return serveStatic({ path: "./backend/static/index.html" })(c);
  }
  return c.notFound();
});

// 启动服务器（使用 Bun）
const port = process.env.PORT || 5173;
console.log(`🚀 后端服务器启动在 http://localhost:${port}`);
console.log(`📦 静态文件目录: backend/static`);
console.log(`💡 生产模式: 访问 http://localhost:${port} 查看应用`);

export default {
  port: port,
  fetch: app.fetch
};
