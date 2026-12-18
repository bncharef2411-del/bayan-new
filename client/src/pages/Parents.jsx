import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Users, Plus, Loader2, Edit, Trash2, X, Mail, Phone, Key, UserCheck, Baby } from 'lucide-react';
import Header from '../components/Header';

export default function Parents() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showChildModal, setShowChildModal] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);
  const [editId, setEditId] = useState(null);
  
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [newPassword, setNewPassword] = useState('');
  const [childForm, setChildForm] = useState({ name: '', birthDate: '', gender: 'male' });
  
  const [saving, setSaving] = useState(false);

  const fetchParents = async () => {
    try {
      const res = await api.get('/parents');
      setParents(res.data.parents || []);
    } catch (err) { toast.error('فشل جلب البيانات'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchParents(); }, []);

  const handleOpenAdd = () => {
    setEditId(null);
    setForm({ name: '', phone: '', email: '', password: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (parent) => {
    setEditId(parent._id);
    setForm({ name: parent.name, phone: parent.phone || '', email: parent.email || '', password: '' });
    setShowModal(true);
  };

  const handleOpenPassword = (parent) => {
    setSelectedParent(parent);
    setNewPassword('');
    setShowPasswordModal(true);
  };

  const handleOpenChildModal = (parent) => {
    setSelectedParent(parent);
    setChildForm({ name: '', birthDate: '', gender: 'male' });
    setShowChildModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) await api.put(`/parents/${editId}`, form);
      else await api.post('/parents', form);
      toast.success('تم الحفظ');
      setShowModal(false);
      fetchParents();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل الحفظ'); } finally { setSaving(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) return toast.error('كلمة المرور يجب أن تكون 4 أحرف على الأقل');
    setSaving(true);
    try {
      await api.put(`/parents/${selectedParent._id}/reset-password`, { newPassword });
      toast.success('تم تغيير كلمة المرور');
      setShowPasswordModal(false);
    } catch (err) { toast.error('فشل التعديل'); } finally { setSaving(false); }
  };

  const handleAddChild = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // نرسل بيانات الطفل مع parentId
      await api.post('/students', {
        ...childForm,
        parentId: selectedParent._id,
        parentName: selectedParent.name,
        parentPhone: selectedParent.phone
      });
      toast.success('تم إضافة الطفل وربطه بولي الأمر');
      setShowChildModal(false);
      fetchParents();
    } catch (err) { toast.error(err.response?.data?.error || 'فشل إضافة الطفل'); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف حساب ولي الأمر؟ (لن يتم حذف الأطفال)')) return;
    try {
      await api.delete(`/parents/${id}`);
      toast.success('تم حذف ولي الأمر');
      fetchParents();
    } catch (err) { toast.error('فشل الحذف'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="أولياء الأمور" />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <div><h2 className="text-2xl font-bold text-gray-800">أولياء الأمور</h2><p className="text-gray-500 text-sm">{parents.length} ولي أمر مسجل</p></div>
          <button onClick={handleOpenAdd} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-700 transition-all">
            <Plus size={18} /> إضافة ولي أمر
          </button>
        </div>

        {loading ? <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div> : parents.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border"><Users className="mx-auto text-gray-300 mb-4" size={64} /><h3 className="text-xl font-bold text-gray-700">لا يوجد أولياء أمور</h3></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parents.map(p => (
              <div key={p._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg transition-all">
                <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center font-bold text-lg">{p.name?.charAt(0)}</div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{p.name}</h3>
                      <p className="text-xs text-gray-500 font-medium">ولي أمر</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => handleOpenEdit(p)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded" title="تعديل"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(p._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="حذف"><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="p-5 flex-1 space-y-2">
                  {p.email && <p className="text-sm text-gray-600 flex items-center gap-2"><Mail size={14} /> {p.email}</p>}
                  {p.phone && <p className="text-sm text-gray-600 flex items-center gap-2"><Phone size={14} /> {p.phone}</p>}
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-semibold text-gray-500 mb-1">الأطفال المرتبطون:</p>
                    {p.students.length > 0 ? p.students.map(s => <p key={s._id} className="text-sm text-gray-700 flex items-center gap-1"><UserCheck size={12} /> {s.name}</p>) : <p className="text-xs text-red-400">لا يوجد أطفال مرتبطون</p>}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-2">
                  <button onClick={() => handleOpenPassword(p)} className="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all text-xs font-medium"><Key size={14} /> كلمة المرور</button>
                  <button onClick={() => handleOpenChildModal(p)} className="flex-1 flex items-center justify-center gap-1 py-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-all text-xs font-medium"><Baby size={14} /> إضافة طفل</button>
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
            <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">{editId ? 'تعديل ولي أمر' : 'إضافة ولي أمر'}</h3><button onClick={() => setShowModal(false)} className="text-gray-400"><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input placeholder="الاسم *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="w-full p-2.5 border rounded-lg" />
              <input placeholder="الهاتف *" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required className="w-full p-2.5 border rounded-lg" />
              <input placeholder="البريد الإلكتروني" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              {!editId && <input type="password" placeholder="كلمة المرور *" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required className="w-full p-2.5 border rounded-lg" />}
              <button type="submit" disabled={saving} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-bold">{saving ? 'حفظ...' : 'حفظ'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة تغيير كلمة المرور */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">تغيير كلمة المرور</h3><button onClick={() => setShowPasswordModal(false)} className="text-gray-400"><X size={24} /></button></div>
            <p className="text-sm text-gray-500 mb-4">لـ: <strong>{selectedParent?.name}</strong></p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <input type="text" placeholder="كلمة المرور الجديدة" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full p-2.5 border rounded-lg" />
              <button type="submit" disabled={saving} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold">{saving ? 'حفظ...' : 'حفظ كلمة المرور'}</button>
            </form>
          </div>
        </div>
      )}

      {/* نافذة إضافة طفل لولي الأمر */}
      {showChildModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">إضافة طفل لـ {selectedParent?.name}</h3>
              <button onClick={() => setShowChildModal(false)} className="text-gray-400"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddChild} className="space-y-3">
              <input placeholder="اسم الطفل *" value={childForm.name} onChange={e => setChildForm({...childForm, name: e.target.value})} required className="w-full p-2.5 border rounded-lg" />
              <input type="date" value={childForm.birthDate} onChange={e => setChildForm({...childForm, birthDate: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              <select value={childForm.gender} onChange={e => setChildForm({...childForm, gender: e.target.value})} className="w-full p-2.5 border rounded-lg">
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
              <button type="submit" disabled={saving} className="w-full py-3 bg-amber-600 text-white rounded-lg font-bold">{saving ? 'إضافة...' : 'إضافة الطفل'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
