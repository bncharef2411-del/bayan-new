import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { LogOut, Settings, Users, UserCheck, Megaphone, Trash2, ArrowRight, Trophy, BookOpen, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [school, setSchool] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // حالة قائمة الهاتف

  useEffect(() => {
    if (user && user.role !== 'parent') {
      api.get('/school').then(res => setSchool(res.data.school)).catch(console.error);
    }
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };
  
  const isAdmin = user?.role === 'admin';
  const isDashboard = location.pathname === '/dashboard';

  // إغلاق القائمة عند تغيير الصفحة
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  return (
    <header className="bg-white shadow-sm border-b border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
        
        {/* الشعار واسم المدرسة */}
        <div className="flex items-center gap-3">
          {!isDashboard && (
            <Link to="/dashboard" className="hidden sm:flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 font-medium bg-gray-50 px-3 py-1.5 rounded-lg border">
              <ArrowRight size={16} /> عودة
            </Link>
          )}
          <div className="flex items-center gap-2">
            {school?.logo ? (
              <img src={`http://localhost:3000${school.logo}`} alt="شعار" className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg bg-gray-50 p-1 border" />
            ) : (
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md text-white text-lg sm:text-xl">📖</div>
            )}
            <div>
              <h1 className="text-sm sm:text-xl font-bold text-gray-800 truncate max-w-[120px] sm:max-w-none">{school?.name || 'منصة بيان'}</h1>
              <p className="text-[10px] sm:text-xs text-gray-500">{subtitle || 'لوحة التحكم'}</p>
            </div>
          </div>
        </div>

        {/* أزرار التحكم - تظهر فقط في الشاشات الكبيرة */}
        <div className="hidden md:flex items-center gap-3">
          {user && user.role !== 'parent' && (
            <>
              <Link to="/students" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Users size={16} /> الأطفال</Link>
              <Link to="/quran" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><BookOpen size={16} /> سجل الحفظ</Link>
              <Link to="/competitions" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Trophy size={16} /> المسابقات</Link>
              
              {isAdmin && (
                <>
                  <Link to="/teachers" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Users size={16} /> المعلمون</Link>
                  <Link to="/parents" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><UserCheck size={16} /> الأولياء</Link>
                  <Link to="/broadcast" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Megaphone size={16} /> إشعار</Link>
                  <Link to="/trash" className="flex items-center gap-1 text-gray-600 hover:text-red-600 text-sm font-medium"><Trash2 size={16} /> المحذوفات</Link>
                  <Link to="/school-settings" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-sm font-medium"><Settings size={16} /> الإعدادات</Link>
                </>
              )}

              <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all text-sm font-medium"><LogOut size={16} /> خروج</button>
            </>
          )}
        </div>

        {/* زر القائمة (Hamburger) - يظهر فقط في الهاتف */}
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)} 
          className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* قائمة الهاتف المنسدلة */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {user && user.role !== 'parent' && (
              <>
                <Link to="/students" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><Users size={18} /> الأطفال</Link>
                <Link to="/quran" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><BookOpen size={18} /> سجل الحفظ</Link>
                <Link to="/competitions" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><Trophy size={18} /> المسابقات</Link>
                
                {isAdmin && (
                  <>
                    <Link to="/teachers" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><Users size={18} /> المعلمون</Link>
                    <Link to="/parents" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><UserCheck size={18} /> الأولياء</Link>
                    <Link to="/broadcast" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><Megaphone size={18} /> إشعار جماعي</Link>
                    <Link to="/trash" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-red-50 rounded-lg"><Trash2 size={18} /> المحذوفات</Link>
                    <Link to="/school-settings" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg"><Settings size={18} /> الإعدادات</Link>
                  </>
                )}
                
                <div className="border-t border-gray-100 pt-2 mt-2">
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full"><LogOut size={18} /> خروج</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

