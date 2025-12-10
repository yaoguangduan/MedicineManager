import { request } from "@/utils/http";

const API_BASE = "/api/admin";

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Medicine {
  id: string;
  name: string;
  price: number;
  desc: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Record {
  id: string;
  patientName: string;
  recordDate: string;
  desc: string;
  medicineList: Array<{
    medicineId: string;
    medicineName: string;
    quantity: number;
  }>;
  createdAt: string;
  updatedAt?: string;
}

// 获取所有用户列表
export const getAllUsers = async (): Promise<User[]> => {
  const response = await request.get(`${API_BASE}/users`);
  return response as any;
};

// 获取指定用户信息
export const getUserById = async (userId: string): Promise<User> => {
  const response = await request.get(`${API_BASE}/users/${userId}`);
  return response as any;
};

// 获取指定用户的药物列表
export const getUserMedicines = async (userId: string): Promise<Medicine[]> => {
  const response = await request.get(`${API_BASE}/users/${userId}/medicines`);
  return response as any;
};

// 获取指定用户的录入记录列表
export const getUserRecords = async (userId: string): Promise<Record[]> => {
  const response = await request.get(`${API_BASE}/users/${userId}/records`);
  return response as any;
};
