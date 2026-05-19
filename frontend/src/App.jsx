import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Doctors from './pages/Doctors';
import DoctorSlots from './pages/DoctorSlots';
import DoctorProfile from './pages/DoctorProfile';
import MyAppointments from './pages/MyAppointments';
import DoctorAppointments from './pages/DoctorAppointments';
import Profile from './pages/Profile';
import Documents from './pages/Documents';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';

function PrivateRoute({ children, requirePatient, requireDoctor, requireAdmin }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Chargement...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (requirePatient && user.role !== 'patient') return <Navigate to="/" replace />;
  if (requireDoctor && user.role !== 'doctor') return <Navigate to="/" replace />;
  if (requireAdmin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="doctors" element={<Doctors />} />
        <Route
          path="doctors/:id/slots"
          element={
            <PrivateRoute requirePatient>
              <DoctorSlots />
            </PrivateRoute>
          }
        />
        <Route path="doctors/:id/profile" element={<DoctorProfile />} />
        <Route
          path="my-appointments"
          element={
            <PrivateRoute requirePatient>
              <MyAppointments />
            </PrivateRoute>
          }
        />
        <Route
          path="profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="documents"
          element={
            <PrivateRoute requirePatient>
              <Documents />
            </PrivateRoute>
          }
        />
        <Route
          path="settings"
          element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          }
        />
        <Route
          path="doctor-appointments"
          element={
            <PrivateRoute requireDoctor>
              <DoctorAppointments />
            </PrivateRoute>
          }
        />
        <Route
          path="admin"
          element={
            <PrivateRoute requireAdmin>
              <AdminDashboard />
            </PrivateRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

