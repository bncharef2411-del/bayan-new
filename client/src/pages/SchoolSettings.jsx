import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Save, Loader2, Upload, Trash2, Edit } from 'lucide-react';
import Header from '../components/Header';

export default function SchoolSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', sheikhName: '', phone: '', address: '' });
  const [logoPreview, setLogoPreview] = useState(null);
  const [cornerLogoPreview, setCornerLogoPreview] = useState(null);
  const [logoBase64, setLogoBase64] = useState(null);
  const [cornerLogoBase64, setCornerLogoBase64] = useState(null);
  const [editingLogo, setEditingLogo] = useState(false);
  const [editingCornerLogo, setEditingCornerLogo] = useState(false);
  const logoInputRef = useRef(null);
  const cornerLogoInputRef = useRef(null);

  const fetchSchool = async () => {
    try {
      const res = await api.get('/school');
      const data = res.data.school;
      setForm({ name: data.name || '', sheikhName: data.sheikhName || '', phone: data.phone || '', address: data.address || '' });
      if (data.logoBase64) setLogoPreview(data.logoBase64);
      else if (data.logo) setLogoPreview(`http://localhost:3000${data.logo}`);
      if (data.cornerLogoBase64) setCornerLogoPreview(data.cornerLogoBase64);
      else if (data.cornerLogo) setCornerLogoPreview(`http://localhost:3000${data.cornerLogo}`);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchSchool(); }, []);

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setLogoBase64(base64);
      setLogoPreview(base64);
      setEditingLogo(false);
    }
  };

  const handleCornerLogoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setCornerLogoBase64(base64);
      setCornerLogoPreview(base64);
      setEditingCornerLogo(false);
    }
  };

  const handleDeleteLogo = async (type) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الشعار؟')) return;
    try {
      await api.delete(`/school/logo/${type}`);
      if (type === 'main') { setLogoPreview(null); setLogoBase64(null); }
      else { setCornerLogoPreview(null); setCornerLogoBase64(null); }
      toast.success('تم حذف الشعار');
    } catch (err) { toast.error('فشل الحذف'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, sheikhName: form.sheikhName, phone: form.phone, address: form.address };
      if (logoBase64) payload.logoBase64 = logoBase64;
      if (cornerLogoBase64) payload.cornerLogoBase64 = cornerLogoBase64;

      await api.put('/school', payload);
      toast.success('تم حفظ الإعدادات');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header subtitle="إعدادات المدرسة" />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">بيانات المدرسة</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم المدرسة</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم الشيخ / المدير</label>
              <input value={form.sheikhName} onChange={e => setForm({...form, sheikhName: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
            </div>

            {/* الشعار الرئيسي */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الشعار الرئيسي (للشهادات)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center">
                {logoPreview ? (
                  <>
                    <img src={logoPreview} alt="الشعار الرئيسي" className="h-32 object-contain mb-2" />
                    <div className="flex gap-2 mt-2">
                      <button type="button" onClick={() => logoInputRef.current.click()} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm"><Edit size={14} /> تغيير</button>
                      <button type="button" onClick={() => handleDeleteLogo('main')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm"><Trash2 size={14} /> حذف</button>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="text-gray-400 mb-2" size={40} />
                    <p className="text-sm text-gray-500 mb-2">اضغط لاختيار صورة</p>
                    <button type="button" onClick={() => logoInputRef.current.click()} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm">اختيار صورة</button>
                  </>
                )}
                <input type="file" ref={logoInputRef} onChange={handleLogoChange} accept="image/*" className="hidden" />
              </div>
            </div>

            {/* شعار الزاوية */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">شعار الزاوية (للترويسة)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center">
                {cornerLogoPreview ? (
                  <>
                    <img src={cornerLogoPreview} alt="شعار الزاوية" className="h-20 object-contain mb-2" />
                    <div className="flex gap-2 mt-2">
                      <button type="button" onClick={() => cornerLogoInputRef.current.click()} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm"><Edit size={14} /> تغيير</button>
                      <button type="button" onClick={() => handleDeleteLogo('corner')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm"><Trash2 size={14} /> حذف</button>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="text-gray-400 mb-2" size={40} />
                    <p className="text-sm text-gray-500 mb-2">اضغط لاختيار صورة</p>
                    <button type="button" onClick={() => cornerLogoInputRef.current.click()} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm">اختيار صورة</button>
                  </>
                )}
                <input type="file" ref={cornerLogoInputRef} onChange={handleCornerLogoChange} accept="image/*" className="hidden" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الهاتف</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">العنوان</label>
                <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-lg" />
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



