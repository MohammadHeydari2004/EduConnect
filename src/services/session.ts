import { API_ENDPOINTS } from "#/configs/constants";
import { baseApi } from "#/services/api/baseApi.ts";
import type { Attendance, ID, Session, SessionFormValues } from "#/types";

const endpoint = API_ENDPOINTS.SESSIONS;

export const sessionService = {
  getAll: (
    params?: Record<string, string | number | boolean>,
    signal?: AbortSignal,
  ) => baseApi.getAll<Session>(endpoint, params, signal),
  getByClass: (classId: ID, signal?: AbortSignal) =>
    baseApi.getAll<Session>(endpoint, { classId }, signal),

  create: (data: SessionFormValues) =>
    baseApi.create<Session>(endpoint, {
      ...data,
      createdAt: new Date().toISOString(),
    }),

  update: (id: ID, data: Partial<SessionFormValues>) =>
    baseApi.update<Session>(endpoint, id, {
      ...data,
      updatedAt: new Date().toISOString(),
    }),

  delete: async (id: ID) => {
    const attendances = await baseApi.getAll<Attendance>(
      API_ENDPOINTS.ATTENDANCE,
      { sessionId: id },
    );
    await Promise.all(
      attendances.map((a) => baseApi.delete(API_ENDPOINTS.ATTENDANCE, a.id)),
    );
    return baseApi.delete(endpoint, id);
  },
};
