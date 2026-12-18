/* ================================================================
   KodMarra — DashboardPage.jsx
   ================================================================ */

import { useState, useEffect } from 'react';
import {useLocation, useNavigationType} from 'react-router-dom';
import {sequence} from '../data/course.js';
import {useCourse} from '../hooks/useCourse.js';
import { useAuth } from '../hooks/useAuth.js';
import { useProgress } from '../hooks/useProgress.js';
import * as lessonService from '../services/lessonService.js';
import * as quizService from '../services/quizService.js';
import * as bookmarkService from '../services/bookmarkService.js';
import * as badgeService from '../services/badgeService.js';
import ProgressCard from '../components/dashboard/ProgressCard.jsx';
import StatsGrid from '../components/dashboard/StatsGrid.jsx';
import LessonCard from '../components/lesson/LessonCard.jsx';
import FloatingSymbols from '../components/common/FloatingSymbols.jsx';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigation = useNavigationType();
  const unlockedLesson = navigation === 'PUSH' && location.state?.userId === user?.id
    ? location.state.unlockedLesson : null;
  const session = useCourse(user?.id);
  const { progress } = useProgress();
  const [lessons, setLessons] = useState([]);
  
  useEffect(() => {
    // published va draft(locked) darslarni olish
    const all = lessonService.getAll();
    setLessons(all);
  }, []);

  if (!user || !progress) return null;

  const completedCount = session.data?.index ?? 0;
  // Faqat published bo'lgan darslar sonini hisoblaymiz
  const totalPublished = lessons.filter(l => l.status === 'published').length;
  const quizResults = quizService.getUserResults(user.id);
  const highestScore = quizResults.length ? Math.max(...quizResults.map((result) => result.score)) : 0;
  const stats = {
    lessons: completedCount,
    quizzes: progress.passedQuizzes.length,
    tasks: progress.completedTasks.length,
    badges: badgeService.getUserBadges(user.id).length,
  };
  const lastLesson = progress.lastLessonId ? lessonService.getById(progress.lastLessonId) : null;
  const bookmarkCount = bookmarkService.getAll(user.id).length;

  return (
    <main className="dashboard-page relative">
      <FloatingSymbols calm={true} />
      
      <div className="dashboard-inner relative z-10">
        
        {/* Welcome qismi */}
        <section className="dashboard-welcome mb-3">
          <div className="welcome-content">
            <div className="welcome-text">
              <h1 className="anim-fade-up">Xush kelibsiz, <span className="accent">{user.name.split(' ')[0]}</span>!</h1>
              <p className="anim-fade-up anim-delay-1 text-muted">Bugun yana qanday yangi narsalarni o'rganamiz?</p>
            </div>
            <div className="anim-fade-up anim-delay-2">
              <ProgressCard completedCount={completedCount} totalLessons={totalPublished} />
            </div>
          </div>
        </section>

        <section className="dashboard-summary anim-fade-up anim-delay-3">
          <StatsGrid stats={stats} />
          <div className="dashboard-quick-info">
            <p><strong>Oxirgi dars:</strong> {lastLesson ? lastLesson.title : 'Hali boshlanmagan'}</p>
            <p><strong>Eng yuqori test bali:</strong> {highestScore}%</p>
            <p><strong>Saqlangan darslar:</strong> {bookmarkCount}</p>
          </div>
        </section>

        {/* Darslar ro'yxati */}
        <section className="dashboard-lessons anim-fade-up anim-delay-3">
          <div className="section-header">
            <h2>Asosiy darslar</h2>
            <div className="view-toggle">
              {/* Keyinchalik bu yerga list/grid toggle qo'shish mumkin */}
            </div>
          </div>

          {session.message && <p role="alert">{session.message} <button onClick={session.reload}>Qayta urinish</button></p>}
          <div className="lesson-grid">
            {lessons.map(lesson => (
              <LessonCard 
                key={lesson.id} 
                lesson={lesson} 
                celebrate={!!session.data && unlockedLesson === lesson.id && sequence[completedCount] === lesson.id}
                isCompleted={sequence.slice(0,completedCount).includes(lesson.id)}
                isLocked={!session.data || lesson.status !== 'published' || (sequence.includes(lesson.id) ? sequence.indexOf(lesson.id)>completedCount : completedCount<sequence.length)}
              />
            ))}
          </div>
        </section>
        
      </div>
    </main>
  );
}
