import {useEffect, useState} from 'react';
import {useParams,Link} from 'react-router-dom';
import {useAuth} from '../hooks/useAuth.js';
import {useCourse} from '../hooks/useCourse.js';
import {useProgress} from '../hooks/useProgress.js';
import {sequence} from '../data/course.js';
import {getById} from '../services/lessonService.js';
import * as bookmarks from '../services/bookmarkService.js';
import * as quizzes from '../services/quizService.js';
import NoteEditor from '../components/lesson/NoteEditor.jsx';
import VideoPlaceholder from '../components/lesson/VideoPlaceholder.jsx';
import LessonCheck from '../components/lesson/LessonCheck.jsx';
import CodeEditor from '../components/lesson/CodeEditor.jsx';
import './LessonPage.css';

export default function LessonPage(){
  const {lessonId}=useParams();
  const {user}=useAuth();
  return <Reader key={user.id+lessonId} lessonId={lessonId} user={user}/>;
}
const temporaryVideo = 'https://www.youtube-nocookie.com/embed/zJuDsji3IbE';
const facts = {
  'js-intro': 'console.log(2 + 3) konsolda 5 chiqaradi. Ifodani qo‘shtirnoq ichida yozsangiz, konsolda 2 + 3 matnini ko‘rasiz.',
  variables: 'const bilan yaratilgan massivga yangi element qo‘sha olasiz. const o‘zgaruvchiga boshqa massivni qayta tayinlashni cheklaydi.',
  conditions: 'JavaScript if ichidagi qiymatni rost yoki yolg‘on deb baholaydi. Masalan, 0 yolg‘on, lekin "0" matni rost deb olinadi.',
  functions: 'Funksiyada return ishlashi bilan boshqaruv chaqirgan joyga qaytadi. O‘sha chaqiruvda return dan keyingi qatorlar bajarilmaydi.',
  arrays: 'Uchta elementli massivning oxirgi indeksi 2. Oxirgi elementni indeksini hisoblamasdan massiv.at(-1) orqali ham olasiz.',
  dom: 'document.createElement yangi element yaratadi. Uni ekranda ko‘rsatish uchun sahifadagi elementga append orqali qo‘shasiz.'
};

function Reader({lessonId,user}){
  const session=useCourse(user.id);
  const {completeLesson, recordQuizPass, completeTask}=useProgress();
  const lesson=getById(lessonId);
  const [saved,setSaved]=useState(()=>bookmarks.isBookmarked(user.id,lessonId));
  useEffect(()=>{window.scrollTo(0,0)},[]);
  const index=sequence.indexOf(lessonId);
  const back=<Link className="back-link" to="/dashboard">← Darslar</Link>;
  if(!session.data) return <main className="container section">{session.message || 'Dars yuklanmoqda…'} {session.message && <button onClick={session.reload}>Qayta urinish</button>}</main>;
  if(!lesson || lesson.status!=='published' || (index<0 ? session.data.index<sequence.length : index>session.data.index)) return <main className="container section">{back}<h1>Dars yopiq</h1><p>Avval joriy darsni yakunlang.</p></main>;
  function pass(){
    completeLesson(lessonId);
    completeTask('checkpoint-'+lessonId);
    const quizId=lesson.quizId || 'quiz-'+lessonId;
    recordQuizPass(quizId,100);
    quizzes.saveResult({userId:user.id,lessonId,quizId,score:100,passed:true,answers:[]});
  }
  return <main className="lesson-page"><div className="container" style={{maxWidth:1000}}>
    <div className="lesson-top-nav">{back}<button className="btn btn-ghost" onClick={()=>setSaved(bookmarks.toggle(user.id,lessonId))}>{saved?'✓ Saqlangan':'Saqlash'}</button></div>
    <header className="lesson-header"><div className="lesson-kicker">{index>=0 && 'DARS '+String(index+1).padStart(2,'0')+' / 06 · '}{lesson.duration} daqiqa</div><h1 className="lesson-title">{lesson.title}</h1><p>{lesson.shortDescription}</p></header>
    {facts[lessonId] && <aside className="highlight-box info"><h2 className="hl-title">Qiziqarli fakt</h2><p>{facts[lessonId]}</p></aside>}
    {(lesson.videoUrl || index >= 0) && <VideoPlaceholder videoUrl={lesson.videoUrl || temporaryVideo} thumbnail={lesson.videoThumbnail}/>}
    {index >= 0 && !lesson.videoUrl && <p className="video-link"><a href="https://youtu.be/zJuDsji3IbE" target="_blank" rel="noreferrer">Videoni YouTube’da ochish ↗</a></p>}
    <div className="lesson-content-area">{lesson.content.map((block, idx) => {
              switch (block.type) {
                case 'heading':
                  return <h2 key={idx} className="content-h2">{block.text}</h2>;
                case 'paragraph':
                  return <p key={idx} className="content-p">{block.text}</p>;
                case 'list':
                  return (
                    <ul key={idx} className="content-ul">
                      {block.items.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  );
                case 'highlight':
                  return (
                    <div key={idx} className={`highlight-box ${block.variant}`}>
                      {block.title && <div className="hl-title">{block.title}</div>}
                      <p>{block.text}</p>
                    </div>
                  );
                case 'code':
                  return (
                    <div key={idx} className="static-code-block mb-2">
                      {block.label && <div className="static-code-label">{block.label}</div>}
                      <pre><code>{block.code}</code></pre>
                    </div>
                  );
                default:
                  return null;
              }
            })}
    {lesson.starterCode && <CodeEditor initialCode={lesson.starterCode} userId={user.id} storageId={'lesson_'+lessonId}/>}
    <NoteEditor lessonId={lessonId}/></div>
    {index>=0 && <LessonCheck lesson={lesson} userId={user.id} session={session} onPass={pass}/>}
  </div></main>;
}
