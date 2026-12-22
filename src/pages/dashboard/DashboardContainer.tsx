import Loading from "#/components/common/Loading.tsx";
import ErrorAlert from "#/components/ui/ErrorAlert.tsx";
import { useAuth } from "#/contexts/AuthContext.ts";
import { useDashboardData } from "#/hooks/useDashboardData";
import AdminDashboard from "#/pages/dashboard/AdminDashboard.tsx";
import StudentDashboard from "#/pages/dashboard/StudentDashboard.tsx";
import TeacherDashboard from "#/pages/dashboard/TeacherDashboard.tsx";

export default function DashboardContainer() {
  const { user } = useAuth();

  const { data, loading, error, refresh } = useDashboardData(user);

  if (!user) return <Loading />;
  if (loading) return <Loading />;
  if (error) return <ErrorAlert message={error} onRetry={refresh} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 max-sm:mt-2.5">
        خوش آمدید، {user.name}
      </h1>
      {user.role === "admin" && <AdminDashboard data={data} />}
      {user.role === "teacher" && (
        <TeacherDashboard data={data} currentUserId={user.id} />
      )}
      {user.role === "student" && (
        <StudentDashboard data={data} currentUser={user} />
      )}
    </div>
  );
}
