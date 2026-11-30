import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { FoundationPlaceholderPage } from './pages/FoundationPlaceholderPage';
import { OperationsPage } from './pages/Operations';
import UsersPage from './pages/Users'; import RolesPage from './pages/Roles'; import PartnersPage from './pages/Partners'; import ContractsPage from './pages/Contracts'; import ServicesPage from './pages/Services';
import TrackingPage from './pages/TrackingPage';
import GoodsPage from './pages/GoodsPage';
import ConfirmationsPage from './pages/ConfirmationsPage';
import FinancePage from './pages/FinancePage';
import ReportsPage from './pages/ReportsPage';
import VehicleQrInfoPage from './pages/VehicleQrInfoPage';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <ConfigProvider theme={{ token: { colorPrimary: '#1677ff', borderRadius: 8 } }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/vehicle-qr" element={<VehicleQrInfoPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/dashboard" element={<ProtectedRoute requiredPermission="REPORT_READ"><DashboardPage /></ProtectedRoute>} />
              <Route path="/operations" element={<ProtectedRoute requiredPermission={['VEHICLE_OPERATE', 'GATE_OPERATE', 'SERVICE_DISPATCH', 'YARD_READ']}><OperationsPage /></ProtectedRoute>} />
              <Route path="/tracking" element={<ProtectedRoute requiredPermission="TRACKING_READ"><TrackingPage /></ProtectedRoute>} />
              <Route path="/goods" element={<ProtectedRoute requiredPermission="GOODS_READ"><GoodsPage /></ProtectedRoute>} />
              <Route path="/confirmations" element={<ProtectedRoute requiredPermission="CONFIRMATION_READ"><ConfirmationsPage /></ProtectedRoute>} />
              <Route path="/finance" element={<ProtectedRoute requiredPermission="FINANCE_READ"><FinancePage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute requiredPermission="REPORT_READ"><ReportsPage /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute requiredPermission="USER_READ"><UsersPage /></ProtectedRoute>} />
              <Route path="/roles" element={<ProtectedRoute requiredPermission="USER_READ"><RolesPage /></ProtectedRoute>} />
              <Route path="/partners" element={<ProtectedRoute requiredPermission="PARTNER_READ"><PartnersPage /></ProtectedRoute>} />
              <Route path="/contracts" element={<ProtectedRoute requiredPermission="CONTRACT_READ"><ContractsPage /></ProtectedRoute>} />
              <Route path="/services" element={<ProtectedRoute requiredPermission="SERVICE_READ"><ServicesPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute requiredPermission="USER_WRITE"><FoundationPlaceholderPage /></ProtectedRoute>} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  </AuthProvider>,
);
