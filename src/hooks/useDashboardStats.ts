import type { Assignment, ClassItem, Session, Submission } from "#/types";
import { buildChartSummary, buildGradingStats, getRecentItems } from "#/utils";
import { useMemo } from "react";

export function useGradingStats(
  myClasses: ClassItem[],
  assignments: Assignment[],
  submissions: Submission[],
  myClassIdSet: Set<string>,
) {
  return useMemo(() => {
    const assignmentClassMap = new Map<string, string>();
    for (const a of assignments) {
      if (myClassIdSet.has(a.classId)) {
        assignmentClassMap.set(a.id, a.classId);
      }
    }

    const classStats = buildGradingStats(submissions, (s) => {
      const classId = assignmentClassMap.get(s.assignmentId);
      return classId && myClassIdSet.has(classId) ? classId : undefined;
    });

    for (const c of myClasses) {
      if (!classStats.has(c.id)) {
        classStats.set(c.id, { graded: 0, total: 0 });
      }
    }

    return myClasses.map((c) => {
      const stats = classStats.get(c.id)!;
      return {
        id: c.id,
        name: c.title,
        graded: stats.graded,
        pending: stats.total - stats.graded,
        totalSubmissions: stats.total,
      };
    });
  }, [myClasses, assignments, submissions, myClassIdSet]);
}

export function useRecentSessions(sessions: Session[]): Session[] {
  return useMemo(
    () => getRecentItems(sessions, 5, (s) => new Date(s.date).getTime()),
    [sessions],
  );
}

// برای aria-label و صفحه خوان ها
export function useChartSummary(
  chartData: { name: string; totalSubmissions: number; graded: number }[],
): string {
  return useMemo(() => {
    if (chartData.every((d) => d.totalSubmissions === 0))
      return "هنوز پاسخی برای تکالیف ثبت نشده است.";
    return buildChartSummary(
      "وضعیت تصحیح تکالیف",
      chartData,
      (d) => `${d.name} (${d.graded} تصحیح شده از ${d.totalSubmissions})`,
    );
  }, [chartData]);
}
