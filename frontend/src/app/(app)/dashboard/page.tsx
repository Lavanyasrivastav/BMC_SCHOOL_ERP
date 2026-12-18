"use client";
import { CivicDashboard } from "@/components/dashboards/CivicDashboard";
import { USE_MOCK } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";
import { AccountantDashboard, FamilyDashboard, OfficeDashboard, TeacherDashboard } from "@/components/dashboards/RoleDashboards";

export default function DashboardPage() {
  const { user } = useAuth();
  switch (user?.role) {
    case "SCHOOL_ADMIN": return USE_MOCK ? <CivicDashboard /> : <AdminDashboard />;
    case "PRINCIPAL": return <AdminDashboard principal />;
    case "TEACHER": return <TeacherDashboard />;
    case "ACCOUNTANT": return <AccountantDashboard />;
    case "STAFF": return <OfficeDashboard />;
    case "PARENT": return <FamilyDashboard />;
    case "STUDENT": return <FamilyDashboard student />;
    default: return <AdminDashboard />;
  }
}
