import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Award, Loader2, Plus, X, Printer, Edit, Trash2 } from 'lucide-react';
import Header from '../components/Header';

export default function Ijazat() {
  const [students, setStudents] = useState([]);
  const [ijazat, setIjazat] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editId, setEditId] = useState(null); // لتحديد ما إذا كنا نعدل أم نضيف
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({ type: '', matnName: '', description: '', sheikhName: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, iRes] = await Promise.all([api.get('/students'), api.get('/ijazat')]);
      setStudents(sRes.data.students || []);
      setIjazat(iRes.data.ijazat || []);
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
    setForm({ type: '', matnName: '', description: '', sheikhName: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (student, ijazah) => {
    setSelectedStudent(student);
    setEditId(ijazah._id);
    setForm({ type: ijazah.type, matnName: ijazah.matnName, description: ijazah.description, sheikhName: ijazah.sheikhName });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الإجازة؟')) return;
    try {
      await api.delete(`/ijazat/${id}`);
      toast.success('تم حذف الإجازة');
      fetchData();
    } catch (err) { toast.error('فشل الحذف'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/ijazat/${editId}`, form);
        toast.success('تم تعديل الإجازة');
      } else {
        await api.post('/ijazat', { ...form, studentId: selectedStudent._id });
        toast.success('تم إضافة الإجازة');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error('فشل الحفظ');
    } finally {
      setSaving(false);
    }
  };

  // تصفية الإجازات مع التأكد من مقارنة النص الصحيح (ID)
  const getStudentIjazat = (studentId) => {
    return ijazat.filter(i => {
      const idToCompare = i.studentId?._id || i.studentId;
      return idToCompare === studentId;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="إدارة الإجازات" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">سجل الإجازات</h2>
            <p className="text-gray-500 text-sm mt-1">اختر الطفل لإضافة إجازة جديدة أو عرض إجازاته السابقة.</p>
          </div>
          <div className="text-sm font-medium bg-purple-100 text-purple-700 px-4 py-2 rounded-lg">
            إجمالي الإجازات: {ijazat.length}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-purple-500" size={48} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((s) => {
              const studentIjazat = getStudentIjazat(s._id);
              
              return (
                <div key={s._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col">
                  <div className="p-5 border-b border-gray-50 flex items-center gap-4 bg-gradient-to-r from-gray-50 to-white">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-sm">
                      {s.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{s.name}</h3>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">{studentIjazat.length} إجازة مسجلة</p>
                    </div>
                  </div>

                  <div className="p-5 flex-1 bg-white">
                    {studentIjazat.length > 0 ? (
                      <div className="space-y-3">
                        {studentIjazat.map(i => (
                          <div key={i._id} className="p-3 bg-gray-50 rounded-xl border flex justify-between items-center group">
                            <div>
                              <p className="text-sm font-bold text-gray-800">{i.matnName}</p>
                              <p className="text-xs text-gray-500 mt-1">{i.type}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <button onClick={() => handleOpenEdit(s, i)} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded" title="تعديل"><Edit size={16} /></button>
                              <button onClick={() => handleDelete(i._id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded" title="حذف"><Trash2 size={16} /></button>
                              <Link to={`/ijazat/print/${i._id}`} className="p-1.5 text-purple-500 hover:bg-purple-100 rounded" title="طباعة"><Printer size={16} /></Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 text-center py-4">لا يوجد إجازات بعد.</p>
                    )}
                  </div>

                  <div className="p-4 bg-gray-50 border-t border-gray-100">
                    <button onClick={() => handleOpenAdd(s)} className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-all">
                      <Plus size={18} /> إضافة إجازة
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
            <div className="p-5 border-b flex justify-between items-center bg-purple-50">
              <h3 className="text-lg font-bold text-purple-900">{editId ? 'تعديل إجازة' : 'إضافة إجازة'} للطفل: {selectedStudent.name}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input placeholder="نوع الإجازة" value={form.type} onChange={e => setForm({...form, type: e.target.value})} required className="w-full px-4 py-2.5 border rounded-lg" />
              <input placeholder="اسم المتن" value={form.matnName} onChange={e => setForm({...form, matnName: e.target.value})} required className="w-full px-4 py-2.5 border rounded-lg" />
              <input placeholder="الوصف" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required className="w-full px-4 py-2.5 border rounded-lg" />
              <input placeholder="اسم الشيخ المجيز" value={form.sheikhName} onChange={e => setForm({...form, sheikhName: e.target.value})} required className="w-full px-4 py-2.5 border rounded-lg" />
              <button type="submit" disabled={saving} className="w-full py-3 bg-purple-600 text-white rounded-lg font-bold">{saving ? 'حفظ...' : 'حفظ الإجازة'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
