import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CreditCard, Loader2, CheckCircle, XCircle } from 'lucide-react';
import Header from '../components/Header';

export default function RfidScan() {
  const [tagId, setTagId] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleClick = () => inputRef.current?.focus();
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tagId.trim()) return;
    setLoading(true);
    setLastResult(null);

    try {
      const startTime = localStorage.getItem('attendanceStartTime') || '08:00';
      const res = await api.post('/rfid/scan', { tagId: tagId.trim(), startTime });
      const data = res.data;
      
      // تحديد الحالة
      let statusText = '';
      if (data.status === 'present') statusText = 'حاضر';
      else if (data.status === 'late') statusText = 'متأخر';
      else if (data.action === 'checkOut') statusText = 'خروج';
      
      setLastResult({ 
        success: true, 
        message: data.message || 'تم المسح', 
        action: data.action, 
        student: data.person?.name || data.student?.name,
        status: statusText
      });
      toast.success(data.message || 'تم المسح');
      setTagId('');
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'فشل المسح';
      setLastResult({ success: false, message: errorMsg });
      toast.error(errorMsg);
      setTagId('');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="مسح بطاقة RFID" />
      <main className="max-w-2xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100 text-center">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">مسح بطاقة الطفل</h2>
          <p className="text-gray-500 mb-6">مرر البطاقة على القارئ، وسيتم تسجيل الدخول أو الخروج تلقائياً</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              ref={inputRef}
              type="text"
              value={tagId}
              onChange={(e) => setTagId(e.target.value)}
              placeholder="في انتظار مسح البطاقة..."
              className="w-full px-4 py-4 text-center text-2xl border-2 border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
              autoFocus
            />
            <button type="submit" disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'تسجيل'}
            </button>
          </form>

          {lastResult && (
            <div className={`mt-6 p-4 rounded-xl border ${lastResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center justify-center gap-2">
                {lastResult.success ? <CheckCircle className="text-green-600" size={24} /> : <XCircle className="text-red-600" size={24} />}
                <p className={`font-bold ${lastResult.success ? 'text-green-800' : 'text-red-800'}`}>{lastResult.message}</p>
              </div>
              {lastResult.success && (
                <p className="text-sm text-gray-600 mt-1">
                  {lastResult.student} 
                  {lastResult.status && ` - ${lastResult.status}`}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
          <p className="font-bold mb-1">تعليمات:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>مرر البطاقة على القارئ USB (يعمل كلوحة مفاتيح).</li>
            <li>سيتم كتابة الرقم تلقائياً في الحقل أعلاه.</li>
            <li>المسح الأول: تسجيل دخول. المسح الثاني: تسجيل خروج.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
