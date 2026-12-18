import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {course, sequence} from '../../data/course.js';
import {ROUTES} from '../../utils/constants.js';
import CodeEditor from './CodeEditor.jsx';

export default function LessonCheck({lesson, userId, session, onPass}) {
  const {data, busy, message, submit} = session;
  const [now, setNow] = useState(Date.now);
  const [justPassed, setJustPassed] = useState(false);
  const spec = course[lesson.id];
  const index = sequence.indexOf(lesson.id);
  const next = sequence[index+1];
  useEffect(() => {
    if (!data.until) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [data.until]);
  const seconds = Math.max(0, Math.ceil((data.until-now-data.offset)/1000));
  async function act(action, values = {}) {
    const result = await submit({lesson:lesson.id, action, ...values});
    if (result?.state?.index === index + 1 && !result.error) {
      setJustPassed(true);
      onPass();
    }
  }
  if (index < data.index) return (
    <section className="checkpoint">
      <h2>{next ? 'Dars yakunlandi' : 'Kurs yakunlandi'}</h2>
      <Link className="btn btn-primary" to={ROUTES.DASHBOARD}
        state={justPassed && next ? {unlockedLesson: next, userId} : null}>
        {justPassed ? "G'ayrat qilishda to'xtamayman!" : 'Darslarga qaytish'}
      </Link>
    </section>
  );
  if (!data.started) return <section className="checkpoint"><h2>Darsni o‘qib bo‘ldingizmi?</h2><p>Savolga javob bering va kod topshirig‘ini bajaring.</p><button className="btn btn-primary" disabled={busy} onClick={()=>act('start')}>Tugatdim</button><p role="status">{message}</p></section>;
  return <section className="checkpoint">
    <h2>Bilimingizni tekshiring</h2>
    <fieldset disabled={busy || data.quiz || seconds>0}><legend>{spec.question}</legend>
      <div className="choices">{spec.options.map((option,i)=><button key={option} onClick={()=>act('answer',{choice:i})}>{option}</button>)}</div>
    </fieldset>
    {data.quiz && <p className="text-success">✓ Savolga to‘g‘ri javob berdingiz.</p>}
    <h3>Kod topshirig‘i</h3><p>{spec.task}</p>
    <p>{data.code ? '✓ Kod qabul qilindi.' : seconds ? 'Uchta xato. Qayta urinishgacha '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0') : 'Qolgan urinishlar: '+(3-(data.until?0:data.failures))}</p>
    <CodeEditor userId={userId} storageId={'check_'+lesson.id} initialCode={spec.starter} disabled={busy || seconds>0 || data.code} runLabel="Kodni tekshirish" onRun={result=>act('submit',{error:result.hasError,output:result.logs.join('\n').slice(0,1000)})}/>
    <p role="status">{message}</p>
  </section>;
}
