import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { LogOut, Settings, Users, UserCheck, Megaphone, Trash2, ArrowRight, Trophy, BookOpen, Menu, X, Bell, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [school, setSchool] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // الإشعارات
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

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

  const handleSendReply = async (id) => {
    if (!replyText.trim()) return;
    try {
      await api.post(`/notifications/${id}/reply`, { replyText });
      setReplyingTo(null);
      setReplyText('');
      fetchNotifications();
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  
  const isAdmin = user?.role === 'admin';
  const isDashboard = location.pathname === '/dashboard';

  useEffect(() => { setIsMenuOpen(false); }, [location]);

  return (
    <header className="bg-white shadow-sm border-b border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
        
        <div className="flex items-center gap-3">
          {!isDashboard && (
            <Link to="/dashboard" className="hidden sm:flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 font-medium bg-gray-50 px-3 py-1.5 rounded-lg border">
              <ArrowRight size={16} /> عودة
            </Link>
          )}
          <div className="flex items-center gap-2">
            {school?.cornerLogo || school?.logo ? (
              <img src={`http://localhost:3000${school.cornerLogo || school.logo}`} alt="شعار" className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded-lg bg-gray-50 p-1 border" />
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

              {/* جرس الإشعارات */}
              <div className="relative">
                <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-all">
                  <Bell size={20} />
                  {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">{unreadCount}</span>}
                </button>
                {showNotifications && (
                  <div className="absolute top-12 left-0 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                    <div className="p-3 bg-gray-50 border-b font-bold text-gray-800">الإشعارات</div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? <p className="p-4 text-center text-sm text-gray-500">لا يوجد إشعارات.</p> : (
                        notifications.map(n => (
                          <div key={n._id} className={`p-3 border-b border-gray-50 ${!n.isRead ? 'bg-emerald-50/50' : ''}`}>
                            <div className="flex justify-between items-start gap-2">
                              <div className="cursor-pointer flex-1" onClick={() => markAsRead(n._id)}>
                                <p className="text-sm font-bold text-gray-800">{n.title}</p>
                                <p className="text-xs text-gray-600 mt-1">{n.message}</p>
                                <p className="text-[10px] text-gray-400 mt-2">{new Date(n.createdAt).toLocaleDateString('ar-DZ')}</p>
                              </div>
                            </div>
                            {!n.reply && <button onClick={() => setReplyingTo(n._id)} className="mt-2 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"><MessageSquare size={12} /> إرسال رد</button>}
                            {n.reply && <div className="mt-2 p-2 bg-green-50 rounded text-xs text-green-800"><strong>ردك:</strong> {n.reply}</div>}
                            {replyingTo === n._id && (
                              <div className="mt-2 flex gap-1">
                                <input type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="اكتب ردك..." className="flex-1 px-2 py-1 text-xs border rounded focus:outline-none" />
                                <button onClick={() => handleSendReply(n._id)} className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600"><Send size={14} /></button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all text-sm font-medium"><LogOut size={16} /> خروج</button>
            </>
          )}
        </div>

        {/* زر القائمة (Hamburger) - يظهر فقط في الهاتف */}
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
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
