import axiosInstance from "#/services/api/axiosInstance.ts";
import type { DeepPartial, ID } from "#/types";
import type { AxiosRequestConfig } from "axios";

function omitUndefined<T>(data: T): T {
  return Object.fromEntries(
    Object.entries(data as Record<string, unknown>).filter(
      ([, value]) => value !== undefined,
    ),
  ) as T;
}

export const baseApi = {
  getAll: <T>(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
    signal?: AbortSignal,
  ): Promise<T[]> => {
    const config: AxiosRequestConfig = { params };
    if (signal) config.signal = signal;
    return axiosInstance.get<T[]>(endpoint, config).then((res) => res.data);
  },
  getById: <T>(endpoint: string, id: ID): Promise<T> => {
    return axiosInstance.get<T>(`${endpoint}/${id}`).then((res) => res.data);
  },
  create: <T>(endpoint: string, data: Omit<T, "id">): Promise<T> => {
    return axiosInstance
      .post<T>(endpoint, omitUndefined(data))
      .then((res) => res.data);
  },
  update: <T>(endpoint: string, id: ID, data: DeepPartial<T>): Promise<T> => {
    return axiosInstance
      .patch<T>(`${endpoint}/${id}`, omitUndefined(data))
      .then((res) => res.data);
  },
  delete: async (endpoint: string, id: ID): Promise<void> => {
    await axiosInstance.delete(`${endpoint}/${id}`);
  },
};
