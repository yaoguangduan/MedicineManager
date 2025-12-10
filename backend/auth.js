// 用户认证工具
import { sign, verify } from "hono/jwt";

// JWT 密钥（生产环境应该使用环境变量）
const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = 7 * 24 * 60 * 60; // 7 天（秒）

// 使用 Bun 内置的密码哈希功能
export async function hashPassword(password) {
  return await Bun.password.hash(password, {
    algorithm: "bcrypt",
    cost: 10
  });
}

// 验证密码
export async function verifyPassword(password, hash) {
  return await Bun.password.verify(password, hash);
}

// 生成 JWT token
export async function generateToken(payload) {
  const exp = Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN;
  return await sign(
    {
      ...payload,
      exp
    },
    JWT_SECRET
  );
}

// 验证 JWT token
export async function verifyToken(token) {
  try {
    const payload = await verify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}

// 从请求头中提取 token
export function extractToken(c) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}

// 认证中间件
export async function authMiddleware(c, next) {
  const token = extractToken(c);

  if (!token) {
    return c.json({ error: "未提供认证令牌" }, 401);
  }

  const payload = await verifyToken(token);

  if (!payload) {
    return c.json({ error: "无效或过期的令牌" }, 401);
  }

  // 将用户信息附加到上下文
  c.set("user", payload);
  await next();
}

// 可选的认证中间件（允许未登录用户访问）
export async function optionalAuthMiddleware(c, next) {
  const token = extractToken(c);

  if (token) {
    const payload = await verifyToken(token);
    if (payload) {
      c.set("user", payload);
    }
  }

  await next();
}
