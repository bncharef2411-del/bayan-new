import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Users, Loader2, Plus, X, Edit, Trash2, UserPlus, ArrowRight } from 'lucide-react';
import Header from '../components/Header';

function ParentsList() {
    const navigate = useNavigate();
    const [parents, setParents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showChildModal, setShowChildModal] = useState(false);
    const [selectedParent, setSelectedParent] = useState(null);
    const [saving, setSaving] = useState(false);
    
    // حالة نموذج إضافة الطفل
    const [childForm, setChildForm] = useState({
        name: '',
        birthDate: '',
        male: ''
    });

    // جلب أولياء الأمور
    const fetchParents = async () => {
        try {
            setLoading(true);
            const res = await api.get('/parents');
            setParents(res.data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('حدث خطأ في جلب البيانات');
            toast.error('فشل جلب البيانات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParents();
    }, []);

    // حذف ولي أمر
    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف ولي الأمر؟ سيتم حذف جميع بياناته المرتبطة.')) {
            try {
                await api.delete(`/parents/${id}`);
                toast.success('تم حذف ولي الأمر بنجاح');
                fetchParents(); // إعادة تحميل القائمة
            } catch (err) {
                console.error(err);
                toast.error('فشل حذف ولي الأمر');
            }
        }
    };

    // فتح نموذج إضافة طفل
    const handleOpenAddChild = (parent) => {
        setSelectedParent(parent);
        setChildForm({ name: '', birthDate: '', level: '' });
        setShowChildModal(true);
    };

    // حفظ الطفل الجديد
      const handleSaveChild = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // إرسال البيانات إلى مسار الطلاب الصحيح
            await api.post('/students', {
                name: childForm.name,
                birthDate: childForm.birthDate,
                gender: childForm.gender || 'male', // حقل مطلوب في النموذج
                parentName: selectedParent.name,
                parentPhone: selectedParent.phone || '',
                parentEmail: selectedParent.email || ''
            });
            toast.success('تم إضافة الطفل بنجاح');
            setShowChildModal(false);
            setChildForm({ name: '', birthDate: '', gender: 'male' });
            setSelectedParent(null);
        } catch (err) {
            console.error(err);
            toast.error('فشل إضافة الطفل: ' + (err.response?.data?.error || 'خطأ غير معروف'));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="animate-spin text-purple-600" size={40} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            {/* شريط العنوان (زر العودة) */}
            <div className="bg-white shadow-sm p-4 flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition">
                    <ArrowRight size={24} className="text-gray-600" />
                </button>
                <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <Users className="text-purple-600" /> قائمة أولياء الأمور
                </h1>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {error && (
                    <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">الاسم</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">البريد الإلكتروني</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">الهاتف</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {parents.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-8 text-gray-500">لا يوجد أولياء أمور مسجلين</td>
                                </tr>
                            ) : (
                                parents.map(parent => (
                                    <tr key={parent._id} className="hover:bg-gray-50 transition duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{parent.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{parent.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{parent.phone || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center flex justify-center gap-2">
                                            <button 
                                                onClick={() => handleOpenAddChild(parent)} 
                                                className="p-1.5 text-emerald-500 hover:bg-emerald-100 rounded transition" 
                                                title="إضافة طفل"
                                            >
                                                <UserPlus size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(parent._id)} 
                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded transition" 
                                                title="حذف"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* نموذج إضافة طفل (Modal) */}
            {showChildModal && selectedParent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-800">
                                إضافة طفل لولي الأمر: <span className="text-purple-600">{selectedParent.name}</span>
                            </h3>
                            <button onClick={() => setShowChildModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSaveChild} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">اسم الطفل</label>
                                <input 
                                    type="text" 
                                    value={childForm.name}
                                    onChange={(e) => setChildForm({ ...childForm, name: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500" 
                                    placeholder="أدخل اسم الطفل" 
                                    required 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الميلاد</label>
                                <input 
                                    type="date" 
                                    value={childForm.birthDate}
                                    onChange={(e) => setChildForm({ ...childForm, birthDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500" 
                                    required 
                                />
                            </div>
                                                      <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الجنس</label>
                                <select 
                                    value={childForm.gender || 'male'}
                                    onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500"
                                >
                                    <option value="male">ذكر</option>
                                    <option value="female">أنثى</option>
                                </select>
                            </div>
                            <button 
                                type="submit" 
                                disabled={saving} 
                                className="w-full py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all flex justify-center items-center gap-2"
                            >
                                {saving ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                                {saving ? 'جاري الحفظ...' : 'حفظ الطفل'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ParentsList;