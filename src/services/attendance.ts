import { API_ENDPOINTS } from "#/configs/constants";
import { baseApi } from "#/services/api/baseApi.ts";
import type { Attendance, AttendanceStatus, ID } from "#/types";

const attendanceEndpoint = API_ENDPOINTS.ATTENDANCE;

export const attendanceService = {
  getAll: (
    params?: Record<string, string | number | boolean>,
    signal?: AbortSignal,
  ) => baseApi.getAll<Attendance>(attendanceEndpoint, params, signal),

  getBySession: (sessionId: ID, signal?: AbortSignal) =>
    baseApi.getAll<Attendance>(attendanceEndpoint, { sessionId }, signal),

  saveAttendanceForSession: async (
    sessionId: ID,
    classId: ID,
    records: Array<{ studentId: ID; status: AttendanceStatus }>,
  ): Promise<Attendance[]> => {
    const existing = await attendanceService.getBySession(sessionId);

    const byStudent = new Map<ID, Attendance[]>();

    for (const a of existing) {
      const list = byStudent.get(a.studentId);
      if (list) {
        list.push(a);
      } else {
        byStudent.set(a.studentId, [a]);
      }
    }

    const creates: Array<{ studentId: ID; status: AttendanceStatus }> = [];
    const updates: Array<{ id: ID; status: AttendanceStatus }> = [];
    const deleteIds: ID[] = [];

    for (const record of records) {
      const list = byStudent.get(record.studentId);
      if (list && list.length > 0) {
        const [keep, ...extras] = list;
        if (keep) {
          updates.push({ id: keep.id, status: record.status });
          for (const extra of extras) {
            deleteIds.push(extra.id);
          }
        }
      } else {
        creates.push(record);
      }
    }

    const wantedStudentIds = new Set(records.map((r) => r.studentId));

    for (const a of existing) {
      if (!wantedStudentIds.has(a.studentId)) {
        deleteIds.push(a.id);
      }
    }

    const [createSettled, updateSettled, deleteSettled] = await Promise.all([
      Promise.allSettled(
        creates.map((record) =>
          baseApi.create<Attendance>(attendanceEndpoint, {
            sessionId,
            classId,
            studentId: record.studentId,
            status: record.status,
          }),
        ),
      ),
      Promise.allSettled(
        updates.map((update) =>
          baseApi.update<Attendance>(attendanceEndpoint, update.id, {
            status: update.status,
          }),
        ),
      ),
      Promise.allSettled(
        deleteIds.map((id) => baseApi.delete(attendanceEndpoint, id)),
      ),
    ]);

    const results: Attendance[] = [];
    const failures: string[] = [];

    for (let i = 0; i < createSettled.length; i++) {
      const outcome = createSettled[i];
      if (!outcome) continue;
      if (outcome.status === "fulfilled") {
        results.push(outcome.value);
      } else {
        failures.push(`ایجاد رکورد دانش‌آموز ${creates[i]?.studentId ?? ""}`);
      }
    }
    
    for (let i = 0; i < updateSettled.length; i++) {
      const outcome = updateSettled[i];
      if (!outcome) continue;
      if (outcome.status === "fulfilled") {
        results.push(outcome.value);
      } else {
        failures.push(`به‌روزرسانی رکورد ${updates[i]?.id ?? ""}`);
      }
    }

    for (const outcome of deleteSettled) {
      if (outcome.status === "rejected") {
        failures.push("حذف رکورد اضافی/تکراری");
      }
    }

    if (failures.length > 0) {
      throw new Error(
        `ذخیره حضور و غیاب با ${failures.length} خطا مواجه شد: ${failures.join("، ")}`,
      );
    }

    return results;
  },

  delete: (id: ID) => baseApi.delete(attendanceEndpoint, id),

  calculateStudentStats: (attendances: Attendance[]) => {
    const present = attendances.filter((a) => a.status === "present").length;
    const late = attendances.filter((a) => a.status === "late").length;
    const absent = attendances.filter((a) => a.status === "absent").length;
    const total = attendances.length;
    const attended = present + late;
    const percentage = total > 0 ? (attended / total) * 100 : 0;
    return { present, late, absent, total, attended, percentage };
  },
};
