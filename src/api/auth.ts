/**
 * 用户认证 API
 */
import { request } from "@/utils/http";

const API_BASE = "/api/auth";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

// 用户注册
export const register = async (
  params: RegisterParams
): Promise<AuthResponse> => {
  const response = await request.post(`${API_BASE}/register`, params);
  return response as any; // 拦截器已经返回了 data，不需要再取 .data
};

// 用户登录
export const login = async (params: LoginParams): Promise<AuthResponse> => {
  const response = await request.post(`${API_BASE}/login`, params);
  return response as any; // 拦截器已经返回了 data，不需要再取 .data
};

// 获取当前用户信息
export const getCurrentUser = async (): Promise<{ user: User }> => {
  const response = await request.get(`${API_BASE}/me`);
  return response as any; // 拦截器已经返回了 data，不需要再取 .data
};

// 更新用户信息
export const updateProfile = async (
  updates: Partial<Pick<User, "name" | "email">>
): Promise<{ message: string; user: User }> => {
  const response = await request.put(`${API_BASE}/profile`, updates);
  return response as any; // 拦截器已经返回了 data，不需要再取 .data
};

// 修改密码
export const updatePassword = async (
  oldPassword: string,
  newPassword: string
): Promise<{ message: string }> => {
  const response = await request.put(`${API_BASE}/password`, {
    oldPassword,
    newPassword
  });
  return response as any; // 拦截器已经返回了 data，不需要再取 .data
};
