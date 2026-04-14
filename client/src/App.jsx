import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardHome from './pages/citizen/DashboardHome';
import RaiseComplaint from './pages/citizen/RaiseComplaint';
import TrackComplaints from './pages/citizen/TrackComplaints';
import EmergencySOS from './pages/citizen/EmergencySOS';
import EmergencyContacts from './pages/citizen/EmergencyContacts';
import SOSStatusPage from './pages/citizen/SOSStatusPage';
import OfficerLayout from './components/layout/OfficerLayout';
import OfficerDashboardHome from './pages/officer/OfficerDashboardHome';
import ComplaintManagement from './pages/officer/ComplaintManagement';
import SOSAlerts from './pages/officer/SOSAlerts';
import OfficerNotifications from './pages/officer/OfficerNotifications';
import RescueLayout from './components/layout/RescueLayout';
import RescueDashboardHome from './pages/rescue/RescueDashboardHome';
import EmergencyRequests from './pages/rescue/EmergencyRequests';
import LiveTracking from './pages/rescue/LiveTracking';
import RescueStatusUpdates from './pages/rescue/RescueStatusUpdates';
import RescueReports from './pages/rescue/RescueReports';
import AdminLayout from './components/layout/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import UserManagement from './pages/admin/UserManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import ComplaintMonitoring from './pages/admin/ComplaintMonitoring';
import AnalyticsReports from './pages/admin/AnalyticsReports';
import AdminReports from './pages/admin/AdminReports';
import SystemSettings from './pages/admin/SystemSettings';
import EmergencyContactsManagement from './pages/admin/EmergencyContactsManagement';
import WomenSOSDashboard from './pages/admin/WomenSOSDashboardFixed';
import WomenSOSDebugger from './components/debug/WomenSOSDebugger';
import AdminSOSDashboard from './pages/admin/AdminSOSDashboard';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AdminLogin from './components/auth/AdminLogin';
import CitizenRegister from './components/auth/CitizenRegister';
import DashboardRedirect from './components/auth/DashboardRedirect';
import LandingPage from './pages/LandingPage';

const App = () => {
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
      <Router>
        <AuthProvider>
          <Routes>

            <Route path="/" element={<LandingPage />} />
            <Route path="/emergency-sos" element={<EmergencySOS />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/citizen-register" element={<CitizenRegister />} />


            <Route element={<ProtectedRoute allowedRoles={['Citizen']} />}>
              <Route path="/citizen" element={<DashboardLayout />}>
                <Route index element={<DashboardHome />} />
                <Route path="raise-complaint" element={<RaiseComplaint />} />
                <Route path="track-complaints" element={<TrackComplaints />} />
                <Route path="sos" element={<EmergencySOS />} />
               
                <Route path="emergency-contacts" element={<EmergencyContacts />} />
                <Route path="sos-status" element={<SOSStatusPage />} />
              </Route>
            </Route>


            <Route element={<ProtectedRoute allowedRoles={['Officer']} />}>
              <Route path="/officer" element={<OfficerLayout />}>
                <Route index element={<OfficerDashboardHome />} />
                <Route path="complaints" element={<ComplaintManagement />} />
                <Route path="sos" element={<SOSAlerts />} />
                <Route path="notifications" element={<OfficerNotifications />} />
              </Route>
            </Route>


            <Route element={<ProtectedRoute allowedRoles={['RescueTeam']} />}>
              <Route path="/rescue" element={<RescueLayout />}>
                <Route index element={<RescueDashboardHome />} />
                <Route path="requests" element={<EmergencyRequests />} />
                <Route path="tracking/:id?" element={<LiveTracking />} />
                <Route path="status" element={<RescueStatusUpdates />} />
                <Route path="sos/:id" element={<LiveTracking />} />
                <Route path="reports" element={<RescueReports />} />
              </Route>
            </Route>


            <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="departments" element={<DepartmentManagement />} />
                <Route path="categories" element={<CategoryManagement />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="emergency-contacts" element={<EmergencyContactsManagement />} />
                <Route path="sos" element={<AdminSOSDashboard />} />
                <Route path="women-sos" element={<WomenSOSDashboard />} />
                <Route path="women-sos-debug" element={<WomenSOSDebugger />} />
                <Route path="complaints" element={<ComplaintMonitoring />} />
                <Route path="analytics" element={<AnalyticsReports />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="settings" element={<SystemSettings />} />
              </Route>
            </Route>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </>
  );
}

export default App;
