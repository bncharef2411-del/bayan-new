import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Header from '../components/Header';
import { Trophy, Loader2, Printer, ArrowRight } from 'lucide-react';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/points/leaderboard/all'),
      api.get('/school')
    ]).then(([lbRes, schoolRes]) => {
      setLeaderboard(lbRes.data.leaderboard || []);
      setSchool(schoolRes.data.school || null);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handlePrint = () => window.print();

  const leftLogo = school?.logoBase64;
  const rightLogo = school?.cornerLogoBase64;
  const managerName = school?.sheikhName || '';

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-gray-200 py-10 px-4 flex flex-col items-center print:bg-white print:p-0 print:block print:w-full" dir="rtl">
      <div className="no-print w-full max-w-4xl flex justify-between mb-6 print:hidden">
        <Link to="/dashboard" className="bg-white px-5 py-2.5 rounded-xl shadow-sm border flex items-center gap-2">
          <ArrowRight size={18} /> عودة
        </Link>
        <button onClick={handlePrint} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2">
          <Printer size={18} /> طباعة
        </button>
      </div>

      {/* ورقة المتصدرين */}
      <div
        className="w-full max-w-4xl bg-[#fdfbf7] p-10 md:p-16 shadow-2xl print:shadow-none relative flex flex-col min-h-[297mm] print:min-h-[297mm] print:max-h-[297mm]"
        style={{
          fontFamily: "'Amiri', serif",
          border: '12px solid #065f46',
          outline: '2px solid #d97706',
          outlineOffset: '-20px'
        }}
      >
        {/* الزوايا الذهبية */}
        <div className="absolute top-2 right-2 w-16 h-16 border-t-4 border-r-4 border-amber-500 rounded-tr-xl"></div>
        <div className="absolute top-2 left-2 w-16 h-16 border-t-4 border-l-4 border-amber-500 rounded-tl-xl"></div>
        <div className="absolute bottom-2 right-2 w-16 h-16 border-b-4 border-r-4 border-amber-500 rounded-br-xl"></div>
        <div className="absolute bottom-2 left-2 w-16 h-16 border-b-4 border-l-4 border-amber-500 rounded-bl-xl"></div>

        {/* رأس: شعاران + اسم المدرسة */}
        <div className="flex items-center justify-between mb-4">
          <div className="w-28 h-28 md:w-32 md:h-32 flex items-center justify-center">
            {leftLogo ? <img src={leftLogo} alt="شعار" className="max-w-full max-h-full object-contain" /> : null}
          </div>
          <div className="text-center flex-1 px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-emerald-800">{school?.name || 'منصة بيان'}</h2>
          </div>
          <div className="w-28 h-28 md:w-32 md:h-32 flex items-center justify-center">
            {rightLogo ? <img src={rightLogo} alt="شعار" className="max-w-full max-h-full object-contain" /> : null}
          </div>
        </div>

        {/* فاصل ذهبي مزخرف */}
        <div className="flex items-center justify-center gap-3 my-4">
          <div className="h-px w-24 bg-amber-500"></div>
          <span className="text-amber-500 text-3xl">❖</span>
          <div className="h-px w-24 bg-amber-500"></div>
        </div>

        {/* العنوان */}
        <h1 className="text-5xl md:text-6xl font-bold text-emerald-900 mb-2 text-center drop-shadow-sm">
          لوحة المتصدرين
        </h1>
        <p className="text-center text-gray-600 text-base md:text-lg mb-6">أفضل 10 أطفال حسب رصيد النقاط</p>

        {/* فاصل ذهبي مزخرف */}
        <div className="flex items-center justify-center gap-3 my-6">
          <div className="h-px w-24 bg-amber-500"></div>
          <span className="text-amber-500 text-3xl">❖</span>
          <div className="h-px w-24 bg-amber-500"></div>
        </div>

        {/* قائمة المتصدرين */}
        {leaderboard.length === 0 ? (
          <p className="text-center text-gray-500 py-8">لا يوجد متصدرون بعد</p>
        ) : (
          <div className="space-y-4 max-w-3xl mx-auto">
            {leaderboard.map((entry, idx) => {
              const name = entry.studentId?.name || 'غير معروف';
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
              return (
                <div
                  key={entry._id || idx}
                  className={`p-5 rounded-xl flex items-center justify-between ${
                    idx < 3
                      ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300'
                      : 'bg-white/80 border border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-bold w-12 text-center">{medal}</span>
                    <span className={`font-bold ${idx < 3 ? 'text-2xl text-gray-800' : 'text-xl text-gray-700'}`}>{name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`text-3xl md:text-4xl font-bold ${idx === 0 ? 'text-amber-600' : 'text-gray-700'}`}>{entry.totalPoints}</span>
                    <span className="text-base text-gray-500">نقطة</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* فاصل ذهبي مزخرف */}
        <div className="flex items-center justify-center gap-3 my-10">
          <div className="h-px w-24 bg-amber-500"></div>
          <span className="text-amber-500 text-3xl">❖</span>
          <div className="h-px w-24 bg-amber-500"></div>
        </div>

        {/* التوقيع + التاريخ */}
        <div className="print-footer flex justify-between items-end mt-auto pt-8 px-4">
          <div className="w-64 text-center">
            <p className="text-base font-bold text-gray-700 mb-1">التاريخ</p>
            <p className="text-lg font-bold text-emerald-800">{new Date().toLocaleDateString('ar-DZ')}</p>
            <div className="mt-4 border-t border-dashed border-gray-400 pt-1">
              <p className="text-sm text-gray-500">التاريخ</p>
            </div>
          </div>

          <div className="w-64 text-center">
            <p className="text-base font-bold text-gray-700 mb-1">مدير المدرسة / الشيخ</p>
            {managerName ? (
              <p className="text-lg font-bold text-emerald-800">{managerName}</p>
            ) : (
              <p className="text-lg font-bold text-emerald-800">....................</p>
            )}
            <div className="mt-4 border-t border-dashed border-gray-400 pt-1">
              <p className="text-sm text-gray-500">التوقيع</p>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}



