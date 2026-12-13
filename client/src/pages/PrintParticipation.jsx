import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Loader2, Printer, ArrowRight, Award } from 'lucide-react';

export default function PrintParticipation() {
  const { id } = useParams();
  const [competition, setCompetition] = useState(null);
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schoolRes, compRes] = await Promise.all([
          api.get('/school'),
          api.get(`/competitions/${id}`)
        ]);
        setSchool(schoolRes.data.school);
        setCompetition(compRes.data.competition);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" size={40} /></div>;
  if (!competition) return <div className="text-center py-20 text-gray-500">المسابقة غير موجودة</div>;

  return (
    <div className="min-h-screen bg-gray-200 py-10 px-4 flex flex-col items-center print:bg-white print:p-0 print:block" dir="rtl">
      <div className="w-full max-w-4xl flex justify-between mb-6 print:hidden">
        <Link to="/competitions" className="flex items-center gap-2 text-gray-700 hover:text-indigo-700 bg-white px-5 py-2.5 rounded-xl shadow-sm border font-medium">
          <ArrowRight size={18} /> عودة
        </Link>
        <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl shadow-md font-medium">
          <Printer size={18} /> طباعة الشهادات
        </button>
      </div>

      <div className="w-full max-w-4xl space-y-8">
        {competition.participants?.map((p, index) => (
          <div key={index} className="w-full bg-[#fdfbf7] p-10 md:p-16 shadow-2xl print:shadow-none relative print:w-full print:max-w-none print:m-0 print:break-after-page" style={{ fontFamily: "'Amiri', serif", border: '12px solid #4338ca', outline: '2px solid #d97706', outlineOffset: '-20px', minHeight: '800px' }}>
             <div className="text-center mb-12 relative z-10">
                {school?.logo && <img src={`http://localhost:3000${school.logo}`} alt="شعار" className="h-24 mx-auto mb-4" />}
                <h2 className="text-3xl font-bold text-gray-700 mb-3">{school?.name}</h2>
                <h1 className="text-5xl font-bold text-indigo-900 mb-4">شهادة مشاركة</h1>
                <p className="text-2xl text-gray-600">بسم الله الرحمن الرحيم</p>
             </div>

             <div className="text-center mb-12 relative z-10 px-4">
                <p className="text-2xl md:text-3xl leading-[2.5] text-gray-800">
                  تُمنح هذه الشهادة للطالب/الطالبة:
                  <br />
                  <span className="font-bold text-4xl text-indigo-800 border-b-2 border-amber-400 pb-1 px-6 inline-block my-6">{p.studentName}</span>
                  <br />
                  وذلك تقديراً لمشاركته الفاعلة في مسابقة: <span className="font-bold text-indigo-800">{competition.title}</span>
                  <br />
                  <span className="text-xl text-gray-600">نوع المسابقة: {competition.category}</span>
                </p>
                <p className="text-xl text-gray-600 mt-10">نسأل الله له التوفيق والسداد.</p>
             </div>

             <div className="flex justify-between items-end mt-24 relative z-10 px-8 md:px-16">
                <div className="text-center">
                  <p className="text-gray-500 text-xl mb-2">مدير المدرسة / الشيخ</p>
                  <p className="font-bold text-2xl text-gray-800">{school?.sheikhName || '................'}</p>
                  <div className="mt-10 border-t-2 border-dashed border-gray-400 w-56 mx-auto"></div>
                  <p className="text-sm text-gray-400 mt-2">التوقيع</p>
                </div>
                <div className="text-center">
                  <p className="text-gray-500 text-xl mb-2">التاريخ</p>
                  <p className="font-bold text-2xl text-gray-800">{new Date(competition.date).toLocaleDateString('ar-DZ')}</p>
                  <div className="mt-10 border-t-2 border-dashed border-gray-400 w-56 mx-auto"></div>
                  <p className="text-sm text-gray-400 mt-2">الختم</p>
                </div>
              </div>
          </div>
        ))}
      </div>
    </div>
  );
}
