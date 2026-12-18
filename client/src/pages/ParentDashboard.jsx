import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { LogOut, BookOpen, Calendar, Award, Loader2, Bell, Trophy, User, MessageSquare, Send, CheckCircle, XCircle } from 'lucide-react';

export default function ParentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [student, setStudent] = useState(null);
  const [quran, setQuran] = useState([]);
  const [ijazat, setIjazat] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [school, setSchool] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.studentId) { setLoading(false); return; }
      try {
        const [studentRes, schoolRes, quranRes, ijazatRes, compRes, attRes, notifRes] = await Promise.all([
          api.get('/students'),
          api.get('/school'),
          api.get(`/quran/student/${user.studentId}`),
          api.get(`/ijazat/student/${user.studentId}`),
          api.get('/competitions'),
          api.get(`/attendance/student/${user.studentId}`),
          api.get('/notifications')
        ]);
        
        const foundStudent = studentRes.data.students.find(s => s._id === user.studentId);
        setStudent(foundStudent);
        setSchool(schoolRes.data.school);
        setQuran(quranRes.data.progress || []);
        setIjazat(ijazatRes.data.ijazat || []);
        setAttendance(attRes.data.records || []);
        
        const allComps = compRes.data.competitions || [];
        const myComps = allComps.filter(c => c.participants?.some(p => p.studentId === user.studentId || p.studentName === foundStudent?.name));
        setCompetitions(myComps);

        const notifs = notifRes.data.notifications || [];
        setNotifications(notifs);
        setUnreadCount(notifs.filter(n => !n.isRead).length);
      } catch (err) { console.error(err); toast.error('حدث خطأ في جلب البيانات'); } finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };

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
      toast.success('تم إرسال الرد بنجاح');
      setReplyingTo(null);
      setReplyText('');
      const notifRes = await api.get('/notifications');
      setNotifications(notifRes.data.notifications);
    } catch (err) { toast.error('فشل إرسال الرد'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={48} /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 pb-12">
      
      {/* الترويسة */}
      <header className="bg-white shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {school?.logo ? (
              <img src={`http://localhost:3000${school.logo}`} alt="شعار" className="w-10 h-10 object-contain rounded-lg bg-gray-50 p-1 border" />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-md">📖</div>
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-800">{school?.name || 'منصة بيان'}</h1>
              <p className="text-xs text-gray-500">بوابة ولي الأمر</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-all">
                <Bell size={22} />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">{unreadCount}</span>}
              </button>
              {showNotifications && (
                <div className="absolute top-12 left-0 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  <div className="p-3 bg-gray-50 border-b font-bold text-gray-800">الإشعارات</div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? <p className="p-4 text-center text-sm text-gray-500">لا يوجد إشعارات.</p> : (
                      notifications.map(n => (
                        <div key={n._id} className={`p-3 border-b border-gray-50 ${!n.isRead ? 'bg-blue-50/50' : ''}`}>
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
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all text-sm font-medium"><LogOut size={16} /> خروج</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        
        {/* بطاقة الطفل */}
        {student && (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">{student.name?.charAt(0)}</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{student.name}</h2>
              <p className="text-gray-500 mt-1"><User size={16} className="inline" /> {student.gender === 'male' ? 'ذكر' : 'أنثى'}</p>
            </div>
          </div>
        )}

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 flex items-center justify-between">
            <div><p className="text-sm text-gray-500">سجلات الحفظ</p><p className="text-3xl font-bold text-gray-800">{quran.length}</p></div>
            <BookOpen className="text-blue-500" size={32} />
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 flex items-center justify-between">
            <div><p className="text-sm text-gray-500">الإجازات</p><p className="text-3xl font-bold text-gray-800">{ijazat.length}</p></div>
            <Award className="text-purple-500" size={32} />
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 flex items-center justify-between">
            <div><p className="text-sm text-gray-500">المسابقات</p><p className="text-3xl font-bold text-gray-800">{competitions.length}</p></div>
            <Trophy className="text-amber-500" size={32} />
          </div>
        </div>

        {/* سجل الحفظ */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><BookOpen className="text-blue-500" /> سجل الحفظ</h2>
          {quran.length === 0 ? <p className="text-gray-500 text-sm">لا يوجد سجلات بعد.</p> : (
            <div className="space-y-2">
              {quran.slice(0, 5).map(q => (
                <div key={q._id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                  <p className="text-sm font-medium">{q.category === 'quran' ? `سورة ${q.fromSurah}` : q.customTitle}</p>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{q.type === 'memorized' ? 'حفظ' : 'مراجعة'}</span>
                </div>
              ))}
              {quran.length > 5 && <p className="text-xs text-center text-gray-400">+ {quran.length - 5} سجلات أخرى</p>}
            </div>
          )}
        </div>

        {/* الحضور */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Calendar className="text-amber-500" /> سجل الحضور</h2>
          {attendance.length === 0 ? <p className="text-gray-500 text-sm">لا يوجد سجلات حضور بعد.</p> : (
            <div className="space-y-2">
              {attendance.slice(0, 5).map(a => (
                <div key={a._id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                  <p className="text-sm">{new Date(a.date).toLocaleDateString('ar-DZ')}</p>
                  <span className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${a.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {a.status === 'present' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    {a.status === 'present' ? 'حاضر' : 'غائب'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* المسابقات */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Trophy className="text-amber-500" /> المسابقات</h2>
          {competitions.length === 0 ? <p className="text-gray-500 text-sm">لم يشارك في أي مسابقة بعد.</p> : (
            <div className="space-y-3">
              {competitions.map(c => {
                const myParticipation = c.participants.find(p => p.studentId === user.studentId || p.studentName === student?.name);
                return (
                  <div key={c._id} className="p-4 bg-gray-50 rounded-lg border">
                    <p className="font-bold text-gray-800">{c.title}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-600">
                      <span>المركز: {myParticipation?.rank || '-'}</span>
                      <span>النتيجة: {myParticipation?.score || '-'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* الإجازات */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Award className="text-purple-500" /> الإجازات</h2>
          {ijazat.length === 0 ? <p className="text-gray-500 text-sm">لا يوجد إجازات.</p> : (
            <div className="space-y-3">
              {ijazat.map(i => (
                <div key={i._id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-semibold">{i.description}</p>
                  <p className="text-xs text-gray-500">{i.matnName}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
