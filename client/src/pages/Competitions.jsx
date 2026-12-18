import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Trophy, Plus, Loader2, Printer, Users, Edit, Trash2 } from 'lucide-react';
import Header from '../components/Header';

export default function Competitions() {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('الكل');

  const fetchCompetitions = async () => {
    try {
      const res = await api.get('/competitions');
      setCompetitions(res.data.competitions || []);
    } catch (err) { toast.error('فشل جلب المسابقات'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchCompetitions(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المسابقة؟')) return;
    try {
      await api.delete(`/competitions/${id}`);
      toast.success('تم حذف المسابقة');
      // تحديث الحالة المحلية فوراً (بدون انتظار الخادم)
      setCompetitions(prev => prev.filter(c => c._id !== id));
    } catch (err) { toast.error('فشل الحذف'); }
  };

  const filteredCompetitions = competitions.filter(c => 
    filter === 'الكل' || c.category === filter
  );

  const getActiveParticipants = (competition) => {
    return competition.participants?.filter(p => p.studentId) || [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle="المسابقات" />
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">المسابقات</h2>
            <p className="text-gray-500 text-sm">{filteredCompetitions.length} مسابقة</p>
          </div>
          <Link to="/competitions/new" className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold shadow-md hover:bg-indigo-700 transition-all">
            <Plus size={18} /> إنشاء مسابقة
          </Link>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['الكل', 'قرآن', 'متون', 'حفظ'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${filter === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-500" size={40} /></div> : filteredCompetitions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <Trophy className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-xl font-bold text-gray-700">لا يوجد مسابقات في هذا التصنيف</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompetitions.map(c => {
              const activeParticipants = getActiveParticipants(c);
              return (
                <div key={c._id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg transition-all">
                  <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-white">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Trophy size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg">{c.title}</h3>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">{c.category} {c.participationType === 'team' ? '(جماعي)' : ''}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <Link to={`/competitions/edit/${c._id}`} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"><Edit size={16} /></Link>
                      <button onClick={() => handleDelete(c._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  
                  <div className="p-5 flex-1 bg-white">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm text-gray-500 flex items-center gap-1"><Users size={16} /> {activeParticipants.length} مشارك</span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{new Date(c.date).toLocaleDateString('ar-DZ')}</span>
                    </div>
                    {activeParticipants.length > 0 ? (
                      <div className="space-y-2">
                        {activeParticipants.slice(0, 2).map((p, i) => (
                          <div key={i} className="text-sm bg-gray-50 p-2 rounded border flex justify-between">
                            <span>{p.studentName} {p.teamName ? `(${p.teamName})` : ''}</span>
                            <span className="text-xs font-bold text-indigo-600">{p.rank ? `المركز ${p.rank}` : p.score ? `${p.score}` : '-'}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 text-center py-2">لا يوجد مشاركون.</p>
                    )}
                  </div>

                  <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2">
                    <Link to={`/competitions/print/${c._id}`} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all text-sm">
                      <Printer size={16} /> طباعة الفائزين
                    </Link>
                    <Link to={`/competitions/print-participation/${c._id}`} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl font-semibold hover:bg-indigo-100 transition-all text-sm">
                      <Users size={16} /> شهادة مشاركة
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
