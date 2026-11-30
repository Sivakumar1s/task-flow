import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import ForgotPassword from "../pages/common/ForgotPassword";
import ResetPassword from "../pages/common/ResetPassword";

import ProtectedRoute from "./ProtectedRoute";

// Admin
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminHome from "../pages/admin/AdminHome/AdminHome";
import Departments from "../pages/admin/departments/Departments";
import Users from "../pages/admin/users/Users";
import Projects from "../pages/admin/projects/Projects";
import Tasks from "../pages/admin/tasks/Tasks";
import AdminReports from "../pages/admin/reports/AdminReports ";

// Manager
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import ManagerHome from "../pages/manager/ManagerHome/ManagerHome";
import Employees from "../pages/manager/Employees/Employees";
import ManagerProjects from "../pages/manager/Projects/Projects";
import ManagerTasks from "../pages/manager/Tasks/Tasks";
import ManagerReports from "../pages/manager/Reports/ManagerReports";

// Employee
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import EmployeeHome from "../pages/employee/Dashboard/EmployeeHome";
import MyTasks from "../pages/employee/MyTasks/MyTasks";
import MyReports from "../pages/employee/MyReports/MyReports";
import MyProgress from "../pages/employee/MyReports/MyProgress";

function AppRoutes() {
  return (
    <Routes>
      {/* Authentication */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<AdminDashboard />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminHome />} />
          <Route path="departments" element={<Departments />} />
          <Route path="users" element={<Users />} />
          <Route path="projects" element={<Projects />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
      </Route>

      {/* Manager Protected Routes */}
     <Route element={<ProtectedRoute allowedRoles={["MANAGER"]} />}>
        <Route path="/manager" element={<ManagerDashboard />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ManagerHome />} />
          <Route path="employees" element={<Employees />} />
          <Route path="projects" element={<ManagerProjects />} />
          <Route path="tasks" element={<ManagerTasks />} />
          <Route path="reports" element={<ManagerReports />} />
        </Route>
      </Route>

      {/* Employee Protected Routes */}
     <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE"]} />}>
        <Route path="/employee" element={<EmployeeDashboard />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<EmployeeHome />} />
          <Route path="tasks" element={<MyTasks />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="progress" element={<MyProgress />} />
        </Route>
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
