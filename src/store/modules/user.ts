/**
 * 用户状态管理
 */
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { User } from "@/api/auth";
import * as authApi from "@/api/auth";
import { showFailToast, showSuccessToast } from "vant";
import "vant/es/toast/style";

const TOKEN_KEY = "auth_token";
const USER_KEY = "user_info";

export const useUserStore = defineStore("user", () => {
  // 状态
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<User | null>(null);

  // 计算属性
  const isLoggedIn = computed(() => !!token.value && !!user.value);

  // 从 localStorage 恢复用户信息
  const restoreUser = () => {
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedUser) {
      try {
        user.value = JSON.parse(storedUser);
      } catch (error) {
        console.error("恢复用户信息失败:", error);
        localStorage.removeItem(USER_KEY);
      }
    }
  };

  // 保存 token 和用户信息
  const saveAuth = (authToken: string, userData: User) => {
    token.value = authToken;
    user.value = userData;
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  };

  // 清除认证信息
  const clearAuth = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  // 登录
  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password });
      saveAuth(response.token, response.user);
      showSuccessToast(response.message || "登录成功");
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || "登录失败";
      showFailToast(message);
      return false;
    }
  };

  // 注册
  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await authApi.register({ email, password, name });
      saveAuth(response.token, response.user);
      showSuccessToast(response.message || "注册成功");
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || "注册失败";
      showFailToast(message);
      return false;
    }
  };

  // 登出
  const logout = () => {
    clearAuth();
    showSuccessToast("已退出登录");
  };

  // 获取当前用户信息
  const fetchCurrentUser = async () => {
    try {
      const response = await authApi.getCurrentUser();
      user.value = response.user;
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));
      return true;
    } catch (error) {
      console.error("获取用户信息失败:", error);
      clearAuth();
      return false;
    }
  };

  // 更新用户信息
  const updateProfile = async (
    updates: Partial<Pick<User, "name" | "email">>
  ) => {
    try {
      const response = await authApi.updateProfile(updates);
      user.value = response.user;
      localStorage.setItem(USER_KEY, JSON.stringify(response.user));
      showSuccessToast(response.message || "更新成功");
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || "更新失败";
      showFailToast(message);
      return false;
    }
  };

  // 修改密码
  const updatePassword = async (oldPassword: string, newPassword: string) => {
    try {
      const response = await authApi.updatePassword(oldPassword, newPassword);
      showSuccessToast(response.message || "密码修改成功");
      return true;
    } catch (error: any) {
      const message = error.response?.data?.error || "密码修改失败";
      showFailToast(message);
      return false;
    }
  };

  // 初始化时恢复用户信息
  restoreUser();

  return {
    token,
    user,
    isLoggedIn,
    login,
    register,
    logout,
    fetchCurrentUser,
    updateProfile,
    updatePassword,
    clearAuth
  };
});
