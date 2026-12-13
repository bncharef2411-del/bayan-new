import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Users, BookOpen, Calendar, Award, Loader2, Trophy, Settings, UserCheck, Megaphone } from 'lucide-react';
import Header from '../components/Header';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, quran: 0, attendanceToday: 0, ijazat: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats').then((res) => setStats(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: 'الأطفال', value: stats.students, icon: Users, color: 'from-emerald-500 to-teal-600', path: '/students' },
    { title: 'سجل الحفظ', value: stats.quran, icon: BookOpen, color: 'from-blue-500 to-indigo-600', path: '/quran' },
    { title: 'الحضور', value: stats.attendanceToday, icon: Calendar, color: 'from-amber-500 to-orange-600', path: '/attendance' },
    { title: 'الإجازات', value: stats.ijazat, icon: Award, color: 'from-purple-500 to-pink-600', path: '/ijazat' },
  ];

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8"><h2 className="text-2xl font-bold text-gray-800 mb-2">مرحباً، {user?.name} 👋</h2><p className="text-gray-500">نظرة عامة على نشاط المدرسة</p></div>
        {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={40} /></div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {cards.map((card, i) => {
              const Icon = card.icon;
              return (
                <Link key={i} to={card.path} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-6 border border-gray-100 hover:-translate-y-1 block">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-md`}><Icon className="text-white" size={24} /></div>
                  <p className="text-gray-500 text-sm">{card.title}</p><p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                </Link>
              );
            })}
          </div>
        )}

        {isAdmin && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">إدارة المدرسة</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Link to="/teachers" className="flex flex-col items-center gap-2 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all text-gray-700">
                <Users size={24} />
                <span className="text-sm font-medium">المعلمون</span>
              </Link>
              <Link to="/parents" className="flex flex-col items-center gap-2 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all text-gray-700">
                <UserCheck size={24} />
                <span className="text-sm font-medium">أولياء الأمور</span>
              </Link>
              <Link to="/broadcast" className="flex flex-col items-center gap-2 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all text-gray-700">
                <Megaphone size={24} />
                <span className="text-sm font-medium">إشعار جماعي</span>
              </Link>
              <Link to="/school-settings" className="flex flex-col items-center gap-2 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-all text-gray-700">
                <Settings size={24} />
                <span className="text-sm font-medium">إعدادات المدرسة</span>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
