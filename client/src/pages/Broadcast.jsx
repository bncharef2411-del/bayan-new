import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Megaphone, Send, Trash2, Loader2, Users } from 'lucide-react';
import Header from '../components/Header';

function Broadcast() {
    const [notifications, setNotifications] = useState([]);
    const [parents, setParents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [form, setForm] = useState({ title: '', message: '', recipientId: '' });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [notifRes, parentsRes] = await Promise.all([
                api.get('/notifications'),
                api.get('/parents') // لجلب قائمة الأولياء لاختيار ولي أمر محدد
            ]);
            setNotifications(notifRes.data);
            setParents(parentsRes.data);
        } catch (err) {
            toast.error('فشل جلب البيانات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!form.title || !form.message) return toast.error('يرجى ملء جميع الحقول');
        setSending(true);
        try {
            await api.post('/notifications', form);
            toast.success('تم إرسال الإشعار بنجاح');
            setForm({ title: '', message: '', recipientId: '' });
            fetchData();
        } catch (err) {
            toast.error('فشل إرسال الإشعار');
        } finally {
            setSending(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذا الإشعار؟')) {
            try {
                await api.delete(`/notifications/${id}`);
                toast.success('تم الحذف');
                fetchData();
            } catch (err) {
                toast.error('فشل الحذف');
            }
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-purple-600" size={40} /></div>;

    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            <Header subtitle="إدارة الإشعارات" />
            <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* نموذج الإرسال */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><Megaphone className="text-purple-600" /> إرسال إشعار</h2>
                    <form onSubmit={handleSend} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">عنوان الإشعار</label>
                            <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2" placeholder="مثال: إعلان هام" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">المستلم</label>
                            <select value={form.recipientId} onChange={e => setForm({...form, recipientId: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2">
                                <option value="">جميع أولياء الأمور (إعلان عام)</option>
                                {parents.map(p => <option key={p._id} value={p._id}>{p.name} - {p.phone}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نص الرسالة</label>
                            <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2" rows="4" placeholder="اكتب نص الإشعار هنا..." required></textarea>
                        </div>
                        <button type="submit" disabled={sending} className="w-full py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition flex justify-center items-center gap-2">
                            {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />} إرسال
                        </button>
                    </form>
                </div>

                {/* قائمة الإشعارات */}
                <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b bg-gray-50"><h2 className="font-bold text-gray-800">سجل الإشعارات المرسلة</h2></div>
                    <ul className="divide-y divide-gray-200">
                        {notifications.length === 0 ? (
                            <li className="p-6 text-center text-gray-500">لا توجد إشعارات مرسلة بعد</li>
                        ) : (
                            notifications.map(n => (
                                <li key={n._id} className="p-4 hover:bg-gray-50 transition flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-gray-800">{n.title}</h3>
                                        <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                                            <span className="bg-gray-100 px-2 py-1 rounded">{n.type === 'general' ? 'للجميع' : `لولي الأمر: ${n.recipientId?.name || 'غير معروف'}`}</span>
                                            <span>{new Date(n.createdAt).toLocaleDateString('ar-DZ')}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(n._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition"><Trash2 size={18} /></button>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
}
export default Broadcast;
