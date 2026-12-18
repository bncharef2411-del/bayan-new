import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Trash2, RotateCcw, Loader2, User, Award, Trophy, BookOpen, Users, UserCheck } from 'lucide-react';
import Header from '../components/Header';

export default function Trash() {
  const [data, setData] = useState({ students: [], ijazat: [], competitions: [], quran: [], parents: [], teachers: [] });
  const [loading, setLoading] = useState(true);

  const fetchTrash = async () => {
    try {
      const res = await api.get('/trash');
      setData(res.data);
    } catch (err) { toast.error('فشل جلب المحذوفات'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchTrash(); }, []);

  const handleRestore = async (type, id) => {
    try {
      await api.put(`/trash/${type}/${id}/restore`);
      toast.success('تمت الاستعادة');
      fetchTrash();
    } catch (err) { toast.error('فشل الاستعادة'); }
  };

  const handlePermanentDelete = async (type, id) => {
    if (!window.confirm('هل أنت متأكد من الحذف النهائي؟')) return;
    try {
      await api.delete(`/trash/${type}/${id}/permanent`);
      toast.success('تم الحذف النهائي');
      fetchTrash();
    } catch (err) { toast.error('فشل الحذف'); }
  };

  const renderSection = (title, items, type, icon) => {
    if (items.length === 0) return null;
    const Icon = icon;
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden mb-6">
        <div className="p-4 bg-gray-50 border-b font-bold text-gray-800 flex items-center gap-2"><Icon size={18} /> {title} ({items.length})</div>
        {items.map((item, i) => (
          <div key={item._id} className={`p-4 flex justify-between items-center ${i !== items.length - 1 ? 'border-b' : ''}`}>
            <div>
              <p className="font-bold text-gray-800">{item.name || item.title || item.matnName || item.fromSurah}</p>
              <p className="text-xs text-gray-500">تم الحذف: {new Date(item.deletedAt).toLocaleDateString('ar-DZ')}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleRestore(type, item._id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 text-sm font-medium"><RotateCcw size={14} /> استعادة</button>
              <button onClick={() => handlePermanentDelete(type, item._id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-medium"><Trash2 size={14} /> حذف نهائي</button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-gray-50 pb-12">
      <Header subtitle="سلة المحذوفات" />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white shadow-md"><Trash2 size={24} /></div>
          <div><h2 className="text-2xl font-bold text-gray-800">سلة المحذوفات</h2><p className="text-gray-500 text-sm">يمكنك استعادة السجلات أو حذفها نهائياً</p></div>
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-red-500" size={40} /></div> : (
          <>
            {renderSection('الأطفال المحذوفون', data.students, 'student', User)}
            {renderSection('أولياء الأمور المحذوفون', data.parents, 'parent', UserCheck)}
            {renderSection('المعلمون المحذوفون', data.teachers, 'teacher', Users)}
            {renderSection('الإجازات المحذوفة', data.ijazat, 'ijazat', Award)}
            {renderSection('المسابقات المحذوفة', data.competitions, 'competition', Trophy)}
            {renderSection('سجلات الحفظ المحذوفة', data.quran, 'quran', BookOpen)}
            {data.students.length === 0 && data.ijazat.length === 0 && data.competitions.length === 0 && data.quran.length === 0 && data.parents.length === 0 && data.teachers.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl shadow-sm border"><Trash2 className="mx-auto text-gray-300 mb-4" size={64} /><p className="text-gray-500">سلة المحذوفات فارغة.</p></div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
