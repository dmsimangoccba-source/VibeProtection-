import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { WorldMapView } from './components/WorldMapView';
import { LessonView } from './components/LessonView';
import { FieldLabsView } from './components/FieldLabsView';
import { ChecklistView } from './components/ChecklistView';
import { StandardsHubView, type StandardsTab } from './components/StandardsHubView';
import { getSectorById, SECTORS } from './data/curriculum';
import {
  createDefaultProgress,
  updateStreakForToday,
} from './utils/courseEngine';
import type {
  AppView,
  CertificateRecord,
  PlayerProgress,
  SectorId,
} from './types/course';

const STORAGE_KEY = 'vibeshield_academy_progress_v1';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadSavedProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...createDefaultProgress(),
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds
        : [],
      passedQuizSectorIds: Array.isArray(parsed.passedQuizSectorIds)
        ? parsed.passedQuizSectorIds
        : [],
      checkedAuditIds: Array.isArray(parsed.checkedAuditIds)
        ? parsed.checkedAuditIds
        : [],
      watchedVideoIds: Array.isArray(parsed.watchedVideoIds)
        ? parsed.watchedVideoIds
        : [],
      listenedPodcastIds: Array.isArray(parsed.listenedPodcastIds)
        ? parsed.listenedPodcastIds
        : [],
      learnerName: typeof parsed.learnerName === 'string' ? parsed.learnerName : '',
      capstoneBestScore:
        typeof parsed.capstoneBestScore === 'number' ? parsed.capstoneBestScore : 0,
      certificate: parsed.certificate ?? null,
    };
  } catch {
    return createDefaultProgress();
  }
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadSavedProgress());
  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'map';
    }
    return 'home';
  });
  const [labSectorId, setLabSectorId] = useState<SectorId>('recon-secrets');
  const [standardsTab, setStandardsTab] = useState<StandardsTab>('crosswalk');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota restrictions
    }
  }, [progress]);

  const navigate = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLesson = (sectorId: SectorId, lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      activeSectorId: sectorId,
      activeLessonId: lessonId,
    }));
    navigate('lesson');
  };

  const openSector = (sectorId: SectorId) => {
    const sector = getSectorById(sectorId);
    const nextUnfinished =
      sector.lessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
      sector.lessons[0];
    openLesson(sector.id, nextUnfinished.id);
  };

  const openLabs = (sectorId?: SectorId) => {
    if (sectorId) setLabSectorId(sectorId);
    navigate('labs');
  };

  const openStandards = (tab: StandardsTab = 'crosswalk') => {
    setStandardsTab(tab);
    navigate('standards');
  };

  const handleContinueCourse = () => {
    openLesson(progress.activeSectorId, progress.activeLessonId);
  };

  const handleCompleteLesson = (lessonId: string, xp: number) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      const updated = updateStreakForToday(prev, getTodayIso());
      return {
        ...updated,
        completedLessonIds: [...updated.completedLessonIds, lessonId],
        xp: updated.xp + xp,
      };
    });
  };

  const handleCompleteLab = (sectorId: SectorId, xp: number) => {
    setProgress((prev) => {
      if (prev.completedLabIds.includes(sectorId)) return prev;
      const updated = updateStreakForToday(prev, getTodayIso());
      return {
        ...updated,
        completedLabIds: [...updated.completedLabIds, sectorId],
        xp: updated.xp + xp,
      };
    });
  };

  const handlePassQuiz = (sectorId: SectorId, totalXp: number) => {
    setProgress((prev) => {
      if (prev.passedQuizSectorIds.includes(sectorId)) return prev;
      const updated = updateStreakForToday(prev, getTodayIso());
      return {
        ...updated,
        passedQuizSectorIds: [...updated.passedQuizSectorIds, sectorId],
        xp: updated.xp + totalXp,
      };
    });
  };

  const handleCompleteVideo = (videoId: string) => {
    setProgress((prev) => {
      if (prev.watchedVideoIds.includes(videoId)) return prev;
      const updated = updateStreakForToday(prev, getTodayIso());
      return {
        ...updated,
        watchedVideoIds: [...updated.watchedVideoIds, videoId],
        xp: updated.xp + 60,
      };
    });
  };

  const handleCompletePodcast = (episodeId: string) => {
    setProgress((prev) => {
      if (prev.listenedPodcastIds.includes(episodeId)) return prev;
      const updated = updateStreakForToday(prev, getTodayIso());
      return {
        ...updated,
        listenedPodcastIds: [...updated.listenedPodcastIds, episodeId],
        xp: updated.xp + 50,
      };
    });
  };

  const handleUpdateLearnerName = (name: string) => {
    setProgress((prev) => ({ ...prev, learnerName: name }));
  };

  const handleIssueCertificate = (record: CertificateRecord, examXp: number) => {
    setProgress((prev) => {
      const updated = updateStreakForToday(prev, getTodayIso());
      const alreadyCertified = Boolean(prev.certificate);
      return {
        ...updated,
        capstoneBestScore: Math.max(prev.capstoneBestScore, record.scorePercent),
        certificate: record,
        xp: alreadyCertified ? updated.xp : updated.xp + examXp,
      };
    });
  };

  const handleToggleAuditItem = (itemId: string) => {
    setProgress((prev) => {
      const exists = prev.checkedAuditIds.includes(itemId);
      return {
        ...prev,
        checkedAuditIds: exists
          ? prev.checkedAuditIds.filter((id) => id !== itemId)
          : [...prev.checkedAuditIds, itemId],
      };
    });
  };

  const handleResetChecklist = () => {
    setProgress((prev) => ({ ...prev, checkedAuditIds: [] }));
  };

  const handleOpenQuizForSector = (sectorId: SectorId) => {
    const sector = getSectorById(sectorId);
    const finalLesson = sector.lessons[sector.lessons.length - 1] ?? SECTORS[0].lessons[0];
    openLesson(sector.id, finalLesson.id);
  };

  const hasStarted = progress.xp > 0 || progress.completedLessonIds.length > 0;

  return (
    <div className="min-h-screen bg-[#0A0E13] text-[#E8EEF5] flex flex-col">
      <Header
        currentView={currentView}
        onNavigate={navigate}
        onContinueCourse={handleContinueCourse}
        hasStarted={hasStarted}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            progress={progress}
            onStartCourse={handleContinueCourse}
            onOpenSector={openSector}
            onOpenLabs={openLabs}
            onOpenMap={() => navigate('map')}
            onOpenStandards={openStandards}
          />
        )}

        {currentView === 'map' && (
          <WorldMapView
            progress={progress}
            onOpenLesson={openLesson}
            onOpenLab={openLabs}
          />
        )}

        {currentView === 'lesson' && (
          <LessonView
            lessonId={progress.activeLessonId}
            progress={progress}
            onSelectLesson={openLesson}
            onCompleteLesson={handleCompleteLesson}
            onCompleteVideo={handleCompleteVideo}
            onOpenLab={openLabs}
            onOpenStandards={openStandards}
            onPassQuiz={handlePassQuiz}
            onBackToMap={() => navigate('map')}
          />
        )}

        {currentView === 'labs' && (
          <FieldLabsView
            initialSectorId={labSectorId}
            progress={progress}
            onCompleteLab={handleCompleteLab}
            onOpenQuizForSector={handleOpenQuizForSector}
          />
        )}

        {currentView === 'standards' && (
          <StandardsHubView
            key={standardsTab}
            initialTab={standardsTab}
            progress={progress}
            onCompleteVideo={handleCompleteVideo}
            onCompletePodcast={handleCompletePodcast}
            onUpdateLearnerName={handleUpdateLearnerName}
            onIssueCertificate={handleIssueCertificate}
            onOpenSector={openSector}
          />
        )}

        {currentView === 'checklist' && (
          <ChecklistView
            checkedIds={progress.checkedAuditIds}
            onToggleItem={handleToggleAuditItem}
            onResetChecklist={handleResetChecklist}
          />
        )}
      </main>

      <footer className="border-t border-[#1E2A38] bg-[#0A0E13] py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>VibeShield Academy — Ethical cybersecurity &amp; app hardening course</span>
          <span>Progress stored locally in your browser · Only test systems you own</span>
        </div>
      </footer>
    </div>
  );
}
