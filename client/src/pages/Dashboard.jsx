import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Users, BookOpen, Calendar, Award, Loader2, Trophy, Settings, UserCheck, Megaphone, TrendingUp, Star } from 'lucide-react';
import Header from '../components/Header';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, quran: 0, attendanceToday: 0, ijazat: 0 });
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/stats'),
      api.get('/points/leaderboard/all')
    ]).then(([statsRes, lbRes]) => {
      setStats(statsRes.data);
      setLeaderboard(lbRes.data.leaderboard || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: 'الأطفال', value: stats.students, icon: Users, color: 'from-emerald-500 to-teal-600', path: '/students', bg: 'bg-emerald-50' },
    { title: 'سجل الحفظ', value: stats.quran, icon: BookOpen, color: 'from-blue-500 to-indigo-600', path: '/quran', bg: 'bg-blue-50' },
    { title: 'الحضور', value: stats.attendanceToday, icon: Calendar, color: 'from-amber-500 to-orange-600', path: '/attendance', bg: 'bg-amber-50' },
    { title: 'الإجازات', value: stats.ijazat, icon: Award, color: 'from-purple-500 to-pink-600', path: '/ijazat', bg: 'bg-purple-50' },
    { title: 'المتصدرون', value: leaderboard.length, icon: Trophy, color: 'from-amber-500 to-orange-600', path: '/leaderboard', bg: 'bg-amber-50' },
  ];

  const chartData = [
    { name: 'الأطفال', value: stats.students, fill: '#10b981' },
    { name: 'الحفظ', value: stats.quran, fill: '#3b82f6' },
    { name: 'الحضور', value: stats.attendanceToday, fill: '#f59e0b' },
    { name: 'الإجازات', value: stats.ijazat, fill: '#8b5cf6' },
  ];

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <Header />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">مرحباً بك في لوحة التحكم 👋</h2>
          <p className="text-gray-500">نظرة عامة على نشاط المدرسة</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {cards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <Link key={i} to={card.path} className={`${card.bg} rounded-2xl shadow-md hover:shadow-xl transition-all p-6 border border-gray-100 hover:-translate-y-1 block`}>
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-lg`}>
                      <Icon className="text-white" size={28} />
                    </div>
                    <p className="text-gray-600 text-sm font-medium">{card.title}</p>
                    <p className="text-4xl font-bold text-gray-800 mt-1">{card.value}</p>
                  </Link>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-md"><TrendingUp size={24} /></div>
                  <h3 className="text-lg font-bold text-gray-800">نظرة عامة</h3>
                </div>
                <div style={{ width: '100%', height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center text-white shadow-md"><Star size={24} /></div>
                  <h3 className="text-lg font-bold text-gray-800">التوزيع</h3>
                </div>
                <div style={{ width: '100%', height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}

        {isAdmin && (
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">إدارة المدرسة</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Link to="/teachers" className="flex flex-col items-center gap-2 p-5 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-all text-indigo-700">
                <Users size={28} />
                <span className="text-sm font-medium">المعلمون</span>
              </Link>
              <Link to="/parents" className="flex flex-col items-center gap-2 p-5 rounded-xl bg-teal-50 hover:bg-teal-100 transition-all text-teal-700">
                <UserCheck size={28} />
                <span className="text-sm font-medium">أولياء الأمور</span>
              </Link>
              <Link to="/broadcast" className="flex flex-col items-center gap-2 p-5 rounded-xl bg-amber-50 hover:bg-amber-100 transition-all text-amber-700">
                <Megaphone size={28} />
                <span className="text-sm font-medium">إشعار جماعي</span>
              </Link>
              <Link to="/school-settings" className="flex flex-col items-center gap-2 p-5 rounded-xl bg-purple-50 hover:bg-purple-100 transition-all text-purple-700">
                <Settings size={28} />
                <span className="text-sm font-medium">إعدادات المدرسة</span>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}




