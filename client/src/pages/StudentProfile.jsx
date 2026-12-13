import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { ArrowRight, BookOpen, Calendar, Award, User, Phone, Loader2 } from 'lucide-react';

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(true);
  const [quran, setQuran] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [ijazat, setIjazat] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const studentsRes = await api.get('/students');
        const found = studentsRes.data.students.find(s => s._id === id);
        setStudent(found);
        if (found) {
          const [q, a, i] = await Promise.all([
            api.get(`/quran/student/${id}`),
            api.get(`/attendance/student/${id}`),
            api.get(`/ijazat/student/${id}`)
          ]);
          setQuran(q.data.progress || []);
          setAttendance(a.data.records || []);
          setIjazat(i.data.ijazat || []);
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;
  if (!student) return <div className="text-center py-20 text-gray-500">الطفل غير موجود</div>;

  const tabs = [
    { id: 'info', label: 'البيانات', icon: User },
    { id: 'quran', label: 'الحفظ', icon: BookOpen },
    { id: 'attendance', label: 'الحضور', icon: Calendar },
    { id: 'ijazat', label: 'الإجازات', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <header className="bg-white shadow-sm border-b mb-6"><div className="max-w-7xl mx-auto px-6 py-4"><Link to="/students" className="text-gray-500 hover:text-emerald-600 flex items-center gap-1 text-sm font-medium"><ArrowRight size={18} /> عودة للأطفال</Link></div></header>
      <main className="max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6 border flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">{student.name?.charAt(0)}</div>
          <div><h1 className="text-2xl font-bold text-gray-800">{student.name}</h1><p className="text-gray-500 flex items-center gap-2 mt-1"><User size={16} /> {student.gender === 'male' ? 'ذكر' : 'أنثى'} | {student.parentPhone && <Phone size={16} />} {student.parentPhone}</p></div>
        </div>
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(t => { const Icon = t.icon; return (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === t.id ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-gray-600 border'}`}><Icon size={18} /> {t.label}</button>
          ); })}
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border min-h-[300px]">
          {activeTab === 'info' && (<div><h3 className="text-lg font-bold mb-4">البيانات الشخصية</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg"><p className="text-sm text-gray-500">تاريخ الميلاد</p><p className="font-medium">{student.birthDate ? new Date(student.birthDate).toLocaleDateString('ar-DZ') : 'غير محدد'}</p></div>
            <div className="p-4 bg-gray-50 rounded-lg"><p className="text-sm text-gray-500">ولي الأمر</p><p className="font-medium">{student.parentName || 'غير محدد'}</p></div>
          </div></div>)}
          {activeTab === 'quran' && (<div><h3 className="text-lg font-bold mb-4">سجل الحفظ</h3>{quran.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد سجلات</p> : <div className="space-y-3">{quran.map(q => <div key={q._id} className="p-4 border rounded-lg flex justify-between"><div><p className="font-semibold">سورة {q.fromSurah} - {q.toSurah}</p><p className="text-sm text-gray-500">الشيخ: {q.teacherName}</p></div><span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{q.type === 'memorized' ? 'حفظ' : 'مراجعة'}</span></div>)}</div>}</div>)}
          {activeTab === 'attendance' && (<div><h3 className="text-lg font-bold mb-4">سجل الحضور</h3>{attendance.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد سجلات</p> : <div className="space-y-2">{attendance.map(a => <div key={a._id} className="p-3 border rounded-lg flex justify-between"><span>{new Date(a.date).toLocaleDateString('ar-DZ')}</span><span className={`text-xs px-2 py-1 rounded ${a.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{a.status === 'present' ? 'حاضر' : 'غائب'}</span></div>)}</div>}</div>)}
          {activeTab === 'ijazat' && (<div><h3 className="text-lg font-bold mb-4">سجل الإجازات</h3>{ijazat.length === 0 ? <p className="text-gray-500 text-center py-8">لا يوجد إجازات</p> : <div className="space-y-3">{ijazat.map(i => <div key={i._id} className="p-4 border rounded-lg"><p className="font-semibold">{i.description}</p><p className="text-sm text-gray-500">المتن: {i.matnName}</p></div>)}</div>}</div>)}
        </div>
      </main>
    </div>
  );
}
