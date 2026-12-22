import { TOAST_MESSAGES } from "#/configs/constants";
import { useAuth } from "#/contexts/AuthContext.ts";
import { useAsyncData } from "#/hooks/useAsyncData.ts";
import { useMapById } from "#/hooks/useMapById.ts";
import { useToast } from "#/hooks/useToast.ts";
import { attendanceService } from "#/services/attendance.ts";
import { classService } from "#/services/class.ts";
import { sessionService } from "#/services/session.ts";
import { userService } from "#/services/user.ts";
import type {
  Attendance,
  AttendanceStatus,
  ClassItem,
  Session,
  User,
} from "#/types";
import { isAdmin, isTeacher, showErrorToast } from "#/utils";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

interface AttendancePageData {
  classes: ClassItem[];
  users: User[];
  sessions: Session[];
  attendances: Attendance[];
}

function fetchAttendancePageData(
  studentId: string | undefined,
  signal?: AbortSignal,
): Promise<AttendancePageData> {
  return Promise.all([
    classService.getAll(undefined, signal),
    studentId
      ? Promise.resolve<User[]>([])
      : userService.getAll(undefined, signal),
    sessionService.getAll(undefined, signal),
    attendanceService.getAll(studentId ? { studentId } : undefined, signal),
  ]).then(([classes, users, sessions, attendances]) => ({
    classes,
    users,
    sessions,
    attendances,
  }));
}

export function useAttendancePage() {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const studentId =
    currentUser?.role === "student" ? currentUser.id : undefined;
  const {
    data: pageData,
    loading,
    error,
    refresh,
  } = useAsyncData<AttendancePageData>({
    fetcher: (signal) => fetchAttendancePageData(studentId, signal),
    deps: [studentId],
    fallbackError: TOAST_MESSAGES.FETCH_ERROR,
  });
  const selectedClassId = searchParams.get("classId") ?? "";
  const selectedSessionId = searchParams.get("sessionId") ?? "";
  const [draftBySession, setDraftBySession] = useState<
    Record<string, Record<string, AttendanceStatus>>
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const isAdminUser = isAdmin(currentUser);
  const isTeacherUser = isTeacher(currentUser);
  const isStudent = currentUser?.role === "student";
  const classes = useMemo(() => pageData?.classes ?? [], [pageData]);
  const users = useMemo(() => pageData?.users ?? [], [pageData]);
  const sessions = useMemo(() => pageData?.sessions ?? [], [pageData]);
  const attendances = useMemo(() => pageData?.attendances ?? [], [pageData]);
  const classMap = useMapById(classes);

  const availableClasses = useMemo(() => {
    if (isAdminUser) return classes;
    if (isTeacherUser)
      return classes.filter((c) => c.teacherId === currentUser?.id);
    return [];
  }, [classes, isAdminUser, isTeacherUser, currentUser]);

  const effectiveClassId = useMemo(() => {
    if (!selectedClassId) return "";
    return availableClasses.some((c) => c.id === selectedClassId)
      ? selectedClassId
      : "";
  }, [selectedClassId, availableClasses]);

  const effectiveSessionId = useMemo(() => {
    if (!effectiveClassId || !selectedSessionId) return "";
    return sessions.some(
      (s) => s.id === selectedSessionId && s.classId === effectiveClassId,
    )
      ? selectedSessionId
      : "";
  }, [selectedSessionId, effectiveClassId, sessions]);

  const sessionAttendances = useMemo(() => {
    if (!effectiveSessionId) return {};
    const map: Record<string, AttendanceStatus> = {};
    for (const a of attendances) {
      if (a.sessionId === effectiveSessionId) {
        map[a.studentId] = a.status;
      }
    }
    return map;
  }, [attendances, effectiveSessionId]);

  const draftAttendanceMap = useMemo(
    () => ({
      ...sessionAttendances,
      ...draftBySession[effectiveSessionId],
    }),
    [sessionAttendances, draftBySession, effectiveSessionId],
  );

  const availableSessions = useMemo(() => {
    if (!effectiveClassId) return [];
    return sessions
      .filter((s) => s.classId === effectiveClassId)
      .toSorted(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      );
  }, [sessions, effectiveClassId]);

  const classStudents = useMemo(() => {
    if (!effectiveClassId) return [];
    const cls = classMap.get(effectiveClassId);
    if (!cls) return [];
    const studentIdSet = new Set(cls.studentIds || []);
    return users.filter((u) => studentIdSet.has(u.id));
  }, [classMap, users, effectiveClassId]);

  const handleStatusChange = useCallback(
    (id: string, status: AttendanceStatus) => {
      setDraftBySession((prev) => ({
        ...prev,
        [effectiveSessionId]: {
          ...prev[effectiveSessionId],
          [id]: status,
        },
      }));
    },
    [effectiveSessionId],
  );

  const setAllStatus = useCallback(
    (status: AttendanceStatus) => {
      const newMap: Record<string, AttendanceStatus> = {};
      for (const s of classStudents) {
        newMap[s.id] = status;
      }
      setDraftBySession((prev) => ({
        ...prev,
        [effectiveSessionId]: newMap,
      }));
    },
    [classStudents, effectiveSessionId],
  );

  const handleMarkAllPresent = useCallback(
    () => setAllStatus("present"),
    [setAllStatus],
  );
  const handleMarkAllAbsent = useCallback(
    () => setAllStatus("absent"),
    [setAllStatus],
  );

  const handleSave = useCallback(async () => {
    if (isSaving) return;
    if (!effectiveSessionId || !effectiveClassId) return;
    setIsSaving(true);
    try {
      const records = classStudents.map((student) => ({
        studentId: student.id,
        status: draftAttendanceMap[student.id] ?? "present",
      }));
      await attendanceService.saveAttendanceForSession(
        effectiveSessionId,
        effectiveClassId,
        records,
      );
      addToast(TOAST_MESSAGES.ATTENDANCE_SAVE_SUCCESS, "success");
      refresh();
    } catch (err) {
      showErrorToast(
        addToast,
        err instanceof Error
          ? err.message
          : TOAST_MESSAGES.ATTENDANCE_SAVE_ERROR,
      );
    } finally {
      setIsSaving(false);
    }
  }, [
    isSaving,
    effectiveSessionId,
    effectiveClassId,
    classStudents,
    draftAttendanceMap,
    refresh,
    addToast,
  ]);

  const handleClassChange = useCallback(
    (newClassId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (newClassId) {
          next.set("classId", newClassId);
        } else {
          next.delete("classId");
        }
        next.delete("sessionId");
        return next;
      });
    },
    [setSearchParams],
  );

  const handleSessionChange = useCallback(
    (newSessionId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (newSessionId) {
          next.set("sessionId", newSessionId);
        } else {
          next.delete("sessionId");
        }
        return next;
      });
    },
    [setSearchParams],
  );

  return {
    currentUser,
    isAdmin: isAdminUser,
    isTeacher: isTeacherUser,
    isStudent,
    loading,
    error,
    refresh,
    selectedClassId: effectiveClassId,
    selectedSessionId: effectiveSessionId,
    availableClasses,
    availableSessions,
    classStudents,
    sessionAttendances,
    draftAttendanceMap,
    isSaving,
    handleClassChange,
    handleSessionChange,
    handleStatusChange,
    handleMarkAllPresent,
    handleMarkAllAbsent,
    handleSave,
    attendances,
    sessions,
    classMap,
  };
}
