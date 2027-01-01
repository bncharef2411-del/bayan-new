import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowRight, BookOpen, Calendar, Award, User, Phone, Loader2, Star, Plus, X, Trash2, Pencil, Coins } from 'lucide-react';

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(true);
  const [quran, setQuran] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [ijazat, setIjazat] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [badges, setBadges] = useState([]);
  const [totalPoints, setTotalPoints] = useState(0);

  // نموذج التقييم
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [evalForm, setEvalForm] = useState({ stars: 5, behaviorNote: '', teacherName: '' });
  const [saving, setSaving] = useState(false);

  // نموذج الشارة
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [badgeForm, setBadgeForm] = useState({ title: '', description: '', icon: '🏆' });

  // نموذج النقاط
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [pointsForm, setPointsForm] = useState({ points: 1, reason: '' });

  // نموذج تعديل النقاط + قائمة history
  const [showEditPointModal, setShowEditPointModal] = useState(false);
  const [editingPoint, setEditingPoint] = useState(null);
  const [editPointForm, setEditPointForm] = useState({ points: 1, reason: '' });
  const [pointsHistory, setPointsHistory] = useState([]);
  const [pointId, setPointId] = useState(null);
  const [autoEval, setAutoEval] = useState({ stars: 0, label: '', studentPoints: 0, schoolAverage: 0, percentage: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentsRes = await api.get('/students');
        const found = studentsRes.data.students.find(s => s._id === id);
        setStudent(found);
        if (found) {
          const [q, a, i, ev, b, pts, autoEvalRes] = await Promise.allSettled([
            api.get(`/quran/student/${id}`),
            api.get(`/attendance/student/${id}`),
            api.get(`/ijazat/student/${id}`),
            api.get(`/evaluations/student/${id}`),
            api.get(`/badges/student/${id}`),
            api.get(`/points/${id}`),
            api.get(`/points/auto-evaluation/${id}`)
          ]);
          if (q.status === 'fulfilled') setQuran(q.value.data.progress || []);
          if (a.status === 'fulfilled') setAttendance(a.value.data.records || []);
          if (i.status === 'fulfilled') setIjazat(i.value.data.ijazat || []);
          if (ev.status === 'fulfilled') setEvaluations(ev.value.data.evaluations || []);
          if (b.status === 'fulfilled') setBadges(b.value.data.badges || []);
          if (pts.status === 'fulfilled') {
            setTotalPoints(pts.value.data.totalPoints || 0);
            setPointsHistory(pts.value.data.history || []);
            setPointId(pts.value.data.pointId || null);
          }
          if (autoEvalRes.status === 'fulfilled') {
            setAutoEval(autoEvalRes.value.data || { stars: 0, label: '', studentPoints: 0, schoolAverage: 0, percentage: 0 });
          }
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleEvalSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/evaluations', { ...evalForm, studentId: id });
      toast.success('تم حفظ التقييم');
      setShowEvalModal(false);
      setEvalForm({ stars: 5, behaviorNote: '', teacherName: '' });
      // إعادة جلب التقييمات
      const ev = await api.get(`/evaluations/student/${id}`);
      setEvaluations(ev.data.evaluations || []);
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  const handleBadgeSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/badges', { ...badgeForm, studentId: id });
      toast.success('تم منح الشارة');
      setShowBadgeModal(false);
      setBadgeForm({ title: '', description: '', icon: '🏆' });
      const b = await api.get(`/badges/student/${id}`);
      setBadges(b.data.badges || []);
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  const handlePointsSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/points/teacher-award', { ...pointsForm, studentId: id });
      toast.success(res.data.message || 'تم منح النقاط');
      setTotalPoints(res.data.totalPoints);
      setShowPointsModal(false);
      setPointsForm({ points: 1, reason: '' });
      fetchPoints();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل منح النقاط'); } finally { setSaving(false); }
  };

  const fetchPoints = async () => {
    try {
      const res = await api.get(`/points/${id}`);
      setTotalPoints(res.data.totalPoints || 0);
      setPointsHistory(res.data.history || []);
      setPointId(res.data.pointId || null);
    } catch (err) { console.error(err); }
  };

  const handleEditPoint = (entry) => {
    setEditingPoint(entry);
    setEditPointForm({ points: entry.points, reason: entry.reason });
    setShowEditPointModal(true);
  };

  const handleEditPointSubmit = async (e) => {
    e.preventDefault();
    if (!pointId || !editingPoint) return;
    setSaving(true);
    try {
      const res = await api.put(`/points/${pointId}/history/${editingPoint._id}`, editPointForm);
      toast.success(res.data.message || 'تم التعديل');
      setTotalPoints(res.data.totalPoints);
      setShowEditPointModal(false);
      fetchPoints();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل التعديل'); } finally { setSaving(false); }
  };

  const handleDeletePoint = async (entry) => {
    if (!pointId) return;
    if (!confirm(`هل تريد حذف ${entry.points} نقطة (${entry.reason})؟`)) return;
    try {
      const res = await api.delete(`/points/${pointId}/history/${entry._id}`);
      toast.success(res.data.message || 'تم الحذف');
      setTotalPoints(res.data.totalPoints);
      fetchPoints();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل الحذف'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;
  if (!student) return <div className="text-center py-20 text-gray-500">الطفل غير موجود</div>;

  const tabs = [
    { id: 'info', label: 'البيانات', icon: User },
    { id: 'quran', label: 'الحفظ', icon: BookOpen },
    { id: 'attendance', label: 'الحضور', icon: Calendar },
    { id: 'ijazat', label: 'الإجازات', icon: Award },
    { id: 'evaluations', label: 'التقييمات', icon: Star },
    { id: 'badges', label: 'الشارات', icon: Award },
    { id: 'points', label: 'النقاط', icon: Coins },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <header className="bg-white shadow-sm border-b mb-6"><div className="max-w-7xl mx-auto px-6 py-4"><Link to="/students" className="text-gray-500 hover:text-emerald-600 flex items-center gap-1 text-sm font-medium"><ArrowRight size={18} /> عودة للأطفال</Link></div></header>
      <main className="max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6 border flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">{student.name?.charAt(0)}</div>
          <div><h1 className="text-2xl font-bold text-gray-800">{student.name}</h1><p className="text-gray-500 flex items-center gap-2 mt-1"><User size={16} /> {student.gender === 'male' ? 'ذكر' : 'أنثى'} | {student.parentPhone && <Phone size={16} />} {student.parentPhone}</p><p className="text-sm font-bold text-amber-600 mt-2">⭐ رصيد النقاط: {totalPoints}</p></div>
        </div>
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(t => { const Icon = t.icon; return (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-gray-600 border'}`}><Icon size={18} /> {t.label}</button>
          ); })}
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border min-h-[300px]">
          {activeTab === 'info' && (<div><h3 className="text-lg font-bold mb-4">البيانات الشخصية</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg"><p className="text-sm text-gray-500">تاريخ الميلاد</p><p className="font-medium">{student.birthDate ? new Date(student.birthDate).toLocaleDateString('ar-DZ') : 'غير محدد'}</p></div>
            <div className="p-4 bg-gray-50 rounded-lg"><p className="text-sm text-gray-500">ولي الأمر</p><p className="font-medium">{student.parentName || 'غير محدد'}</p></div>
          </div></div>)}
          {activeTab === 'quran' && (<div><h3 className="text-lg font-bold mb-4">سجل الحفظ</h3>{quran.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد سجلات</p> : <div className="space-y-3">{quran.map(q => <div key={q._id} className="p-4 border rounded-lg flex justify-between"><div><p className="font-semibold">سورة {q.fromSurah} - {q.toSurah}</p><p className="text-sm text-gray-500">الشيخ: {q.teacherName}</p></div><span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{q.type === 'memorized' ? 'حفظ' : 'مراجعة'}</span></div>)}</div>}</div>)}
          {activeTab === 'attendance' && (<div><h3 className="text-lg font-bold mb-4">سجل الحضور</h3>{attendance.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد سجلات</p> : <div className="space-y-2">{attendance.map(a => <div key={a._id} className="p-3 border rounded-lg flex justify-between"><span>{new Date(a.date).toLocaleDateString('ar-DZ')}</span><span className={`text-xs px-2 py-1 rounded ${a.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{a.status === 'present' ? 'حاضر' : 'غائب'}</span></div>)}</div>}</div>)}
          {activeTab === 'ijazat' && (<div><h3 className="text-lg font-bold mb-4">سجل الإجازات</h3>{ijazat.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد إجازات</p> : <div className="space-y-3">{ijazat.map(i => <div key={i._id} className="p-4 border rounded-lg bg-gradient-to-br from-amber-50 to-yellow-50"><p className="font-semibold">{i.description}</p><p className="text-sm text-gray-500">المتن: {i.matnName}</p></div>)}</div>}</div>)}
          
          {/* التقييمات */}
          {activeTab === 'evaluations' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">التقييمات</h3>
                <button onClick={() => setShowEvalModal(true)} className="flex items-center gap-1 text-sm bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg hover:bg-amber-200"><Plus size={16} /> إضافة تقييم</button>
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
              {evaluations.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد تقييمات بعد</p> : (
                <div className="space-y-3">
                  {evaluations.map(ev => (
                    <div key={ev._id} className="p-4 border rounded-lg bg-gradient-to-br from-amber-50 to-yellow-50">
                      <div className="flex items-center gap-1 mb-2">
                        {[1,2,3,4,5].map(star => (
                          <Star key={star} size={16} className={star <= ev.stars ? 'text-amber-500 fill-amber-500' : 'text-gray-300'} />
                        ))}
                      </div>
                      {ev.behaviorNote && <p className="text-sm text-gray-700">{ev.behaviorNote}</p>}
                      <p className="text-xs text-gray-400 mt-2">بواسطة: {ev.teacherName} | {new Date(ev.date).toLocaleDateString('ar-DZ')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* النقاط */}
          {activeTab === 'points' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">سجل النقاط</h3>
                <button onClick={() => setShowPointsModal(true)} className="flex items-center gap-1 text-sm bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-200"><Plus size={16} /> منح نقاط</button>
              </div>
              <div className="mb-4 p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-md"><Coins size={24} /></div>
                  <div>
                    <p className="text-sm text-gray-500">الرصيد الإجمالي</p>
                    <p className="text-3xl font-bold text-emerald-700">{totalPoints}</p>
                  </div>
                </div>
              </div>
              {pointsHistory.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد سجلات نقاط بعد</p> : (
                <div className="space-y-3">
                  {pointsHistory.map(entry => (
                    <div key={entry._id} className="p-4 border rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl font-bold text-emerald-700">+{entry.points}</span>
                          <span className="text-sm text-gray-500">نقطة</span>
                        </div>
                        <p className="text-sm text-gray-700 font-medium">{entry.reason}</p>
                        <p className="text-xs text-gray-400 mt-1">بواسطة: {entry.teacherName || '-'} | {new Date(entry.date).toLocaleDateString('ar-DZ')}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleEditPoint(entry)} className="p-2 text-amber-600 hover:bg-amber-100 rounded-lg transition-all" title="تعديل"><Pencil size={16} /></button>
                        <button onClick={() => handleDeletePoint(entry)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all" title="حذف"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* الشارات */}
          {activeTab === 'badges' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">الشارات</h3>
                <button onClick={() => setShowBadgeModal(true)} className="flex items-center gap-1 text-sm bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200"><Plus size={16} /> منح شارة</button>
                <button onClick={() => setShowPointsModal(true)} className="flex items-center gap-1 text-sm bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-200"><Plus size={16} /> منح نقاط</button>
              </div>
              {badges.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد شارات بعد</p> : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {badges.map(b => (
                    <div key={b._id} className="p-4 border rounded-xl text-center bg-gradient-to-br from-indigo-50 to-purple-100 shadow-sm">
                      <div className="text-4xl mb-2">{b.icon || '🏆'}</div>
                      <p className="font-bold text-gray-800">{b.title}</p>
                      {b.description && <p className="text-xs text-gray-500 mt-1">{b.description}</p>}
                      <p className="text-[10px] text-gray-400 mt-2">{new Date(b.earnedAt).toLocaleDateString('ar-DZ')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* نافذة إضافة تقييم */}
      {showEvalModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">إضافة تقييم</h3>
              <button onClick={() => setShowEvalModal(false)} className="text-gray-400"><X size={24} /></button>
            </div>
            <form onSubmit={handleEvalSubmit} className="space-y-3">
              <div className="flex gap-2 items-center">
                <span className="text-sm">النجوم:</span>
                {[1,2,3,4,5].map(star => (
                  <button type="button" key={star} onClick={() => setEvalForm({...evalForm, stars: star})}>
                    <Star size={24} className={star <= evalForm.stars ? 'text-amber-500 fill-amber-500' : 'text-gray-300'} />
                  </button>
                ))}
              </div>
              <input placeholder="ملاحظة سلوكية..." value={evalForm.behaviorNote} onChange={e => setEvalForm({...evalForm, behaviorNote: e.target.value})} className="w-full p-2 border rounded" />
              <input placeholder="اسم المعلم" value={evalForm.teacherName} onChange={e => setEvalForm({...evalForm, teacherName: e.target.value})} required className="w-full p-2 border rounded" />
              <button type="submit" disabled={saving} className="w-full py-2 bg-amber-600 text-white rounded font-bold">{saving ? 'حفظ...' : 'حفظ التقييم'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة منح نقاط */}
      {showPointsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">منح نقاط</h3>
              <button onClick={() => setShowPointsModal(false)} className="text-gray-400"><X size={24} /></button>
            </div>
            <form onSubmit={handlePointsSubmit} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">عدد النقاط (1 - 100)</label>
                <input type="number" min="1" max="100" value={pointsForm.points} onChange={e => setPointsForm({...pointsForm, points: parseInt(e.target.value) || 1})} required className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">السبب</label>
                <input placeholder="مثال: مشاركة ممتازة في الحلقة" value={pointsForm.reason} onChange={e => setPointsForm({...pointsForm, reason: e.target.value})} required className="w-full p-2 border rounded" />
              </div>
              <button type="submit" disabled={saving} className="w-full py-2 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700">{saving ? 'حفظ...' : 'منح النقاط'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة تعديل النقاط */}
      {showEditPointModal && editingPoint && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">تعديل النقاط</h3>
              <button onClick={() => setShowEditPointModal(false)} className="text-gray-400"><X size={24} /></button>
            </div>
            <form onSubmit={handleEditPointSubmit} className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">عدد النقاط (1 - 100)</label>
                <input type="number" min="1" max="100" value={editPointForm.points} onChange={e => setEditPointForm({...editPointForm, points: parseInt(e.target.value) || 1})} required className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">السبب</label>
                <input placeholder="السبب" value={editPointForm.reason} onChange={e => setEditPointForm({...editPointForm, reason: e.target.value})} required className="w-full p-2 border rounded" />
              </div>
              <button type="submit" disabled={saving} className="w-full py-2 bg-amber-600 text-white rounded font-bold hover:bg-amber-700">{saving ? 'حفظ...' : 'حفظ التعديل'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة منح شارة */}
      {showBadgeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">منح شارة</h3>
              <button onClick={() => setShowBadgeModal(false)} className="text-gray-400"><X size={24} /></button>
            </div>
            <form onSubmit={handleBadgeSubmit} className="space-y-3">
              <input placeholder="عنوان الشارة (مثال: حافظ جزء عم)" value={badgeForm.title} onChange={e => setBadgeForm({...badgeForm, title: e.target.value})} required className="w-full p-2 border rounded" />
              <input placeholder="وصف الشارة" value={badgeForm.description} onChange={e => setBadgeForm({...badgeForm, description: e.target.value})} className="w-full p-2 border rounded" />
              <input placeholder="أيقونة (emoji)" value={badgeForm.icon} onChange={e => setBadgeForm({...badgeForm, icon: e.target.value})} className="w-full p-2 border rounded" />
              <button type="submit" disabled={saving} className="w-full py-2 bg-indigo-600 text-white rounded font-bold">{saving ? 'حفظ...' : 'منح الشارة'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}













