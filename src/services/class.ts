import { API_ENDPOINTS } from "#/configs/constants";
import { baseApi } from "#/services/api/baseApi.ts";
import type { ClassFormValues, ClassItem, ID } from "#/types";

const endpoint = API_ENDPOINTS.CLASSES;

export const classService = {
  getAll: (
    params?: Record<string, string | number | boolean>,
    signal?: AbortSignal,
  ) => baseApi.getAll<ClassItem>(endpoint, params, signal),
  getById: (id: ID) => baseApi.getById<ClassItem>(endpoint, id),

  create: (data: ClassFormValues) =>
    baseApi.create<ClassItem>(endpoint, {
      ...data,
      createdAt: new Date().toISOString(),
    }),

  update: (id: ID, data: Partial<ClassFormValues>) =>
    baseApi.update<ClassItem>(endpoint, id, {
      ...data,
      updatedAt: new Date().toISOString(),
    }),

  delete: (id: ID) => baseApi.delete(endpoint, id),

  setStatus: (id: ID, status: "active" | "inactive") =>
    baseApi.update<ClassItem>(endpoint, id, {
      status,
      updatedAt: new Date().toISOString(),
    }),
};
