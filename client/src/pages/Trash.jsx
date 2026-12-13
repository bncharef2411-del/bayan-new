import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Trash2, RotateCcw, Loader2, Users, User, CheckSquare, Square } from 'lucide-react';
import Header from '../components/Header';

function Trash() {
    const [data, setData] = useState({ students: [], users: [] });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('students');
    const [selectedIds, setSelectedIds] = useState([]); // لتخزين معرفات العناصر المحددة

    const fetchTrash = async () => {
        try {
            setLoading(true);
            const res = await api.get('/trash');
            setData(res.data);
            setSelectedIds([]); // إعادة تعيين التحديد عند جلب البيانات
        } catch (err) {
            toast.error('فشل جلب المحذوفات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchTrash(); 
    }, [activeTab]);

    const currentList = activeTab === 'students' ? data.students : data.users;
    const currentType = activeTab === 'students' ? 'student' : 'user';

    // دالة تحديد/إلغاء تحديد الكل
    const handleSelectAll = () => {
        if (selectedIds.length === currentList.length) {
            setSelectedIds([]); // إلغاء التحديد
        } else {
            setSelectedIds(currentList.map(item => item._id)); // تحديد الكل
        }
    };

    // دالة تحديد/إلغاء تحديد عنصر واحد
    const handleSelectOne = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(itemId => itemId !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    // استعادة المحدد
    const handleRestoreSelected = async () => {
        if (selectedIds.length === 0) return;
        try {
            await Promise.all(selectedIds.map(id => api.put(`/trash/restore/${currentType}/${id}`)));
            toast.success(`تم استعادة ${selectedIds.length} عنصر بنجاح`);
            fetchTrash();
        } catch (err) {
            toast.error('فشل استعادة بعض العناصر');
        }
    };

    // حذف المحدد نهائياً
    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (window.confirm(`هل أنت متأكد من الحذف النهائي لـ ${selectedIds.length} عنصر؟ لا يمكن التراجع!`)) {
            try {
                await Promise.all(selectedIds.map(id => api.delete(`/trash/${currentType}/${id}`)));
                toast.success(`تم حذف ${selectedIds.length} عنصر نهائياً`);
                fetchTrash();
            } catch (err) {
                toast.error('فشل حذف بعض العناصر');
            }
        }
    };

    // استعادة عنصر واحد (للاستخدام السريع)
    const handleRestoreSingle = async (id) => {
        try {
            await api.put(`/trash/restore/${currentType}/${id}`);
            toast.success('تمت الاستعادة');
            fetchTrash();
        } catch (err) {
            toast.error('فشل الاستعادة');
        }
    };

    // حذف نهائي لعنصر واحد
    const handleHardDeleteSingle = async (id) => {
        if (window.confirm('هل أنت متأكد من الحذف النهائي؟')) {
            try {
                await api.delete(`/trash/${currentType}/${id}`);
                toast.success('تم الحذف النهائي');
                fetchTrash();
            } catch (err) {
                toast.error('فشل الحذف النهائي');
            }
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-red-600" size={40} /></div>;

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            <Header subtitle="سلة المحذوفات" />
            <div className="max-w-7xl mx-auto p-6">
                
                {/* التبويبات */}
                <div className="flex gap-4 mb-6 border-b">
                    <button onClick={() => setActiveTab('students')} className={`pb-2 px-4 font-bold flex items-center gap-2 ${activeTab === 'students' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}>
                        <Users size={18} /> الطلاب المحذوفون
                    </button>
                    <button onClick={() => setActiveTab('users')} className={`pb-2 px-4 font-bold flex items-center gap-2 ${activeTab === 'users' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}>
                        <User size={18} /> المستخدمون المحذوفون
                    </button>
                </div>

                {/* شريط الإجراءات الجماعية */}
                {selectedIds.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4 flex justify-between items-center">
                        <span className="text-blue-800 font-medium">تم تحديد {selectedIds.length} عنصر</span>
                        <div className="flex gap-2">
                            <button onClick={handleRestoreSelected} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2">
                                <RotateCcw size={16} /> استعادة المحدد
                            </button>
                            <button onClick={handleDeleteSelected} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2">
                                <Trash2 size={16} /> حذف المحدد نهائياً
                            </button>
                        </div>
                    </div>
                )}

                {/* جدول المحذوفات */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-4 text-center w-12">
                                    <button onClick={handleSelectAll} className="text-gray-500 hover:text-gray-700">
                                        {selectedIds.length === currentList.length && currentList.length > 0 ? (
                                            <CheckSquare size={20} className="text-blue-600" />
                                        ) : (
                                            <Square size={20} />
                                        )}
                                    </button>
                                </th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">الاسم</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">معلومات إضافية</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {currentList.length === 0 ? (
                                <tr><td colSpan="4" className="text-center py-8 text-gray-500">لا توجد عناصر محذوفة</td></tr>
                            ) : (
                                currentList.map(item => (
                                    <tr key={item._id} className={`hover:bg-gray-50 ${selectedIds.includes(item._id) ? 'bg-blue-50' : ''}`}>
                                        <td className="px-4 py-4 text-center">
                                            <button onClick={() => handleSelectOne(item._id)} className="text-gray-500 hover:text-blue-600">
                                                {selectedIds.includes(item._id) ? (
                                                    <CheckSquare size={20} className="text-blue-600" />
                                                ) : (
                                                    <Square size={20} />
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{item.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {activeTab === 'students' ? `تاريخ الميلاد: ${item.birthDate ? new Date(item.birthDate).toLocaleDateString('ar-DZ') : 'غير محدد'}` : `الدور: ${item.role === 'parent' ? 'ولي أمر' : item.role === 'teacher' ? 'معلم' : 'مدير'}`}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2">
                                            <button onClick={() => handleRestoreSingle(item._id)} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-md text-sm font-medium transition flex items-center gap-1">
                                                <RotateCcw size={14} /> استعادة
                                            </button>
                                            <button onClick={() => handleHardDeleteSingle(item._id)} className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md text-sm font-medium transition flex items-center gap-1">
                                                <Trash2 size={14} /> حذف نهائي
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
export default Trash;