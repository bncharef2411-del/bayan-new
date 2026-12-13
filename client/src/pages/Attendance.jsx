import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle, Loader2, Save } from 'lucide-react';
import Header from '../components/Header';

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/students').then(res => setStudents(res.data.students || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleStatusChange = (studentId, status) => {
    setRecords({ ...records, [studentId]: status });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = Object.entries(records).map(([studentId, status]) => ({ studentId, status }));
      if (data.length === 0) { toast.error('لم تحدد حالة أي طفل'); setSaving(false); return; }
      await api.post('/attendance/bulk', { date, records: data });
      toast.success('تم حفظ الحضور');
    } catch (err) { toast.error('فشل الحفظ'); } finally { setSaving(false); }
  };

  const statusOptions = [
    { value: 'present', label: 'حاضر', icon: CheckCircle, color: 'bg-green-100 text-green-700 border-green-300' },
    { value: 'absent', label: 'غائب', icon: XCircle, color: 'bg-red-100 text-red-700 border-red-300' },
    { value: 'late', label: 'متأخر', icon: Clock, color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { value: 'excused', label: 'مستأذن', icon: AlertCircle, color: 'bg-blue-100 text-blue-700 border-blue-300' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header subtitle="الحضور والغياب" />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div><h2 className="text-2xl font-bold text-gray-800">تسجيل الحضور</h2><p className="text-gray-500 text-sm">اختر التاريخ، وحدد حالة كل طفل</p></div>
          <div className="flex items-center gap-3"><Calendar className="text-emerald-600" size={20} /><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-4 py-2 border rounded-lg outline-none" /></div>
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={40} /></div> : students.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm"><p className="text-gray-500">لا يوجد أطفال.</p></div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-md border overflow-hidden">
              {students.map((s, i) => (
                <div key={s._id} className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${i !== students.length - 1 ? 'border-b' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">{s.name?.charAt(0)}</div>
                    <div><p className="font-semibold text-gray-800">{s.name}</p><p className="text-xs text-gray-500">{s.parentPhone || '—'}</p></div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {statusOptions.map(opt => {
                      const Icon = opt.icon;
                      const selected = records[s._id] === opt.value;
                      return (
                        <button key={opt.value} onClick={() => handleStatusChange(s._id, opt.value)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${selected ? opt.color + ' shadow-sm' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}>
                          <Icon size={14} /> {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={handleSave} disabled={saving} className="mt-6 w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold shadow-md disabled:opacity-50"><Save size={18} /> {saving ? 'جاري الحفظ...' : 'حفظ الحضور'}</button>
          </>
        )}
      </main>
    </div>
  );
}
