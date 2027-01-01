import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Loader2, Printer, ArrowRight, Award } from 'lucide-react';

export default function PrintCompetition() {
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
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" size={40} /></div>;
  if (!competition) return <div className="text-center py-20 text-gray-500">المسابقة غير موجودة</div>;

  const winners = competition.participants?.filter(p => p.rank || p.score) || [];
  const cornerLogo = school?.cornerLogoBase64;
  const mainLogo = school?.logoBase64;

  return (
    <div className="min-h-screen bg-gray-200 py-10 px-4 flex flex-col items-center print:bg-white print:p-0 print:block" dir="rtl">
      <div className="w-full max-w-4xl flex justify-between mb-6 print:hidden">
        <Link to="/competitions" className="flex items-center gap-2 text-gray-700 hover:text-indigo-700 bg-white px-5 py-2.5 rounded-xl shadow-sm border font-medium"><ArrowRight size={18} /> عودة</Link>
        <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl shadow-md font-medium"><Printer size={18} /> طباعة الشهادات</button>
      </div>

      {winners.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow-md text-center text-gray-500">لا يوجد فائزون محددون في هذه المسابقة.</div>
      ) : (
        <div className="w-full max-w-4xl space-y-8">
          {winners.map((winner, index) => (
            <div key={index} className="w-full bg-[#fdfbf7] p-10 md:p-16 shadow-2xl print:shadow-none relative print:w-full print:max-w-none print:m-0 print:break-after-page" style={{ fontFamily: "'Amiri', serif", border: '12px solid #4338ca', outline: '2px solid #d97706', outlineOffset: '-20px', minHeight: '800px' }}>
              <div className="absolute top-2 right-2 w-16 h-16 border-t-4 border-r-4 border-amber-500 rounded-tr-xl"></div>
              <div className="absolute top-2 left-2 w-16 h-16 border-t-4 border-l-4 border-amber-500 rounded-tl-xl"></div>
              <div className="absolute bottom-2 right-2 w-16 h-16 border-b-4 border-r-4 border-amber-500 rounded-br-xl"></div>
              <div className="absolute bottom-2 left-2 w-16 h-16 border-b-4 border-l-4 border-amber-500 rounded-bl-xl"></div>

              <div className="print-header text-center mb-10 relative z-10">
                {cornerLogo && mainLogo ? (
                  <div className="flex justify-between items-center mb-4">
                    <div className="w-24 flex justify-start">
                      <img src={cornerLogo} alt="شعار الزاوية" className="h-20 object-contain" />
                    </div>
                    <div className="flex-1 text-center">
                      {school?.name && <h2 className="text-3xl font-bold text-gray-700 tracking-widest">{school.name}</h2>}
                      <div className="flex items-center justify-center gap-4 mt-2">
                        <div className="h-px w-16 bg-amber-500"></div>
                        <span className="text-amber-500 text-2xl">❖</span>
                        <div className="h-px w-16 bg-amber-500"></div>
                      </div>
                    </div>
                    <div className="w-24 flex justify-end">
                      <img src={mainLogo} alt="الشعار الرئيسي" className="h-20 object-contain" />
                    </div>
                  </div>
                ) : (cornerLogo || mainLogo) ? (
                  <div className="text-center mb-4">
                    <div className="flex justify-center mb-3">
                      <img src={cornerLogo || mainLogo} alt="الشعار" className="h-24 object-contain" />
                    </div>
                    {school?.name && <h2 className="text-3xl font-bold text-gray-700 tracking-widest">{school.name}</h2>}
                    <div className="flex items-center justify-center gap-4 mt-2">
                      <div className="h-px w-16 bg-amber-500"></div>
                      <span className="text-amber-500 text-2xl">❖</span>
                      <div className="h-px w-16 bg-amber-500"></div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center mb-4">
                    {school?.name && <h2 className="text-3xl font-bold text-gray-700 tracking-widest">{school.name}</h2>}
                    <div className="flex items-center justify-center gap-4 mt-2">
                      <div className="h-px w-16 bg-amber-500"></div>
                      <span className="text-amber-500 text-2xl">❖</span>
                      <div className="h-px w-16 bg-amber-500"></div>
                    </div>
                  </div>
                )}
                <h1 className="text-5xl md:text-6xl font-bold text-indigo-900 mb-2 drop-shadow-sm">شهادة شكر وتقدير</h1>
                <p className="text-2xl text-gray-600">بسم الله الرحمن الرحيم</p>
              </div>

              <div className="print-content text-center mb-12 relative z-10 px-4">
                <p className="text-2xl md:text-3xl leading-[2.5] text-gray-800">
                  الحمد لله الذي بنعمته تتم الصالحات، والصلاة والسلام على خير البرية.
                  <br /><br />
                  تتقدم إدارة <span className="font-bold">{school?.name}</span> بجزيل الشكر وعظيم الامتنان للطالب/الطالبة:
                  <br />
                  <span className="font-bold text-4xl text-indigo-800 border-b-2 border-amber-400 pb-1 px-6 inline-block my-6">{winner.studentName}</span>
                  <br />
                  وذلك نظير حصوله على <span className="font-bold text-indigo-800 text-3xl">{winner.rank || 'مركز متقدم'}</span>
                  {winner.score && <span> بمجموع نقاط <strong className="text-indigo-700">{winner.score}</strong></span>}
                  <br />
                  في مسابقة: <span className="font-bold text-indigo-800">{competition.title}</span>
                </p>

                <div className="mt-8 flex flex-col items-center gap-4">
                  <div className="inline-block bg-indigo-50 border border-indigo-200 rounded-xl px-8 py-3 shadow-sm"><span className="text-xl text-indigo-900 font-bold">نوع المسابقة: {competition.category}</span></div>
                  {winner.notes && <div className="mt-4 w-full max-w-2xl bg-amber-50 border border-amber-200 rounded-xl p-4 shadow-sm"><p className="text-2xl text-amber-900 font-bold italic">"{winner.notes}"</p></div>}
                </div>

                <p className="text-xl text-gray-600 mt-10">سائلين الله له دوام التوفيق والنجاح.</p>
              </div>

              <div className="print-footer flex justify-between items-end mt-20 relative z-10 px-8 md:px-16">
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

              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600/5 text-[200px] pointer-events-none"><Award /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

