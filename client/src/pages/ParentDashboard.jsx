import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { LogOut, BookOpen, Calendar, Award, Loader2, Bell, MessageSquare, Send, CheckCircle, XCircle, Clock, AlertCircle, Trophy, ChevronDown, ChevronUp, Star, Coins } from 'lucide-react';

export default function ParentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [student, setStudent] = useState(null);
  const [quran, setQuran] = useState([]);
  const [ijazat, setIjazat] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [badges, setBadges] = useState([]);
  const [school, setSchool] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [replyingTo, setReplyingTo] = useState(null);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitMessage, setVisitMessage] = useState('');
  const [totalPoints, setTotalPoints] = useState(0);
  const [pointsHistory, setPointsHistory] = useState([]);
  const [autoEval, setAutoEval] = useState({ stars: 0, label: '', studentPoints: 0, schoolAverage: 0, percentage: 0 });
  const [replyText, setReplyText] = useState('');

  const [openSections, setOpenSections] = useState({
    attendance: false,
    quran: false,
    competitions: false,
    ijazat: false,
    evaluations: false,
    badges: false,
    points: false,
  });

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  useEffect(() => {
    // التحقق من الحضور اليومي (مفتاح خاص بكل ولي أمر)
    if (!user?.id) return;
    const today = new Date().toISOString().split('T')[0];
    const lastVisit = localStorage.getItem(`parentLastVisit_${user.id}`);
    if (lastVisit !== today) {
      setShowVisitModal(true);
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.studentId) { setLoading(false); return; }
      try {
        const [studentRes, schoolRes, quranRes, ijazatRes, compRes, attRes, evalRes, badgeRes, notifRes, pointsRes, autoEvalRes] = await Promise.all([
          api.get('/students'),
          api.get('/school'),
          api.get(`/quran/student/${user.studentId}`),
          api.get(`/ijazat/student/${user.studentId}`),
          api.get('/competitions'),
          api.get(`/attendance/student/${user.studentId}`),
          api.get(`/evaluations/student/${user.studentId}`),
          api.get(`/badges/student/${user.studentId}`),
          api.get('/notifications'),
          api.get(`/points/${user.studentId}`)
        ]);
        
        const foundStudent = studentRes.data.students.find(s => s._id === user.studentId);
        setStudent(foundStudent);
        setSchool(schoolRes.data.school);
        setQuran(quranRes.data.progress || []);
        setIjazat(ijazatRes.data.ijazat || []);
        setAttendance(attRes.data.records || []);
        setEvaluations(evalRes.data.evaluations || []);
        setBadges(badgeRes.data.badges || []);
        setTotalPoints(pointsRes.data.totalPoints || 0);
        setPointsHistory(pointsRes.data.history || []);
        setAutoEval(autoEvalRes.data || { stars: 0, label: '', studentPoints: 0, schoolAverage: 0, percentage: 0 });
        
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

  const handleVisit = async () => {
    try {
      const res = await api.post('/points/parent-visit');
      setVisitMessage(res.data.message);
      setTotalPoints(res.data.totalPoints);
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`parentLastVisit_${user.id}`, today);
      setTimeout(() => {
        setShowVisitModal(false);
        setVisitMessage('');
      }, 3000);
    } catch (err) {
      toast.error('فشل تسجيل الحضور');
    }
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

  const statusLabels = {
    present: { label: 'حاضر', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    absent: { label: 'غائب', color: 'bg-red-100 text-red-700', icon: XCircle },
    late: { label: 'متأخر', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    excused: { label: 'مستأذن', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 pb-12">
      <header className="bg-white shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {school?.logoBase64 ? (
              <img src={school.logoBase64} alt="شعار" className="w-10 h-10 object-contain rounded-lg bg-gray-50 p-1 border" />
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

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-4">
        {student && (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-blue-100 flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">{student.name?.charAt(0)}</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{student.name}</h2>
              <p className="text-gray-500 mt-1">{student.gender === 'male' ? 'ذكر' : 'أنثى'}</p>
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg border border-emerald-200">
                <Coins size={16} className="text-emerald-600" />
                <span className="text-sm font-bold text-emerald-700">رصيد النقاط: {totalPoints}</span>
              </div>
            </div>
          </div>
        )}

        {/* قسم النقاط */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('points')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Coins className="text-emerald-500" size={20} /><span className="font-bold text-gray-800">النقاط</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{pointsHistory.length}</span></div>
            {openSections.points ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.points && (
            <div className="p-4 border-t border-gray-100">
              <div className="mb-4 p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-md"><Coins size={24} /></div>
                <div>
                  <p className="text-sm text-gray-500">الرصيد الإجمالي</p>
                  <p className="text-3xl font-bold text-emerald-700">{totalPoints}</p>
                </div>
              </div>
              {autoEval.stars > 0 && (
                <div className="mb-4 p-3 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border border-amber-200">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-bold text-amber-700">التقييم التلقائي (هذا الشهر):</span>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => <Star key={s} size={16} className={s <= autoEval.stars ? 'text-amber-500 fill-amber-500' : 'text-gray-300'} />)}
                    </div>
                    <span className="text-sm font-bold text-amber-700">{autoEval.label}</span>
                  </div>
                  <p className="text-xs text-gray-600">نقاطك: {autoEval.studentPoints} | متوسط المدرسة: {autoEval.schoolAverage} | النسبة: {autoEval.percentage}%</p>
                </div>
              )}
              {pointsHistory.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد سجلات نقاط.</p> : (
                <div className="space-y-2">
                  {pointsHistory.map(entry => (
                    <div key={entry._id} className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl font-bold text-emerald-700">+{entry.points}</span>
                          <span className="text-xs text-gray-500">نقطة</span>
                        </div>
                        <p className="text-sm text-gray-700 font-medium">{entry.reason}</p>
                        <p className="text-xs text-gray-400 mt-1">بواسطة: {entry.teacherName || '-'} | {new Date(entry.date).toLocaleDateString('ar-DZ')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* قسم التقييمات */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('evaluations')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Star className="text-amber-500" size={20} /><span className="font-bold text-gray-800">التقييمات</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{evaluations.length}</span></div>
            {openSections.evaluations ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.evaluations && (
            <div className="p-4 border-t border-gray-100">
              {evaluations.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد تقييمات.</p> : (
                <div className="space-y-3">
                  {evaluations.map(ev => (
                    <div key={ev._id} className="p-4 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg">
                      <div className="flex items-center gap-1 mb-2">{[1,2,3,4,5].map(star => <Star key={star} size={16} className={star <= ev.stars ? 'text-amber-500 fill-amber-500' : 'text-gray-300'} />)}</div>
                      {ev.behaviorNote && <p className="text-sm text-gray-700">{ev.behaviorNote}</p>}
                      <p className="text-xs text-gray-400 mt-2">بواسطة: {ev.teacherName}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* قسم الشارات */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('badges')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Award className="text-purple-500" size={20} /><span className="font-bold text-gray-800">الشارات</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{badges.length}</span></div>
            {openSections.badges ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.badges && (
            <div className="p-4 border-t border-gray-100">
              {badges.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد شارات.</p> : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {badges.map(b => (
                    <div key={b._id} className="p-3 bg-indigo-50 rounded-xl text-center">
                      <div className="text-3xl mb-1">{b.icon || '🏆'}</div>
                      <p className="font-bold text-gray-800 text-sm">{b.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* قسم الحضور */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('attendance')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Calendar className="text-amber-500" size={20} /><span className="font-bold text-gray-800">سجل الحضور</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{attendance.length}</span></div>
            {openSections.attendance ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.attendance && (
            <div className="p-4 border-t border-gray-100">
              {attendance.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد سجلات حضور.</p> : (
                <div className="space-y-2">
                  {attendance.map(a => {
                    const st = statusLabels[a.status] || statusLabels.present;
                    const Icon = st.icon;
                    return (
                      <div key={a._id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                        <span className="font-medium">{new Date(a.date).toLocaleDateString('ar-DZ')}</span>
                        <span className={`text-xs px-2 py-1 rounded flex items-center gap-1 ${st.color}`}><Icon size={12} /> {st.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* قسم الحفظ */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('quran')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><BookOpen className="text-blue-500" size={20} /><span className="font-bold text-gray-800">سجل الحفظ</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{quran.length}</span></div>
            {openSections.quran ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.quran && (
            <div className="p-4 border-t border-gray-100">
              {quran.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد سجلات حفظ.</p> : (
                <div className="space-y-2">
                  {quran.map(q => (
                    <div key={q._id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                      <p className="text-sm font-medium">{q.category === 'quran' ? `سورة ${q.fromSurah}` : q.customTitle}</p>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{q.type === 'memorized' ? 'حفظ' : 'مراجعة'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* قسم المسابقات */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('competitions')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Trophy className="text-amber-500" size={20} /><span className="font-bold text-gray-800">المسابقات</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{competitions.length}</span></div>
            {openSections.competitions ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.competitions && (
            <div className="p-4 border-t border-gray-100">
              {competitions.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لم يشارك في أي مسابقة.</p> : (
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
          )}
        </div>

        {/* قسم الإجازات */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <button onClick={() => toggleSection('ijazat')} className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-all">
            <div className="flex items-center gap-2"><Award className="text-purple-500" size={20} /><span className="font-bold text-gray-800">الإجازات</span><span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{ijazat.length}</span></div>
            {openSections.ijazat ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
          {openSections.ijazat && (
            <div className="p-4 border-t border-gray-100">
              {ijazat.length === 0 ? <p className="text-gray-500 text-sm text-center py-4">لا يوجد إجازات.</p> : (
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
          )}
        </div>
      </main>
    
      {/* نافذة الحضور اليومي */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-3xl">👋</span>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">مرحباً بك!</h3>
            <p className="text-gray-500 mb-4">شكراً لمتابعة ابنكم. اضغط على الزر لتأكيد حضورك اليومي.</p>
            {visitMessage && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                {visitMessage}
              </div>
            )}
            <button
              onClick={handleVisit}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md"
            >
              حضرت اليوم ✅
            </button>
            <p className="text-xs text-gray-400 mt-3">حضورك يمنح ابنك نقطة تحفيزية</p>
          </div>
        </div>
      )}
    </div>
  );
}







