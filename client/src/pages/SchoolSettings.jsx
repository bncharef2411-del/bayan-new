import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Save, Loader2, Upload } from 'lucide-react';
import Header from '../components/Header';

export default function SchoolSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', sheikhName: '', phone: '', address: '' });
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/school').then(res => {
      const data = res.data.school;
      setForm({ name: data.name || '', sheikhName: data.sheikhName || '', phone: data.phone || '', address: data.address || '' });
      if (data.logo) setLogoPreview(`http://localhost:3000${data.logo}`);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setLogoFile(file); setLogoPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('sheikhName', form.sheikhName);
    formData.append('phone', form.phone);
    formData.append('address', form.address);
    if (logoFile) formData.append('logoFile', logoFile);

    try {
      const res = await api.put('/school', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('تم حفظ الإعدادات');
      if (res.data.school.logo) setLogoPreview(`http://localhost:3000${res.data.school.logo}`);
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header subtitle="إعدادات المدرسة" backTo="/dashboard" />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">بيانات المدرسة</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم المدرسة</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم الشيخ / المدير</label>
              <input value={form.sheikhName} onChange={e => setForm({...form, sheikhName: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">شعار المدرسة</label>
              <div onClick={() => fileInputRef.current.click()} className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-all">
                {logoPreview ? <img src={logoPreview} alt="شعار" className="h-32 object-contain mb-2" /> : <Upload className="text-gray-400 mb-2" size={40} />}
                <p className="text-sm text-gray-500">اضغط لاختيار صورة من جهازك</p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الهاتف</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">العنوان</label>
                <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold flex justify-center items-center gap-2 disabled:opacity-50">
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
