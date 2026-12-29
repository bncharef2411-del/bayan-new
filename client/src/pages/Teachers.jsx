import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Users, Plus, Loader2, Edit, Trash2, Mail, Phone, CreditCard, X } from 'lucide-react';
import Header from '../components/Header';

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', tagId: '' });
  const [saving, setSaving] = useState(false);

  // نافذة مسح البطاقة
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanValue, setScanValue] = useState('');
  const scanInputRef = useRef(null);

  const fetchTeachers = async () => {
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data.teachers || []);
    } catch (err) { toast.error('فشل جلب المعلمين'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchTeachers(); }, []);

  useEffect(() => {
    if (showScanModal) {
      setScanValue('');
      setTimeout(() => scanInputRef.current?.focus(), 100);
    }
  }, [showScanModal]);

  const handleOpenAdd = () => {
    setEditId(null);
    setForm({ name: '', email: '', phone: '', password: '', tagId: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (teacher) => {
    setEditId(teacher._id);
    setForm({ name: teacher.name, email: teacher.email, phone: teacher.phone || '', password: '', tagId: teacher.tagId || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) await api.put(`/teachers/${editId}`, form);
      else await api.post('/teachers', form);
      toast.success('تم الحفظ');
      setShowModal(false);
      fetchTeachers();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل الحفظ'); } finally { setSaving(false); }
  };

  const handleScanSubmit = (e) => {
    e.preventDefault();
    if (scanValue.trim()) {
      setForm(prev => ({ ...prev, tagId: scanValue.trim() }));
      setShowScanModal(false);
      setScanValue('');
      toast.success('تم مسح البطاقة');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المعلم؟')) return;
    try {
      await api.delete(`/teachers/${id}`);
      toast.success('تم حذف المعلم');
      fetchTeachers();
    } catch (err) { toast.error('فشل الحذف'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="المعلمون" />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <div><h2 className="text-2xl font-bold text-gray-800">المعلمون</h2><p className="text-gray-500 text-sm">{teachers.length} معلم مسجل</p></div>
          <button onClick={handleOpenAdd} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-700 transition-all">
            <Plus size={18} /> إضافة معلم
          </button>
        </div>

        {loading ? <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div> : teachers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border"><Users className="mx-auto text-gray-300 mb-4" size={64} /><h3 className="text-xl font-bold text-gray-700">لا يوجد معلمون</h3></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map(t => (
              <div key={t._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg transition-all">
                <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold text-lg">{t.name?.charAt(0)}</div>
                    <div><h3 className="font-bold text-gray-800 text-lg">{t.name}</h3><p className="text-xs text-gray-500 font-medium">معلم</p></div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => handleOpenEdit(t)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded" title="تعديل"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(t._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="حذف"><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="p-5 flex-1 space-y-2">
                  <p className="text-sm text-gray-600 flex items-center gap-2"><Mail size={14} /> {t.email}</p>
                  {t.phone && <p className="text-sm text-gray-600 flex items-center gap-2"><Phone size={14} /> {t.phone}</p>}
                  {t.tagId && <p className="text-sm text-gray-600 flex items-center gap-2"><CreditCard size={14} /> {t.tagId}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* نافذة الإضافة/التعديل */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">{editId ? 'تعديل معلم' : 'إضافة معلم'}</h3><button onClick={() => setShowModal(false)} className="text-gray-400"><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="اسم المعلم *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="w-full p-2.5 border rounded-lg" />
              <input placeholder="البريد الإلكتروني *" value={form.email} type="email" onChange={e => setForm({...form, email: e.target.value})} required className="w-full p-2.5 border rounded-lg" />
              <input placeholder="الهاتف" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              {!editId && <input type="password" placeholder="كلمة المرور *" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required className="w-full p-2.5 border rounded-lg" />}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">معرّف بطاقة RFID (اختياري)</label>
                <div className="flex gap-2">
                  <input value={form.tagId} onChange={e => setForm({...form, tagId: e.target.value})} placeholder="مثال: 0001748532" className="flex-1 p-2.5 border rounded-lg" />
                  <button type="button" onClick={() => setShowScanModal(true)} className="flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"><CreditCard size={16} /> مسح</button>
                </div>
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-bold">{saving ? 'حفظ...' : 'حفظ'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة مسح البطاقة */}
      {showScanModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">مسح البطاقة</h3><button onClick={() => setShowScanModal(false)} className="text-gray-400"><X size={24} /></button></div>
            <p className="text-sm text-gray-500 mb-4 text-center">مرر البطاقة على القارئ، وسيتم إدخال الرقم تلقائياً</p>
            <form onSubmit={handleScanSubmit} className="space-y-4">
              <input ref={scanInputRef} type="text" value={scanValue} onChange={(e) => setScanValue(e.target.value)} placeholder="في انتظار مسح البطاقة..." className="w-full px-4 py-3 text-center text-2xl border-2 border-indigo-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono" autoFocus />
              <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">تسجيل الرقم</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
