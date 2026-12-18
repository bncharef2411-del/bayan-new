import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Send, Users, UserCheck, Loader2, Megaphone } from 'lucide-react';
import Header from '../components/Header';

export default function Broadcast() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', target: 'all' });
  const [selectedParents, setSelectedParents] = useState([]);

  useEffect(() => {
    api.get('/parents')
      .then(res => setParents(res.data.parents || []))
      .catch(err => toast.error('فشل جلب أولياء الأمور'))
      .finally(() => setLoading(false));
  }, []);

  const handleParentToggle = (id) => {
    if (selectedParents.includes(id)) {
      setSelectedParents(selectedParents.filter(p => p !== id));
    } else {
      setSelectedParents([...selectedParents, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedParents.length === parents.length) {
      setSelectedParents([]);
    } else {
      setSelectedParents(parents.map(p => p._id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) return toast.error('يرجى ملء العنوان والرسالة');
    if (form.target === 'specific' && selectedParents.length === 0) return toast.error('يرجى اختيار ولي أمر واحد على الأقل');

    setSending(true);
    try {
      // نرسل الإشعار لكل ولي أمر محدد أو للجميع
      const targetParents = form.target === 'all' ? parents.map(p => p._id) : selectedParents;
      
      // إنشاء إشعار لكل ولي أمر
      for (const parentId of targetParents) {
        await api.post('/notifications/broadcast', {
          title: form.title,
          message: form.message,
          parentId
        });
      }
      
      toast.success(`تم إرسال الإشعار إلى ${targetParents.length} ولي أمر`);
      setForm({ title: '', message: '', target: 'all' });
      setSelectedParents([]);
    } catch (err) {
      toast.error('فشل الإرسال');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 pb-12">
      <Header subtitle="الإشعار الجماعي" />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md"><Megaphone className="text-white" size={24} /></div>
            <div><h2 className="text-2xl font-bold text-gray-800">إرسال إشعار جماعي</h2><p className="text-gray-500 text-sm">أرسل رسالة لجميع أولياء الأمور أو لأشخاص محددين</p></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">عنوان الإشعار</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="مثال: رحلة مدرسية، اجتماع أولياء الأمور..." className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">نص الرسالة</label>
              <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={4} placeholder="اكتب تفاصيل الإشعار هنا..." className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">المستلمون</label>
              <div className="flex gap-4 mb-4">
                <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="target" value="all" checked={form.target === 'all'} onChange={() => setForm({...form, target: 'all'})} className="text-indigo-600" /><span className="flex items-center gap-1"><Users size={16} /> جميع أولياء الأمور</span></label>
                <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="target" value="specific" checked={form.target === 'specific'} onChange={() => setForm({...form, target: 'specific'})} className="text-indigo-600" /><span className="flex items-center gap-1"><UserCheck size={16} /> أشخاص محددون</span></label>
              </div>

              {form.target === 'specific' && (
                <div className="border border-gray-200 rounded-lg p-4 max-h-60 overflow-y-auto bg-gray-50">
                  <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-200">
                    <span className="text-sm font-semibold text-gray-600">اختر أولياء الأمور ({selectedParents.length} محدد)</span>
                    <button type="button" onClick={handleSelectAll} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">{selectedParents.length === parents.length ? 'إلغاء تحديد الكل' : 'تحديد الكل'}</button>
                  </div>
                  {parents.length === 0 ? <p className="text-sm text-gray-500">لا يوجد أولياء أمور مسجلون.</p> : (
                    parents.map(p => (
                      <label key={p._id} className="flex items-center gap-2 py-1 cursor-pointer hover:bg-gray-100 px-2 rounded">
                        <input type="checkbox" checked={selectedParents.includes(p._id)} onChange={() => handleParentToggle(p._id)} className="rounded text-indigo-600" />
                        <span className="text-sm text-gray-700">{p.name} {p.students.length > 0 ? `(ولي أمر: ${p.students.map(s => s.name).join(', ')})` : ''}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>

            <button type="submit" disabled={sending} className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all disabled:opacity-50">
              {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />} {sending ? 'جاري الإرسال...' : 'إرسال الإشعار'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
