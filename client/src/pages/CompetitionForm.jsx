import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Trash2, Save, UserPlus, Trophy } from 'lucide-react';
import Header from '../components/Header';

export default function CompetitionForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ 
    title: '', 
    category: 'قرآن', // القيمة الافتراضية
    participationType: 'individual',
    date: new Date().toISOString().split('T')[0], 
    participants: [] 
  });

  useEffect(() => {
    api.get('/students').then(res => setStudents(res.data.students || [])).catch(console.error);
    
    if (isEdit) {
      api.get(`/competitions/${id}`).then(res => {
        const comp = res.data.competition;
        setForm({
          title: comp.title,
          category: comp.category || 'قرآن',
          participationType: comp.participationType || 'individual',
          date: comp.date ? comp.date.split('T')[0] : '',
          participants: comp.participants || []
        });
      }).catch(err => toast.error('فشل جلب المسابقة'));
    }
  }, [id, isEdit]);

  const addParticipant = (studentId) => {
    const student = students.find(s => s._id === studentId);
    if (!student) return;
    if (form.participants.some(p => p.studentId === student._id)) {
      toast.error('الطالب مضاف بالفعل');
      return;
    }
    setForm({ 
      ...form, 
      participants: [...form.participants, { studentId: student._id, studentName: student.name, teamName: '', rank: '', score: '', notes: '' }] 
    });
  };

  const addManualParticipant = () => {
    const name = prompt('أدخل اسم المشارك (لإضافته يدوياً):');
    if (name) setForm({ ...form, participants: [...form.participants, { studentId: null, studentName: name, teamName: '', rank: '', score: '', notes: '' }] });
  };

  const updateParticipant = (index, field, value) => {
    const newParticipants = [...form.participants];
    newParticipants[index][field] = value;
    setForm({ ...form, participants: newParticipants });
  };

  const removeParticipant = (index) => {
    setForm({ ...form, participants: form.participants.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.participants.length === 0) return toast.error('يجب إضافة مشارك واحد على الأقل');
    
    try {
      if (isEdit) {
        await api.put(`/competitions/${id}`, form);
        toast.success('تم تعديل المسابقة');
      } else {
        await api.post('/competitions', form);
        toast.success('تم إنشاء المسابقة');
      }
      navigate('/competitions');
    } catch (err) { 
      toast.error('فشل الحفظ'); 
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 pb-12">
      <Header subtitle={isEdit ? "تعديل مسابقة" : "إنشاء مسابقة جديدة"} />
      
      <main className="max-w-4xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          
          <div className="p-6 border-b border-gray-100 bg-gray-50 space-y-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Trophy size={20} className="text-indigo-600"/> 
              {isEdit ? 'تعديل بيانات المسابقة' : 'بيانات المسابقة'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">عنوان المسابقة</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="مثال: مسابقة حفظ جزء عم" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع المسابقة</label>
                <input value={form.category} onChange={e => setForm({...form, category: e.target.value})} required placeholder="قرآن، متون، حفظ..." className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">طريقة المشاركة</label>
                <select value={form.participationType} onChange={e => setForm({...form, participationType: e.target.value})} className="w-full p-2.5 border rounded-lg bg-white">
                  <option value="individual">فردي</option>
                  <option value="team">جماعي (فرق)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ المسابقة</label>
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="w-full p-2.5 border rounded-lg" />
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">المشاركون</h3>
              <button type="button" onClick={addManualParticipant} className="flex items-center gap-1 text-sm bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-200 font-medium">
                <UserPlus size={16} /> إضافة اسم يدوياً
              </button>
            </div>

            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <label className="block text-sm font-medium text-indigo-900 mb-2">اختر طالباً من المسجلين:</label>
              <select onChange={(e) => { addParticipant(e.target.value); e.target.value = ""; }} className="w-full p-2.5 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                <option value="">-- اختر الطالب --</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              {form.participants.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4 bg-gray-50 rounded-lg border border-dashed">لم يتم إضافة أي مشاركين بعد.</p>
              ) : (
                form.participants.map((p, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-xl border shadow-sm">
                    <span className="font-bold text-gray-800 w-32 truncate">{p.studentName}</span>
                    
                    {form.participationType === 'team' && (
                      <input type="text" placeholder="اسم الفريق" value={p.teamName} onChange={e => updateParticipant(i, 'teamName', e.target.value)} className="w-32 p-2 border rounded-lg text-sm" />
                    )}

                    <div className="flex-1 flex gap-2">
                      <input type="text" placeholder="المركز" value={p.rank} onChange={e => updateParticipant(i, 'rank', e.target.value)} className="w-1/2 p-2 border rounded-lg text-center text-sm" />
                      <input type="text" placeholder="النتيجة" value={p.score} onChange={e => updateParticipant(i, 'score', e.target.value)} className="w-1/2 p-2 border rounded-lg text-center text-sm" />
                    </div>
                    
                    <input placeholder="ملاحظات..." value={p.notes} onChange={e => updateParticipant(i, 'notes', e.target.value)} className="flex-1 min-w-[150px] p-2 border rounded-lg text-sm" />
                    
                    <button type="button" onClick={() => removeParticipant(i)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="p-6 bg-gray-50 border-t border-gray-100">
            <button type="submit" className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-indigo-700 transition-all shadow-md text-lg">
              <Save size={20} /> {isEdit ? 'حفظ التعديلات' : 'حفظ المسابقة'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
