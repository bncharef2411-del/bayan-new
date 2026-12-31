import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { LogOut, Settings, Users, UserCheck, Megaphone, Trash2, ArrowRight, Trophy, BookOpen, Menu, X, Bell, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [school, setSchool] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user && user.role !== 'parent') {
      api.get('/school').then(res => setSchool(res.data.school)).catch(console.error);
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      const notifs = res.data.notifications || [];
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    } catch (err) { console.error(err); }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  
  const isAdmin = user?.role === 'admin';
  const isDashboard = location.pathname === '/dashboard';

  useEffect(() => { setIsMenuOpen(false); }, [location]);

  return (
    <header className="bg-white shadow-sm border-b border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-3 flex justify-between items-center gap-2">
        
        {/* الشعار واسم المدرسة */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 min-w-0">
          {!isDashboard && (
            <Link to="/dashboard" className="hidden sm:flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 font-medium bg-gray-50 px-2 sm:px-3 py-1.5 rounded-lg border flex-shrink-0">
              <ArrowRight size={14} /> عودة
            </Link>
          )}
          <div className="flex items-center gap-2 min-w-0">
            {school?.cornerLogoBase64 || school?.logoBase64 ? (
              <img src={school.cornerLogoBase64 || school.logoBase64} alt="شعار" className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg bg-gray-50 p-1 border flex-shrink-0" />
            ) : (
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md text-white text-lg sm:text-xl flex-shrink-0">📖</div>
            )}
            <div className="min-w-0">
              <h1 className="text-[11px] sm:text-sm lg:text-base font-bold text-gray-800 leading-tight truncate max-w-[140px] sm:max-w-[200px] lg:max-w-[300px]">
                {school?.name || 'منصة بيان'}
              </h1>
              <p className="text-[9px] sm:text-xs text-gray-500 truncate">{subtitle || 'لوحة التحكم'}</p>
            </div>
          </div>
        </div>

        {/* أزرار التحكم - تظهر في الشاشات الكبيرة فقط */}
        <div className="hidden md:flex items-center gap-1 lg:gap-2 flex-shrink-0">
          {user && user.role !== 'parent' && (
            <>
              <Link to="/students" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Users size={14} /> الأطفال</Link>
              <Link to="/quran" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><BookOpen size={14} /> الحفظ</Link>
              <Link to="/competitions" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Trophy size={14} /> المسابقات</Link>
              <Link to="/rfid" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><CreditCard size={14} /> مسح البطاقة</Link>
              
              {isAdmin && (
                <>
                  <Link to="/teachers" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Users size={14} /> المعلمون</Link>
                  <Link to="/parents" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><UserCheck size={14} /> الأولياء</Link>
                  <Link to="/broadcast" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Megaphone size={14} /> إشعار</Link>
                  <Link to="/trash" className="flex items-center gap-1 text-gray-600 hover:text-red-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Trash2 size={14} /> المحذوفات</Link>
                  <Link to="/school-settings" className="flex items-center gap-1 text-gray-600 hover:text-emerald-600 text-xs lg:text-sm font-medium px-2 py-1 rounded hover:bg-gray-50"><Settings size={14} /> الإعدادات</Link>
                </>
              )}

              {/* جرس الإشعارات */}
              <div className="relative">
                <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-1.5 text-gray-600 hover:bg-gray-100 rounded-full">
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full">{unreadCount}</span>}
                </button>
                {showNotifications && (
                  <div className="absolute top-10 left-0 w-72 sm:w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                    <div className="p-3 bg-gray-50 border-b font-bold text-gray-800">الإشعارات</div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? <p className="p-4 text-center text-sm text-gray-500">لا يوجد إشعارات.</p> : (
                        notifications.map(n => (
                          <div key={n._id} className={`p-3 border-b border-gray-50 ${!n.isRead ? 'bg-emerald-50/50' : ''}`}>
                            <div className="cursor-pointer" onClick={() => markAsRead(n._id)}>
                              <p className="text-sm font-bold text-gray-800">{n.title}</p>
                              <p className="text-xs text-gray-600 mt-1">{n.message}</p>
                              <p className="text-[10px] text-gray-400 mt-2">{new Date(n.createdAt).toLocaleDateString('ar-DZ')}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button onClick={handleLogout} className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-xs lg:text-sm font-medium flex-shrink-0"><LogOut size={14} /> خروج</button>
            </>
          )}
        </div>

        {/* زر القائمة (Hamburger) - للهاتف */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg flex-shrink-0">
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* قائمة الهاتف */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg max-h-[80vh] overflow-y-auto">
          <div className="px-3 py-2 space-y-1">
            {user && user.role !== 'parent' && (
              <>
                <Link to="/students" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><Users size={16} /> الأطفال</Link>
                <Link to="/quran" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><BookOpen size={16} /> سجل الحفظ</Link>
                <Link to="/competitions" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><Trophy size={16} /> المسابقات</Link>
                <Link to="/rfid" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><CreditCard size={16} /> مسح البطاقة</Link>
                
                {isAdmin && (
                  <>
                    <Link to="/teachers" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><Users size={16} /> المعلمون</Link>
                    <Link to="/parents" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><UserCheck size={16} /> الأولياء</Link>
                    <Link to="/broadcast" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><Megaphone size={16} /> إشعار جماعي</Link>
                    <Link to="/trash" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-red-50 rounded-lg text-sm"><Trash2 size={16} /> المحذوفات</Link>
                    <Link to="/school-settings" className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-emerald-50 rounded-lg text-sm"><Settings size={16} /> الإعدادات</Link>
                  </>
                )}
                
                <div className="border-t border-gray-100 pt-2 mt-2">
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full text-sm"><LogOut size={16} /> خروج</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
