import { request } from "@/utils/http";
import { Medicine } from "@/api/types";

/**
 * 通用资源 API 封装
 * 支持对任意资源进行 CRUD 操作
 */

// 资源 API 基础路径
const API_BASE = "/api";

/**
 * 资源 API 类
 * @example
 * const medicineApi = new ResourceAPI('Medicine');
 * const medicines = await medicineApi.getList();
 * const medicine = await medicineApi.getById('some-id');
 */
export class ResourceAPI<T = any> {
  private resourceName: string;

  constructor(resourceName: string) {
    this.resourceName = resourceName;
  }

  /**
   * 获取资源列表
   * @returns Promise<T[]>
   */
  async getList(): Promise<T[]> {
    const response = await request.post(
      `${API_BASE}/get${this.resourceName}List`
    );
    return response as any; // 拦截器已经返回了 data
  }

  /**
   * 获取最近的资源列表（限制数量）
   * @param limit 数量限制
   * @returns Promise<T[]>
   */
  async getRecent(limit: number = 100): Promise<T[]> {
    const response = await request.post(
      `${API_BASE}/get${this.resourceName}List`,
      { limit }
    );
    return response as any;
  }

  /**
   * 根据ID获取单个资源
   * @param id 资源ID
   * @returns Promise<T>
   */
  async getById(id: string): Promise<T> {
    const response = await request.post(
      `${API_BASE}/get${this.resourceName}ById`,
      { id }
    );
    return response as any; // 拦截器已经返回了 data
  }

  /**
   * 根据名称获取资源列表
   * @param name 资源名称
   * @returns Promise<T[]>
   */
  async getByName(name: string): Promise<T[]> {
    const response = await request.post(
      `${API_BASE}/get${this.resourceName}ByName`,
      { name }
    );
    return response as any; // 拦截器已经返回了 data
  }

  /**
   * 创建新资源
   * @param data 资源数据
   * @returns Promise<T>
   */
  async create(data: Partial<T>): Promise<T> {
    const response = await request.post(
      `${API_BASE}/new${this.resourceName}`,
      data
    );
    return response as any; // 拦截器已经返回了 data
  }

  /**
   * 更新资源
   * @param data 包含id的资源数据
   * @returns Promise<T>
   */
  async update(data: Partial<T> & { id: string }): Promise<T> {
    const response = await request.post(
      `${API_BASE}/update${this.resourceName}`,
      data
    );
    return response as any; // 拦截器已经返回了 data
  }

  /**
   * 删除资源
   * @param id 资源ID
   * @returns Promise<T>
   */
  async delete(id: string): Promise<T> {
    const response = await request.post(
      `${API_BASE}/delete${this.resourceName}`,
      { id }
    );
    return response as any; // 拦截器已经返回了 data
  }
}

/**
 * 创建资源 API 实例的便捷函数
 * @param resourceName 资源名称（首字母大写，如 'Medicine', 'User' 等）
 * @returns ResourceAPI 实例
 * @example
 * const medicineApi = createResourceAPI('Medicine');
 * const userApi = createResourceAPI('User');
 */
export function createResourceAPI<T = any>(
  resourceName: string
): ResourceAPI<T> {
  return new ResourceAPI<T>(resourceName);
}

// 预定义的常用资源 API 实例
export const medicineAPI = createResourceAPI<Medicine>("Medicine");
export const recordAPI = createResourceAPI("Record");
