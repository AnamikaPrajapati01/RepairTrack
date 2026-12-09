import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";
import ProtectedRoute from "./components/ProtectedRoute";
import StaffLayout from "./layouts/StaffLayout";
import Home from "./pages/Home";
import Features from "./pages/Features";
import HowItWorks from "./pages/HowItWorks";
import TrackRepair from "./pages/TrackRepair";
import Auth from "./pages/Auth";
import ClerkSSOCallback from "./pages/ClerkSSOCallback";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import StaffDashboard from "./pages/StaffDashboard";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminRepairs from "./pages/admin/AdminRepairs";
import AdminAddRepair from "./pages/admin/AdminAddRepair";
import AdminArchivedRepairs from "./pages/admin/AdminArchivedRepairs";
import AdminDevices from "./pages/admin/AdminDevices";
import AdminTechnicians from "./pages/admin/AdminTechnicians";
import AdminAddTechnician from "./pages/admin/AdminAddTechnician";
import AdminSettings from "./pages/admin/AdminSettings";
import TechOverview from "./pages/technician/TechOverview";
import TechRepairs from "./pages/technician/TechRepairs";
import TechAddRepair from "./pages/technician/TechAddRepair";
import TechProfile from "./pages/technician/TechProfile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/track" element={<TrackRepair />} />

        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/login/sso-callback" element={<ClerkSSOCallback />} />
        <Route path="/register/sso-callback" element={<ClerkSSOCallback />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/staff-dashboard" element={<StaffDashboard />} />

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              {(user) => <StaffLayout role="admin" user={user} />}
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="repairs" element={<AdminRepairs />} />
          <Route path="add-repair" element={<AdminAddRepair />} />
          <Route path="archived-repairs" element={<AdminArchivedRepairs />} />
          <Route path="devices" element={<AdminDevices />} />
          <Route path="technicians" element={<AdminTechnicians />} />
          <Route path="add-technician" element={<AdminAddTechnician />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route
          path="/technician-dashboard"
          element={
            <ProtectedRoute allowedRoles={["technician"]}>
              {(user) => <StaffLayout role="technician" user={user} />}
            </ProtectedRoute>
          }
        >
          <Route index element={<TechOverview />} />
          <Route path="repairs" element={<TechRepairs />} />
          <Route path="add-repair" element={<TechAddRepair />} />
          <Route
            path="in-progress"
            element={
              <TechRepairs
                title="In Progress"
                subtitle="Assigned repairs that are still being worked."
                mode="in-progress"
              />
            }
          />
          <Route
            path="ready"
            element={
              <TechRepairs
                title="Ready for Pickup"
                subtitle="Assigned repairs waiting for customer pickup."
                mode="ready"
              />
            }
          />
          <Route
            path="completed"
            element={
              <TechRepairs
                title="Completed"
                subtitle="Assigned repairs that are finished."
                mode="completed"
              />
            }
          />
          <Route path="profile" element={<TechProfile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
