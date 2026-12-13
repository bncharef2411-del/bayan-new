import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { LogOut, Settings, Users, UserCheck, Megaphone, Trash2, ArrowRight, Trophy, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [school, setSchool] = useState(null);

  useEffect(() => {
    if (user && user.role !== 'parent') {
      api.get('/school').then(res => setSchool(res.data.school)).catch(console.error);
    }
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };
  
  // تحديد الصلاحيات
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const isDashboard = location.pathname === '/dashboard';

  return (
    <header className="bg-white shadow-sm border-b border-emerald-100">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        
        <div className="flex items-center gap-4">
          {!isDashboard && (
            <Link to="/dashboard" className="flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 font-medium bg-gray-50 px-3 py-1.5 rounded-lg border">
              <ArrowRight size={16} /> عودة
            </Link>
          )}

          <div className="flex items-center gap-3">
            {school?.logo ? (
              <img src={`http://localhost:3000${school.logo}`} alt="شعار" className="w-10 h-10 object-contain rounded-lg bg-gray-50 p-1 border" />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md text-white text-xl">📖</div>
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-800">{school?.name || 'منصة بيان'}</h1>
              <p className="text-xs text-gray-500">{subtitle || 'لوحة التحكم'}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <>
              {/* أزرار للمعلم والمدير */}
              <Link to="/students" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Users size={16} /> الأطفال</Link>
              <Link to="/quran" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><BookOpen size={16} /> سجل الحفظ</Link>
              <Link to="/competitions" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Trophy size={16} /> المسابقات</Link>
              
              {/* أزرار للمدير فقط */}
              {isAdmin && (
                <>
                  <Link to="/teachers" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Users size={16} /> المعلمون</Link>
                  <Link to="/parents" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><UserCheck size={16} /> الأولياء</Link>
                  <Link to="/broadcast" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Megaphone size={16} /> إشعار</Link>
                  <Link to="/trash" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-red-600 text-sm font-medium"><Trash2 size={16} /> المحذوفات</Link>
                  <Link to="/school-settings" className="hidden md:flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Settings size={16} /> الإعدادات</Link>
                </>
              )}

              <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all text-sm font-medium"><LogOut size={16} /> خروج</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

