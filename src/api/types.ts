/**
 * API 相关的 TypeScript 类型定义
 */

/**
 * 基础资源类型
 * 所有后端返回的资源都包含这些字段
 */
export interface BaseResource {
  id: string;
  createdAt: string;
  updatedAt?: string;
}

/**
 * 药品类型
 */
export interface Medicine extends BaseResource {
  name: string;
  price: number;
  desc?: string;

  [id: string]: any;
}

/**
 * 记录类型
 */
export interface Record extends BaseResource {
  patientName: string;
  recordDate: string;
  desc?: string;
  medicineList: Array<{
    medicineId: string;
    medicineName: string;
    quantity: number;
  }>;

  [key: string]: any;
}

/**
 * API 错误响应
 */
export interface ApiError {
  error: string;
}
