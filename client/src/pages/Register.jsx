import { useState } from 'react';
import api from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Building2, Mail, Lock, Phone, MapPin, User, AlertCircle } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ schoolName: '', schoolEmail: '', schoolPhone: '', schoolAddress: '', adminName: '', adminEmail: '', adminPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register-school', form);
      localStorage.setItem('token', res.data.token);
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'فشل التسجيل');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none";
  const iconClass = "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-4 shadow-lg">
              <UserPlus className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">تسجيل مدرسة جديدة</h1>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2"><AlertCircle size={18} /> {error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><Building2 size={20} className="text-emerald-600" /> بيانات المدرسة</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative"><Building2 className={iconClass} size={18} /><input name="schoolName" placeholder="اسم المدرسة *" onChange={handleChange} required className={inputClass} /></div>
                <div className="relative"><Mail className={iconClass} size={18} /><input name="schoolEmail" type="email" placeholder="بريد المدرسة" onChange={handleChange} className={inputClass} /></div>
                <div className="relative"><Phone className={iconClass} size={18} /><input name="schoolPhone" placeholder="هاتف المدرسة" onChange={handleChange} className={inputClass} /></div>
                <div className="relative"><MapPin className={iconClass} size={18} /><input name="schoolAddress" placeholder="عنوان المدرسة" onChange={handleChange} className={inputClass} /></div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><User size={20} className="text-emerald-600" /> بيانات المدير</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative"><User className={iconClass} size={18} /><input name="adminName" placeholder="اسم المدير *" onChange={handleChange} required className={inputClass} /></div>
                <div className="relative"><Mail className={iconClass} size={18} /><input name="adminEmail" type="email" placeholder="بريد المدير *" onChange={handleChange} required className={inputClass} /></div>
                <div className="relative md:col-span-2"><Lock className={iconClass} size={18} /><input name="adminPassword" type="password" placeholder="كلمة مرور المدير *" onChange={handleChange} required className={inputClass} /></div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md disabled:opacity-50">
              {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
            </button>
          </form>
          <p className="mt-6 text-center text-gray-600 text-sm">لديك حساب؟ <Link to="/login" className="text-emerald-600 font-semibold hover:underline">تسجيل الدخول</Link></p>
        </div>
      </div>
    </div>
  );
}
