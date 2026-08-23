import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { Login } from './pages/Login';
import { PublicHome } from './pages/PublicHome';
import { Donations } from './pages/admin/Donations';
import { Donors } from './pages/admin/Donors';
import { Reports } from './pages/admin/Reports';
import { Settings } from './pages/admin/Settings';
import { Expenses } from './pages/admin/Expenses';
import { Dashboard } from './pages/admin/Dashboard';
import { Aagamanam } from './pages/admin/events/Aagamanam';
import { Annadanam } from './pages/admin/events/Annadanam';
import { Bhajana } from './pages/admin/events/Bhajana';
import { AatalaPotilu } from './pages/admin/events/AatalaPotilu';
import { Nimarjanam } from './pages/admin/events/Nimarjanam';
import { DJEvents } from './pages/admin/events/DJEvents';
import { Volunteers } from './pages/admin/Volunteers';
import { Members } from './pages/admin/Members';
import { Sponsors } from './pages/admin/Sponsors';
import { PreviousCelebrations } from './pages/admin/PreviousCelebrations';
import { Albums } from './pages/admin/Albums';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
      <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicHome />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="aagamanam" element={<Aagamanam />} />
            <Route path="annadanam" element={<Annadanam />} />
            <Route path="bhajana" element={<Bhajana />} />
            <Route path="games" element={<AatalaPotilu />} />
            <Route path="nimarjanam" element={<Nimarjanam />} />
            <Route path="dj-events" element={<DJEvents />} />
            <Route path="donations" element={<Donations />} />
            <Route path="donors" element={<Donors />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="volunteers" element={<Volunteers />} />
            <Route path="members" element={<Members />} />
            <Route path="sponsors" element={<Sponsors />} />
            <Route path="previous-celebrations" element={<PreviousCelebrations />} />
            <Route path="albums" element={<Albums />} />
            <Route path="*" element={<div>Page Not Found</div>} />
          </Route>
        </Routes>
      </Router>
      </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
