import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentProfile from './pages/StudentProfile';
import Attendance from './pages/Attendance';
import Ijazat from './pages/Ijazat';
import SchoolSettings from './pages/SchoolSettings';
import Teachers from './pages/Teachers';
import PrintIjazah from './pages/PrintIjazah';
import PrintQuran from './pages/PrintQuran';
import QuranLog from './pages/QuranLog';
import Competitions from './pages/Competitions';
import CompetitionForm from './pages/CompetitionForm';
import PrintCompetition from './pages/PrintCompetition';
import PrintParticipation from './pages/PrintParticipation';
import ParentDashboard from './pages/ParentDashboard';
import Parents from './pages/Parents';
import Trash from './pages/Trash';
import Broadcast from './pages/Broadcast';
import RfidScan from './pages/RfidScan';
import Leaderboard from './pages/Leaderboard';

function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center h-screen font-bold text-xl">جاري التحميل...</div>;
  
  const isParent = user?.role === 'parent';
  const isAdmin = user?.role === 'admin';

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={isParent ? "/parent" : "/dashboard"} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      
      {/* مسارات ولي الأمر */}
      <Route path="/parent" element={isParent ? <ParentDashboard /> : <Navigate to="/login" />} />

      {/* مسارات المدير والمعلم */}
      <Route path="/dashboard" element={user && !isParent ? <Dashboard /> : <Navigate to={isParent ? "/parent" : "/login"} />} />
      <Route path="/students" element={user && !isParent ? <Students /> : <Navigate to="/login" />} />
      <Route path="/students/:id" element={user && !isParent ? <StudentProfile /> : <Navigate to="/login" />} />
      <Route path="/attendance" element={user && !isParent ? <Attendance /> : <Navigate to="/login" />} />
      <Route path="/rfid" element={user && !isParent ? <RfidScan /> : <Navigate to="/login" />} />
      <Route path="/leaderboard" element={user && !isParent ? <Leaderboard /> : <Navigate to="/login" />} />
      <Route path="/ijazat" element={user && !isParent ? <Ijazat /> : <Navigate to="/login" />} />
      <Route path="/ijazat/print/:id" element={user && !isParent ? <PrintIjazah /> : <Navigate to="/login" />} />
      <Route path="/quran" element={user && !isParent ? <QuranLog /> : <Navigate to="/login" />} />
      <Route path="/quran/print/:id" element={user && !isParent ? <PrintQuran /> : <Navigate to="/login" />} />
      
      <Route path="/competitions" element={user && !isParent ? <Competitions /> : <Navigate to="/login" />} />
      <Route path="/competitions/new" element={user && !isParent ? <CompetitionForm /> : <Navigate to="/login" />} />
      <Route path="/competitions/edit/:id" element={user && !isParent ? <CompetitionForm /> : <Navigate to="/login" />} />
      <Route path="/competitions/print/:id" element={user && !isParent ? <PrintCompetition /> : <Navigate to="/login" />} />
      <Route path="/competitions/print-participation/:id" element={user && !isParent ? <PrintParticipation /> : <Navigate to="/login" />} />
      
      {/* مسارات المدير فقط */}
      <Route path="/school-settings" element={isAdmin ? <SchoolSettings /> : <Navigate to="/dashboard" />} />
      <Route path="/teachers" element={isAdmin ? <Teachers /> : <Navigate to="/dashboard" />} />
      <Route path="/parents" element={isAdmin ? <Parents /> : <Navigate to="/dashboard" />} />
      <Route path="/trash" element={isAdmin ? <Trash /> : <Navigate to="/dashboard" />} />
      <Route path="/broadcast" element={isAdmin ? <Broadcast /> : <Navigate to="/dashboard" />} />
      
      <Route path="/" element={<Navigate to={user ? (isParent ? "/parent" : "/dashboard") : "/login"} />} />
    </Routes>
  );
}

export default App;


