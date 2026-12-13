import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CustomerHomePage from './pages/CustomerHomePage'
import StaffHomePage from './pages/StaffHomePage'
import ManagerHomePage from './pages/ManagerHomePage'
import AdminHomePage from './pages/AdminHomePage'
import RoleRoute from './components/RoleRoute'
import AppShell from './components/AppShell'
import BranchListPage from './pages/BranchListPage'
import BranchFormPage from './pages/BranchFormPage'
import BranchDetailPage from './pages/BranchDetailPage'
import ManagerBranchPage from './pages/ManagerBranchPage'
import StaffDirectoryPage from './pages/StaffDirectoryPage'
import StaffProfilePage from './pages/StaffProfilePage'
import ManagerJobsPage from './pages/ManagerJobsPage'
import ManagerJobDetailPage from './pages/ManagerJobDetailPage'
import AttendanceReportPage from './pages/AttendanceReportPage'
import ServiceCatalogPage from './pages/ServiceCatalogPage'
import VehicleManagerPage from './pages/VehicleManagerPage'
import BookingWizardPage from './pages/BookingWizardPage'
import MyBookingsPage from './pages/MyBookingsPage'
import BookingDetailPage from './pages/BookingDetailPage'
import StaffJobsPage from './pages/StaffJobsPage'
import AdminBookingsPage from './pages/AdminBookingsPage'
import StaffJobDetailPage from './pages/StaffJobDetailPage'
import InventoryPage from './pages/InventoryPage'
import InvoiceListPage from './pages/InvoiceListPage'
import InvoiceDetailPage from './pages/InvoiceDetailPage'
import PaySuccessPage from './pages/PaySuccessPage'
import PayCancelPage from './pages/PayCancelPage'
import PayrollPage from './pages/PayrollPage'
import MyPayslipsPage from './pages/MyPayslipsPage'
import MyFeedbackPage from './pages/MyFeedbackPage'
import BranchFeedbackPage from './pages/BranchFeedbackPage'
import AdminFeedbackPage from './pages/AdminFeedbackPage'
import { SocketProvider } from './realtime/SocketContext'
import './App.css'


function App() {
  return (
    <AuthProvider>
      <SocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/customer"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                 <AppShell>
                  <CustomerHomePage /> 
                 </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/feedback"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                 <AppShell>
                  <MyFeedbackPage /> 
                 </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />          
          <Route
            path="/customer/invoices/:id"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <InvoiceDetailPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/invoices"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <InvoiceListPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/pay/success"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <PaySuccessPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/pay/cancel"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <PayCancelPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/services"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <ServiceCatalogPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/vehicles"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <VehicleManagerPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/book"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <BookingWizardPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings/:id"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <BookingDetailPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Customer']}>
                  <AppShell>
                    <MyBookingsPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Staff']}>
                  <AppShell>
                    <StaffHomePage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
              path="/staff/jobs"
              element={
                <ProtectedRoute>
                  <RoleRoute roles={['Staff']}>
                    <AppShell>
                      <StaffJobsPage />
                    </AppShell>
                  </RoleRoute>
                </ProtectedRoute>
              }
          />
          <Route
            path="/staff/jobs/:id"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Staff']}>
                  <AppShell>
                    <StaffJobDetailPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/payslips"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['Staff']}>
                  <AppShell>
                    <MyPayslipsPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />          
          <Route
            path="/manager"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <ManagerHomePage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/inventory"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <InventoryPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/invoices"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <InvoiceListPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/branch"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <ManagerBranchPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/staff/:id/edit"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <StaffProfilePage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff/:id/edit"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <StaffProfilePage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/staff"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <StaffDirectoryPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/jobs/:id"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <ManagerJobDetailPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/jobs"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <ManagerJobsPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/attendance"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <AttendanceReportPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/payroll"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <PayrollPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/feedback"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['BranchManager']}>
                  <AppShell>
                    <BranchFeedbackPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />          
          <Route
            path="/admin/payroll"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <PayrollPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          /> 
          <Route
            path="/admin/feedback"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <AdminFeedbackPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />           
          <Route
            path="/admin/attendance"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <AttendanceReportPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <AdminHomePage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/branches/new"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <BranchFormPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <StaffDirectoryPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/invoices"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <InvoiceListPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/branches/:id/edit"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <BranchFormPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/branches/:id"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <BranchDetailPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          /> 
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <AdminBookingsPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <InventoryPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />         
          <Route
            path="/admin/branches"
            element={
              <ProtectedRoute>
                <RoleRoute roles={['SuperAdmin']}>
                  <AppShell>
                    <BranchListPage />
                  </AppShell>
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  )
}

export default App