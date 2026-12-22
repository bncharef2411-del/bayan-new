import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Search, User, Phone, X, Loader2, Edit, Trash2, CreditCard } from 'lucide-react';
import Header from '../components/Header';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', birthDate: '', gender: 'male', parentName: '', parentPhone: '', parentEmail: '', parentPassword: '', tagId: '' });
  const [saving, setSaving] = useState(false);
  
  // نافذة مسح البطاقة
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanValue, setScanValue] = useState('');
  const scanInputRef = useRef(null);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data.students || []);
    } catch (err) { toast.error('فشل جلب البيانات'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchStudents(); }, []);

  // التركيز التلقائي عند فتح نافذة المسح
  useEffect(() => {
    if (showScanModal) {
      setScanValue('');
      setTimeout(() => scanInputRef.current?.focus(), 100);
    }
  }, [showScanModal]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editId) await api.put(`/students/${editId}`, form);
      else await api.post('/students', form);
      toast.success('تم الحفظ بنجاح');
      setShowModal(false); setEditId(null); setForm({ name: '', birthDate: '', gender: 'male', parentName: '', parentPhone: '', parentEmail: '', parentPassword: '', tagId: '' });
      fetchStudents();
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  const handleEdit = (s) => {
    setEditId(s._id);
    setForm({ name: s.name, birthDate: s.birthDate?.split('T')[0] || '', gender: s.gender, parentName: s.parentName || '', parentPhone: s.parentPhone || '', parentEmail: s.parentEmail || '', parentPassword: '', tagId: s.tagId || '' });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من الحذف؟ (سيُنقل للمحذوفات)')) return;
    try { await api.delete(`/students/${id}`); toast.success('تم النقل للمحذوفات'); fetchStudents(); } catch (err) { toast.error('فشل'); }
  };

  // عند الضغط على Enter في حقل المسح (أو انتهاء القارئ من الكتابة)
  const handleScanSubmit = (e) => {
    e.preventDefault();
    if (scanValue.trim()) {
      const newTagId = scanValue.trim();
      setForm(prev => ({ ...prev, tagId: newTagId }));
      setShowScanModal(false);
      setScanValue('');
      toast.success('تم مسح البطاقة بنجاح');
    }
  };

  const filtered = students.filter(s => s.name?.includes(search));

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header subtitle="إدارة الأطفال" />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <div><h2 className="text-2xl font-bold text-gray-800">الأطفال</h2><p className="text-gray-500 text-sm">{students.length} طفل مسجل</p></div>
          <button onClick={() => { setEditId(null); setForm({ name: '', birthDate: '', gender: 'male', parentName: '', parentPhone: '', parentEmail: '', parentPassword: '', tagId: '' }); setShowModal(true); }} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg shadow-md hover:bg-emerald-700"><Plus size={18} /> إضافة طفل</button>
        </div>
        <div className="mb-6 relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input type="text" placeholder="ابحث..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pr-12 pl-4 py-3 bg-white border rounded-xl outline-none shadow-sm" />
        </div>
        {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={40} /></div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <div key={s._id} className="bg-white rounded-xl shadow-md p-5 border relative group">
                <Link to={`/students/${s._id}`} className="block">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">{s.name?.charAt(0)}</div>
                    <div><p className="font-bold text-gray-800">{s.name}</p><p className="text-xs text-gray-500">{s.gender === 'male' ? 'ذكر' : 'أنثى'}</p></div>
                  </div>
                  {s.parentName && <p className="text-sm text-gray-600"><User size={14} className="inline" /> {s.parentName}</p>}
                  {s.parentPhone && <p className="text-sm text-gray-600 mt-1"><Phone size={14} className="inline" /> {s.parentPhone}</p>}
                  {s.tagId && <p className="text-sm text-gray-600 mt-1"><CreditCard size={14} className="inline" /> {s.tagId}</p>}
                </Link>
                <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleEdit(s)} className="p-2 text-blue-500 bg-blue-50 rounded-full hover:bg-blue-100"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(s._id)} className="p-2 text-red-500 bg-red-50 rounded-full hover:bg-red-100"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* نافذة إضافة/تعديل الطفل */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold mb-4">{editId ? 'تعديل' : 'إضافة'} طفل</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input name="name" value={form.name} placeholder="اسم الطفل *" onChange={e => setForm({...form, name: e.target.value})} required className="w-full p-2 border rounded" />
              <input name="birthDate" type="date" value={form.birthDate} onChange={e => setForm({...form, birthDate: e.target.value})} className="w-full p-2 border rounded" />
              <select name="gender" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full p-2 border rounded"><option value="male">ذكر</option><option value="female">أنثى</option></select>
              
              {/* حقل tagId مع زر مسح البطاقة */}
              <div className="flex gap-2 items-center">
                <input name="tagId" value={form.tagId} placeholder="معرّف بطاقة RFID" onChange={e => setForm({...form, tagId: e.target.value})} className="flex-1 p-2 border rounded" />
                <button type="button" onClick={() => setShowScanModal(true)} className="flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
                  <CreditCard size={16} /> مسح البطاقة
                </button>
              </div>
              
              <div className="pt-2 border-t">
                <p className="text-sm font-semibold mb-2">بيانات ولي الأمر</p>
                <input name="parentName" value={form.parentName} placeholder="الاسم" onChange={e => setForm({...form, parentName: e.target.value})} className="w-full p-2 mb-2 border rounded" />
                <input name="parentPhone" value={form.parentPhone} placeholder="الهاتف" onChange={e => setForm({...form, parentPhone: e.target.value})} className="w-full p-2 mb-2 border rounded" />
                <input name="parentEmail" value={form.parentEmail} type="email" placeholder="البريد الإلكتروني (اختياري)" onChange={e => setForm({...form, parentEmail: e.target.value})} className="w-full p-2 mb-2 border rounded" />
                <input name="parentPassword" value={form.parentPassword} type="password" placeholder="كلمة المرور (اختياري)" onChange={e => setForm({...form, parentPassword: e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <button type="submit" className="w-full py-2 bg-emerald-600 text-white rounded">{saving ? 'حفظ...' : 'حفظ'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة مسح البطاقة */}
      {showScanModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">مسح البطاقة</h3>
              <button onClick={() => setShowScanModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-4 text-center">مرر البطاقة على القارئ، وسيتم إدخال الرقم تلقائياً</p>
            <form onSubmit={handleScanSubmit} className="space-y-4">
              <input
                ref={scanInputRef}
                type="text"
                value={scanValue}
                onChange={(e) => setScanValue(e.target.value)}
                placeholder="في انتظار مسح البطاقة..."
                className="w-full px-4 py-3 text-center text-2xl border-2 border-indigo-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                autoFocus
              />
              <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
                تسجيل الرقم
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


