import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Loader2, Printer, ArrowRight } from 'lucide-react';

export default function PrintQuran() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schoolRes, quranRes] = await Promise.all([
          api.get('/school'),
          api.get('/quran')
        ]);
        setSchool(schoolRes.data.school);
        const found = quranRes.data.progress.find(p => p._id === id);
        setRecord(found);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={40} /></div>;
  if (!record) return <div className="text-center py-20 text-gray-500">السجل غير موجود</div>;

  const handlePrint = () => window.print();
  const cornerLogo = school?.cornerLogoBase64;
  const mainLogo = school?.logoBase64;

  return (
    <div className="min-h-screen bg-gray-200 py-10 px-4 flex flex-col items-center print:bg-white print:p-0 print:block" dir="rtl">
      <div className="w-full max-w-4xl flex justify-between mb-6 print:hidden">
        <Link to="/quran" className="bg-white px-5 py-2.5 rounded-xl shadow-sm border flex items-center gap-2"><ArrowRight size={18} /> عودة</Link>
        <button onClick={handlePrint} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2"><Printer size={18} /> طباعة</button>
      </div>
      
      <div className="print-page w-full max-w-4xl bg-[#fdfbf7] p-10 md:p-16 shadow-2xl print:shadow-none relative flex flex-col" style={{ fontFamily: "'Amiri', serif", border: '12px solid #065f46', outline: '2px solid #d97706', outlineOffset: '-20px' }}>
        <div className="absolute top-2 right-2 w-16 h-16 border-t-4 border-r-4 border-amber-500 rounded-tr-xl"></div>
        <div className="absolute top-2 left-2 w-16 h-16 border-t-4 border-l-4 border-amber-500 rounded-tl-xl"></div>
        <div className="absolute bottom-2 right-2 w-16 h-16 border-b-4 border-r-4 border-amber-500 rounded-br-xl"></div>
        <div className="absolute bottom-2 left-2 w-16 h-16 border-b-4 border-l-4 border-amber-500 rounded-bl-xl"></div>

        <div className="print-header text-center mb-12 relative z-10">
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
          <h1 className="text-5xl md:text-6xl font-bold text-emerald-900 mb-2 drop-shadow-sm">شهادة إتمام حفظ</h1>
          <p className="text-2xl text-gray-600">بسم الله الرحمن الرحيم</p>
        </div>

        <div className="flex-1 flex flex-col justify-center text-center mb-12 relative z-10">
          <p className="text-2xl md:text-3xl leading-[2.5] text-gray-800">
            الحمد لله رب العالمين، والصلاة والسلام على أشرف المرسلين.
            <br />
            نشهد بأن الطالب/الطالبة: 
            <br />
            <span className="font-bold text-4xl text-emerald-800 border-b-2 border-amber-400 pb-1 px-4 inline-block my-4">{record.studentId?.name || 'الطالب'}</span>
            <br />
            قد أتم بنجاح: 
            <span className="font-bold text-emerald-800">
              {record.category === 'quran' 
                ? `حفظ سورة ${record.fromSurah} ${record.toSurah ? `إلى سورة ${record.toSurah}` : ''}`
                : record.customTitle}
            </span>
            <br />
            <span className="text-2xl mt-4 block">على يد الشيخ: <strong className="text-emerald-700 text-3xl">{record.teacherName}</strong></span>
          </p>
        </div>

        <div className="print-footer flex justify-between items-end mt-24 relative z-10 px-8 md:px-16">
          <div className="text-center">
            <p className="text-gray-500 text-xl mb-2">مدير المدرسة / الشيخ</p>
            <p className="font-bold text-2xl text-gray-800">{school?.sheikhName || '................'}</p>
            <div className="mt-10 border-t-2 border-dashed border-gray-400 w-56 mx-auto"></div>
            <p className="text-sm text-gray-400 mt-2">التوقيع</p>
          </div>
          <div className="text-center">
            <p className="text-gray-500 text-xl mb-2">التاريخ</p>
            <p className="font-bold text-2xl text-gray-800">{new Date(record.date).toLocaleDateString('ar-DZ')}</p>
            <div className="mt-10 border-t-2 border-dashed border-gray-400 w-56 mx-auto"></div>
            <p className="text-sm text-gray-400 mt-2">الختم</p>
          </div>
        </div>
      </div>
    </div>
  );
}



