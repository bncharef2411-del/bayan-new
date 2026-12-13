import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Loader2, User, BookOpen, Award, ChevronRight } from 'lucide-react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext'; // استخدم سياق المصادقة لجلب المستخدم الحالي

function ParentDashboard() {
    const { user } = useAuth(); // جلب بيانات ولي الأمر من السياق
    const [children, setChildren] = useState([]);
    const [schoolLogo, setSchoolLogo] = useState(null);
    const [schoolName, setSchoolName] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedChild, setSelectedChild] = useState(null);
    const [childStats, setChildStats] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. جلب بيانات ولي الأمر والأطفال التابعين له فقط
                const res = await api.get('/parents/me');
                setChildren(res.data.children || []);

                // 2. جلب بيانات المدرسة (بما فيها الشعار)
                                                if (user.schoolId) {
                    try {
                        const schoolRes = await api.get(`/school/` + user.schoolId);
                        const school = schoolRes.data;
                        if (school) {
                            setSchoolName(school.name);
                            // لا نعرض الشعار إذا كان فارغاً
                            if (school.logo && school.logo !== 'undefined' && school.logo !== '') {
                                let logoUrl = school.logo;
                                if (logoUrl.startsWith('/')) {
                                    logoUrl = 'http://localhost:5000' + logoUrl;
                                }
                                setSchoolLogo(logoUrl);
                            }
                        }
                    } catch (e) {
                        console.log('لا يمكن جلب بيانات المدرسة حالياً', e);
                    }
                }
            } catch (err) {
                console.error(err);
                toast.error('فشل جلب البيانات');
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchData();
    }, [user]);

    const handleSelectChild = async (child) => {
        setSelectedChild(child);
        setChildStats(null);
        try {
            // جلب إحصائيات الطفل (نستخدم مسار stats الذي أضفناه)
            const res = await api.get(`/parents/${child._id}/stats`);
            setChildStats(res.data);
        } catch (err) {
            console.error(err);
            // في حال فشل الإحصائيات، نعرض صفراً بدلاً من تعطيل الصفحة
            setChildStats({ quranPages: 0, ijazatCount: 0 });
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-purple-600" size={40} /></div>;
    }

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            <Header subtitle="لوحة تحكم ولي الأمر" />
            <div className="max-w-7xl mx-auto p-6">

                {schoolLogo && <div className="flex justify-center mb-6"><img src={schoolLogo} alt="شعار المدرسة" className="h-24 object-contain" /></div>}
                <div className='text-center mb-8'>
                    {schoolName && <h1 className='text-3xl font-bold text-gray-800'>{schoolName}</h1>}
                </div>
                
                
                {!selectedChild ? (
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">أطفالك</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {children.length === 0 ? <p className="text-gray-500">لا يوجد أطفال مسجلين.</p> : 
                                children.map(child => (
                                    <div key={child._id} onClick={() => handleSelectChild(child)} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-purple-100 p-3 rounded-full text-purple-600"><User size={24} /></div>
                                            <div><h3 className="font-bold text-gray-800">{child.name}</h3><p className="text-sm text-gray-500">{child.level || 'طالب'}</p></div>
                                        </div>
                                        <ChevronRight className="text-gray-400" />
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                ) : (
                    <div>
                        <button onClick={() => setSelectedChild(null)} className="mb-4 text-purple-600 hover:underline flex items-center gap-1"><ChevronRight className="rotate-180" size={16} /> العودة إلى قائمة الأطفال</button>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                            <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2"><User className="text-purple-600" /> إنجازات: {selectedChild.name}</h2>
                            {!childStats ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-purple-600" size={30} /></div> : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                                        <div className="flex items-center gap-3 mb-2"><BookOpen className="text-blue-600" size={24} /><h3 className="font-bold text-blue-900">سجل الحفظ</h3></div>
                                        <p className="text-3xl font-bold text-blue-600">{childStats.quranPages || 0} <span className="text-sm font-normal">صفحة</span></p>
                                    </div>
                                    <div className="bg-purple-50 p-6 rounded-lg border border-purple-100">
                                        <div className="flex items-center gap-3 mb-2"><Award className="text-purple-600" size={24} /><h3 className="font-bold text-purple-900">الإجازات</h3></div>
                                        <p className="text-3xl font-bold text-purple-600">{childStats.ijazatCount || 0} <span className="text-sm font-normal">إجازة</span></p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
export default ParentDashboard;





