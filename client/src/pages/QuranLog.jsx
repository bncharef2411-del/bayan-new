import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { BookOpen, Loader2, Plus, X, Printer, Edit, Trash2, FileText, Award } from 'lucide-react';
import Header from '../components/Header';

export default function QuranLog() {
  const [students, setStudents] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // الحالة الافتراضية
  const [form, setForm] = useState({
    type: 'memorized', category: 'quran', customTitle: '', 
    fromSurah: '', toSurah: '', fromAyah: '', toAyah: '', juzNumber: '', hizbNumber: '', teacherName: '', notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([api.get('/students'), api.get('/quran')]);
      setStudents(sRes.data.students || []);
      setProgress(pRes.data.progress || []);
    } catch (err) {
      toast.error('حدث خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpenAdd = (student) => {
    setSelectedStudent(student);
    setEditId(null);
    setForm({ type: 'memorized', category: 'quran', customTitle: '', fromSurah: '', toSurah: '', fromAyah: '', toAyah: '', juzNumber: '', hizbNumber: '', teacherName: '', notes: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (student, record) => {
    setSelectedStudent(student);
    setEditId(record._id);
    setForm({ 
      type: record.type, 
      category: record.category || 'quran', 
      customTitle: record.customTitle || '', 
      fromSurah: record.fromSurah || '', toSurah: record.toSurah || '', 
      fromAyah: record.fromAyah || '', toAyah: record.toAyah || '', 
      juzNumber: record.juzNumber || '', hizbNumber: record.hizbNumber || '', 
      teacherName: record.teacherName, notes: record.notes || '' 
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا السجل؟')) return;
    try {
      await api.delete(`/quran/${id}`);
      toast.success('تم حذف السجل');
      fetchData();
    } catch (err) { toast.error('فشل الحذف'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/quran/${editId}`, form);
        toast.success('تم تعديل السجل');
      } else {
        await api.post('/quran', { ...form, studentId: selectedStudent._id });
        toast.success('تم إضافة السجل');
      }
      setShowModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل الحفظ'); } finally { setSaving(false); }
  };

  const getStudentProgress = (studentId) => {
    return progress.filter(p => {
      const idToCompare = p.studentId?._id || p.studentId;
      return idToCompare === studentId;
    });
  };

  // دالة مساعدة لتحديد النوع (سورة أم متن)
  const getRecordTitle = (record) => {
    if (record.category === 'quran') {
      return `سورة ${record.fromSurah} ${record.toAyah ? `(آية ${record.fromAyah} - ${record.toAyah})` : ''}`;
    }
    return record.customTitle || 'سجل مخصص';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="سجل الحفظ" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">سجل الحفظ والتلقين</h2>
            <p className="text-gray-500 text-sm mt-1">سجل حفظ القرآن، المتون، الأنساب، أو أي مادة أخرى.</p>
          </div>
          <div className="text-sm font-medium bg-blue-100 text-blue-700 px-4 py-2 rounded-lg">
            إجمالي السجلات: {progress.length}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={48} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((s) => {
              const studentProgress = getStudentProgress(s._id);
              return (
                <div key={s._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col">
                  <div className="p-5 border-b border-gray-50 flex items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-sm">
                      {s.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{s.name}</h3>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">{studentProgress.length} سجل</p>
                    </div>
                  </div>

                  <div className="p-5 flex-1 bg-white">
                    {studentProgress.length > 0 ? (
                      <div className="space-y-3">
                        {studentProgress.slice(0, 3).map(p => (
                          <div key={p._id} className="p-3 bg-gray-50 rounded-xl border flex justify-between items-center group">
                            <div>
                              <p className="text-sm font-bold text-gray-800">{getRecordTitle(p)}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                                  {p.category === 'quran' ? 'قرآن' : p.category === 'matn' ? 'متن' : p.category === 'nasab' ? 'نسب' : 'أخرى'}
                                </span>
                                <p className="text-xs text-gray-500">{p.teacherName}</p>
                              </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <button onClick={() => handleOpenEdit(s, p)} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded"><Edit size={16} /></button>
                              <button onClick={() => handleDelete(p._id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded"><Trash2 size={16} /></button>
                              <Link to={`/quran/print/${p._id}`} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded"><Printer size={16} /></Link>
                            </div>
                          </div>
                        ))}
                        {studentProgress.length > 3 && <p className="text-xs text-center text-gray-400">+ {studentProgress.length - 3} سجلات أخرى</p>}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 text-center py-4">لا يوجد سجلات بعد.</p>
                    )}
                  </div>

                  <div className="p-4 bg-gray-50 border-t border-gray-100">
                    <button onClick={() => handleOpenAdd(s)} className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
                      <Plus size={18} /> إضافة سجل
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-blue-50">
              <h3 className="text-lg font-bold text-blue-900">{editId ? 'تعديل سجل' : 'إضافة سجل'} للطفل: {selectedStudent.name}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-3 max-h-[80vh] overflow-y-auto">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع المادة</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full p-2 border rounded bg-blue-50 font-bold text-blue-900 outline-none">
                  <option value="quran">القرآن الكريم</option>
                  <option value="matn">متن علمي (تحفة، آجرومية...)</option>
                  <option value="nasab">نسب</option>
                  <option value="other">أخرى</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">حالة الحفظ</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full p-2 border rounded">
                  <option value="memorized">حفظ جديد</option>
                  <option value="review">مراجعة</option>
                  <option value="recitation">تلاوة/قراءة</option>
                </select>
              </div>

              {/* حقول القرآن فقط */}
              {form.category === 'quran' ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <input placeholder="من سورة" value={form.fromSurah} onChange={e => setForm({...form, fromSurah: e.target.value})} required className="w-full p-2 border rounded" />
                    <input placeholder="إلى سورة" value={form.toSurah} onChange={e => setForm({...form, toSurah: e.target.value})} required className="w-full p-2 border rounded" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="من آية (رقم)" value={form.fromAyah} onChange={e => setForm({...form, fromAyah: e.target.value})} className="w-full p-2 border rounded" />
                    <input type="number" placeholder="إلى آية (رقم)" value={form.toAyah} onChange={e => setForm({...form, toAyah: e.target.value})} className="w-full p-2 border rounded" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="الجزء (1-30)" value={form.juzNumber} onChange={e => setForm({...form, juzNumber: e.target.value})} className="w-full p-2 border rounded" />
                    <input type="number" placeholder="الحزب (1-60)" value={form.hizbNumber} onChange={e => setForm({...form, hizbNumber: e.target.value})} className="w-full p-2 border rounded" />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">عنوان المادة أو الدرس</label>
                  <input placeholder="مثال: متن الآجرومية، نسب قبيلة..." value={form.customTitle} onChange={e => setForm({...form, customTitle: e.target.value})} required className="w-full p-2 border rounded" />
                </div>
              )}

              <input placeholder="اسم الشيخ/المعلم" value={form.teacherName} onChange={e => setForm({...form, teacherName: e.target.value})} required className="w-full p-2 border rounded" />
              <input placeholder="ملاحظات إضافية" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full p-2 border rounded" />
              
              <button type="submit" disabled={saving} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold mt-2">{saving ? 'حفظ...' : 'حفظ السجل'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
