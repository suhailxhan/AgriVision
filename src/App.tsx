import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Bug,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FlaskConical,
  Leaf,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import {
  ARTICLES_SEED,
  DEMO_ACCOUNTS,
  ORGANIC_PRACTICES_SEED,
  PESTICIDES_SEED,
  buildFallbackAdvisory,
} from './data/seedData.ts';
import {
  calculateLearningProgress,
  countAdvisoriesByStatus,
  filterArticles,
  filterOrganicPractices,
  filterPesticides,
  validateAdvisoryInput,
} from './utils/agrisageLogic.ts';
import type {
  AdvisoryRecord,
  AdvisoryStatus,
  AppView,
  ArticleItem,
  AuthSession,
  CropEntry,
  DemoAccountSeed,
  FarmProfile,
  FeedbackReport,
  FeedbackTargetType,
  OrganicPractice,
  PesticideItem,
  SavedItemRecord,
} from './types.ts';
import {
  auth,
  createUserAdvisory,
  deleteUserAdvisory,
  ensureUserDocument,
  loadCompletedIds,
  loadFeedbackReports,
  loadSavedItems,
  loadUserAdvisories,
  loadUserFarm,
  markLearningComplete,
  removeBookmark,
  saveBookmark,
  saveUserFarm,
  seedDemoDataForUser,
  signInWithGoogle,
  signOutFirebase,
  submitFeedbackToFirestore,
  updateAdvisoryStatus,
} from './firebase.ts';
import { BackgroundEffects } from './components/BackgroundEffects.tsx';
import { Header } from './components/Header.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { Footer } from './components/Footer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { FeedbackModal } from './components/FeedbackModal.tsx';
import { LandingView } from './components/LandingView.tsx';
import { LegalPages } from './components/LegalPages.tsx';
import { SafeImage } from './components/SafeImage.tsx';

const EMPTY_FARM: FarmProfile = {
  name: 'My Farm',
  region: '',
  size: '10',
  sizeUnit: 'acres',
  crops: [],
  cropEntries: [],
  soilType: 'Loamy Silt',
  language: 'English',
  notificationsEnabled: true,
};

const CROP_STAGES = [
  'Seedling',
  'Vegetative Growth',
  'Flowering',
  'Fruiting',
  'Grain Fill',
  'Pre-Harvest',
];

const SOIL_TYPES = [
  'Loamy Silt',
  'Clay Loam',
  'Sandy Loam',
  'Alluvial',
  'Peaty Organic',
  'Chalky / Alkaline',
];

const LANGUAGES = ['English', 'Spanish', 'Hindi', 'Punjabi', 'French'];

function cloneDemoData(account: DemoAccountSeed) {
  return {
    farm: {
      ...account.farm,
      crops: [...account.farm.crops],
      cropEntries: account.farm.cropEntries.map((c) => ({ ...c })),
    },
    advisories: account.advisories.map((a) => ({
      ...a,
      analysis: {
        ...a.analysis,
        possibleCauses: [...a.analysis.possibleCauses],
        nonChemicalSteps: [...a.analysis.nonChemicalSteps],
        pesticideRecommendations: a.analysis.pesticideRecommendations.map((p) => ({
          ...p,
          ppe: [...p.ppe],
        })),
      },
    })),
    savedItems: account.savedItems.map((s) => ({ ...s })),
    completedIds: [...account.completedIds],
    feedbackReports: account.feedbackReports.map((f) => ({ ...f })),
  };
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [demoSeeded, setDemoSeeded] = useState(true);
  const [seedingSample, setSeedingSample] = useState(false);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Toast notifications
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' | 'error' } | null>(null);

  // Catalog data (loaded from API with seed fallback)
  const [pesticides, setPesticides] = useState<PesticideItem[]>(PESTICIDES_SEED);
  const [organicPractices, setOrganicPractices] = useState<OrganicPractice[]>(ORGANIC_PRACTICES_SEED);
  const [articles, setArticles] = useState<ArticleItem[]>(ARTICLES_SEED);

  // User/demo scoped records
  const [farm, setFarm] = useState<FarmProfile>(EMPTY_FARM);
  const [advisories, setAdvisories] = useState<AdvisoryRecord[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItemRecord[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [feedbackReports, setFeedbackReports] = useState<FeedbackReport[]>([]);

  // Detail & filter states
  const [selectedAdvisoryId, setSelectedAdvisoryId] = useState<string | null>(null);
  const [selectedOrganic, setSelectedOrganic] = useState<OrganicPractice | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [pesticideSearch, setPesticideSearch] = useState('');
  const [pesticideCategory, setPesticideCategory] = useState('All');
  const [pesticideCrop, setPesticideCrop] = useState('All');

  const [organicSearch, setOrganicSearch] = useState('');
  const [organicCategory, setOrganicCategory] = useState('All');
  const [organicLevel, setOrganicLevel] = useState('All');

  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategory, setArticleCategory] = useState('All');

  const [historyFilter, setHistoryFilter] = useState<'all' | AdvisoryStatus>('all');

  // Advisory creation form
  const [advCrop, setAdvCrop] = useState('Tomatoes');
  const [advStage, setAdvStage] = useState('Vegetative Growth');
  const [advRegion, setAdvRegion] = useState('');
  const [advSymptoms, setAdvSymptoms] = useState('');
  const [advNotes, setAdvNotes] = useState('');
  const [advError, setAdvError] = useState<string | null>(null);
  const [advSubmitting, setAdvSubmitting] = useState(false);

  // Farm editing / crop entry form
  const [farmSaving, setFarmSaving] = useState(false);
  const [newCropName, setNewCropName] = useState('');
  const [newCropStage, setNewCropStage] = useState('Vegetative Growth');
  const [newCropArea, setNewCropArea] = useState('');

  // Feedback modal state
  const [feedbackModal, setFeedbackModal] = useState<{
    isOpen: boolean;
    targetType: FeedbackTargetType;
    targetId: string;
    targetLabel: string;
  }>({
    isOpen: false,
    targetType: 'general',
    targetId: 'general',
    targetLabel: 'AgriSage',
  });

  const showToast = (message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const activateDemoAccount = (account: DemoAccountSeed, silent = false) => {
    const cloned = cloneDemoData(account);
    setSession({
      mode: 'demo',
      uid: account.id,
      displayName: account.displayName,
      email: account.email,
      role: account.role,
      roleLabel: account.roleLabel,
      demoAccountId: account.id,
    });
    setFarm(cloned.farm);
    setAdvisories(cloned.advisories);
    setSavedItems(cloned.savedItems);
    setCompletedIds(cloned.completedIds);
    setFeedbackReports(cloned.feedbackReports);
    setDemoSeeded(true);
    setAdvCrop(cloned.farm.crops[0] || 'Tomatoes');
    setAdvRegion(cloned.farm.region);
    setSelectedAdvisoryId(null);
    setSelectedOrganic(null);
    setSelectedArticle(null);
    setIsAuthModalOpen(false);
    setAuthError(null);
    setActiveView('dashboard');
    if (!silent) {
      showToast(`Signed in as ${account.displayName} (${account.roleLabel})`);
    }
  };

  // Load public reference catalog from Express API with local seed fallback
  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const [pRes, oRes, aRes] = await Promise.all([
          fetch('/api/pesticides'),
          fetch('/api/organic-practices'),
          fetch('/api/articles'),
        ]);
        if (!active) return;
        if (pRes.ok) {
          const data = await pRes.json();
          if (Array.isArray(data) && data.length > 0) setPesticides(data);
        }
        if (oRes.ok) {
          const data = await oRes.json();
          if (Array.isArray(data) && data.length > 0) setOrganicPractices(data);
        }
        if (aRes.ok) {
          const data = await aRes.json();
          if (Array.isArray(data) && data.length > 0) setArticles(data);
        }
      } catch {
        // Fallback seeds remain loaded cleanly
      }
    }
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth listener + ?autostart=1 support
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shouldAutostart = params.get('autostart') === '1';

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const seeded = await ensureUserDocument(user, 'farmer');
          const [loadedFarm, loadedAdv, loadedSaved, loadedCompleted, loadedFeedback] =
            await Promise.all([
              loadUserFarm(user.uid),
              loadUserAdvisories(user.uid),
              loadSavedItems(user.uid),
              loadCompletedIds(user.uid),
              loadFeedbackReports(user.uid),
            ]);
          setSession({
            mode: 'firebase',
            uid: user.uid,
            displayName: user.displayName || 'AgriSage Grower',
            email: user.email || '',
            role: 'farmer',
            roleLabel: 'Verified Account',
          });
          setDemoSeeded(seeded);
          setFarm(loadedFarm || EMPTY_FARM);
          setAdvisories(loadedAdv);
          setSavedItems(loadedSaved);
          setCompletedIds(loadedCompleted);
          setFeedbackReports(loadedFeedback);
          setAdvCrop(loadedFarm?.crops[0] || 'Tomatoes');
          setAdvRegion(loadedFarm?.region || '');
          setActiveView((prev) => (prev === 'landing' ? 'dashboard' : prev));
        } catch {
          setAuthError('Signed in, but could not load saved cloud records. Please retry.');
        }
      } else if (shouldAutostart) {
        activateDemoAccount(DEMO_ACCOUNTS[0], true);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setIsAuthModalOpen(false);
      showToast('Signed in with Google and synced your workspace.');
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed before completing.'
          : 'Google sign-in is unavailable in this browser window. Try a seeded demo account below.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (session?.mode === 'firebase') {
      try {
        await signOutFirebase();
      } catch {
        // Ignore transient sign-out failure
      }
    }
    setSession(null);
    setFarm(EMPTY_FARM);
    setAdvisories([]);
    setSavedItems([]);
    setCompletedIds([]);
    setFeedbackReports([]);
    setSelectedAdvisoryId(null);
    setSelectedOrganic(null);
    setSelectedArticle(null);
    setActiveView('landing');
    showToast('Signed out of AgriSage.', 'info');
  };

  const handleLoadSampleDataIntoCloud = async () => {
    if (!session || session.mode !== 'firebase' || demoSeeded) return;
    setSeedingSample(true);
    try {
      await seedDemoDataForUser(session.uid);
      const [loadedFarm, loadedAdv, loadedSaved, loadedCompleted] = await Promise.all([
        loadUserFarm(session.uid),
        loadUserAdvisories(session.uid),
        loadSavedItems(session.uid),
        loadCompletedIds(session.uid),
      ]);
      setFarm(loadedFarm || EMPTY_FARM);
      setAdvisories(loadedAdv);
      setSavedItems(loadedSaved);
      setCompletedIds(loadedCompleted);
      setDemoSeeded(true);
      showToast('Sample farm profile, advisories, and bookmarks loaded.');
    } catch {
      showToast('Could not load sample data right now.', 'error');
    } finally {
      setSeedingSample(false);
    }
  };

  const isSaved = (itemType: SavedItemRecord['itemType'], itemId: string) =>
    savedItems.some((s) => s.itemType === itemType && s.itemId === itemId);

  const handleToggleBookmark = async (
    itemType: SavedItemRecord['itemType'],
    itemId: string,
    title: string
  ) => {
    if (!session) {
      setIsAuthModalOpen(true);
      return;
    }
    const existing = savedItems.find((s) => s.itemType === itemType && s.itemId === itemId);
    if (existing) {
      setSavedItems((prev) => prev.filter((s) => s.id !== existing.id));
      if (session.mode === 'firebase') {
        try {
          await removeBookmark(session.uid, itemType, itemId);
        } catch {
          setSavedItems((prev) => [...prev, existing]);
          showToast('Unable to remove bookmark.', 'error');
          return;
        }
      }
      showToast('Removed from Saved Library.', 'info');
    } else {
      const record: SavedItemRecord = {
        id: `${itemType}-${itemId}`,
        itemType,
        itemId,
        title,
        createdAt: new Date().toISOString(),
      };
      setSavedItems((prev) => [record, ...prev]);
      if (session.mode === 'firebase') {
        try {
          await saveBookmark(session.uid, itemType, itemId, title);
        } catch {
          setSavedItems((prev) => prev.filter((s) => s.id !== record.id));
          showToast('Unable to save bookmark.', 'error');
          return;
        }
      }
      showToast('Saved to your library.');
    }
  };

  const handleMarkComplete = async (itemType: 'organic' | 'article', itemId: string) => {
    if (!session) {
      setIsAuthModalOpen(true);
      return;
    }
    if (completedIds.includes(itemId)) return;
    setCompletedIds((prev) => [...prev, itemId]);
    if (session.mode === 'firebase') {
      try {
        await markLearningComplete(session.uid, itemType, itemId);
      } catch {
        setCompletedIds((prev) => prev.filter((id) => id !== itemId));
        showToast('Could not save learning progress.', 'error');
        return;
      }
    }
    showToast('Marked complete in your learning progress.');
  };

  const handleCreateAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateAdvisoryInput(advCrop, advSymptoms);
    if (validationError) {
      setAdvError(validationError);
      return;
    }
    if (!session) {
      setIsAuthModalOpen(true);
      return;
    }
    setAdvError(null);
    setAdvSubmitting(true);
    try {
      let analysis = buildFallbackAdvisory(advCrop.trim(), advSymptoms.trim(), advRegion.trim());
      try {
        const res = await fetch('/api/advisories/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            crop: advCrop.trim(),
            stage: advStage,
            symptoms: advSymptoms.trim(),
            region: advRegion.trim(),
            notes: advNotes.trim(),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.analysis?.summary) {
            analysis = data.analysis;
          } else if (data?.summary) {
            analysis = data;
          }
        }
      } catch {
        // Retain fallback advisory cleanly
      }

      const newRecord: AdvisoryRecord = {
        id: `adv-${Date.now()}`,
        ownerId: session.uid,
        createdAt: new Date().toISOString(),
        crop: advCrop.trim(),
        stage: advStage,
        symptoms: advSymptoms.trim(),
        region: advRegion.trim(),
        notes: advNotes.trim(),
        status: 'open',
        analysis,
      };

      if (session.mode === 'firebase') {
        await createUserAdvisory(session.uid, newRecord);
      }
      setAdvisories((prev) => [newRecord, ...prev]);
      setSelectedAdvisoryId(newRecord.id);
      setAdvSymptoms('');
      setAdvNotes('');
      setActiveView('advisory-detail');
      showToast('Advisory created and saved.');
    } catch {
      setAdvError('Unable to save advisory right now. Please try again.');
    } finally {
      setAdvSubmitting(false);
    }
  };

  const handleUpdateAdvisoryStatus = async (advisoryId: string, nextStatus: AdvisoryStatus) => {
    const target = advisories.find((a) => a.id === advisoryId);
    if (!target || target.status === 'archived') return;

    setAdvisories((prev) =>
      prev.map((a) => (a.id === advisoryId ? { ...a, status: nextStatus } : a))
    );
    if (session?.mode === 'firebase') {
      try {
        await updateAdvisoryStatus(advisoryId, nextStatus);
      } catch {
        setAdvisories((prev) =>
          prev.map((a) => (a.id === advisoryId ? { ...a, status: target.status } : a))
        );
        showToast('Could not update advisory status.', 'error');
        return;
      }
    }
    showToast(`Advisory marked as ${nextStatus}.`, 'info');
  };

  const handleDeleteAdvisory = async (advisoryId: string) => {
    const previous = advisories;
    setAdvisories((prev) => prev.filter((a) => a.id !== advisoryId));
    setConfirmDeleteId(null);
    if (selectedAdvisoryId === advisoryId) {
      setSelectedAdvisoryId(null);
      setActiveView('history');
    }
    if (session?.mode === 'firebase') {
      try {
        await deleteUserAdvisory(advisoryId);
      } catch {
        setAdvisories(previous);
        showToast('Could not delete advisory.', 'error');
        return;
      }
    }
    showToast('Advisory deleted.', 'info');
  };

  const handleSaveFarm = async (updatedFarm: FarmProfile) => {
    setFarm(updatedFarm);
    if (!session) return;
    setFarmSaving(true);
    try {
      if (session.mode === 'firebase') {
        await saveUserFarm(session.uid, updatedFarm);
      }
      showToast('Farm profile saved.');
    } catch {
      showToast('Could not save farm profile right now.', 'error');
    } finally {
      setFarmSaving(false);
    }
  };

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCropName.trim();
    if (!cleaned) return;
    if (farm.crops.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      showToast('That crop is already on your farm profile.', 'info');
      return;
    }
    const entry: CropEntry = {
      name: cleaned,
      stage: newCropStage,
      area: newCropArea.trim() || undefined,
    };
    const updated: FarmProfile = {
      ...farm,
      crops: [...farm.crops, cleaned],
      cropEntries: [...farm.cropEntries, entry],
    };
    setNewCropName('');
    setNewCropArea('');
    await handleSaveFarm(updated);
  };

  const handleRemoveCrop = async (cropName: string) => {
    const updated: FarmProfile = {
      ...farm,
      crops: farm.crops.filter((c) => c !== cropName),
      cropEntries: farm.cropEntries.filter((c) => c.name !== cropName),
    };
    await handleSaveFarm(updated);
  };

  const handleSubmitFeedback = async (
    targetType: FeedbackTargetType,
    targetId: string,
    message: string
  ) => {
    if (session?.mode === 'firebase') {
      const saved = await submitFeedbackToFirestore(session.uid, targetType, targetId, message);
      setFeedbackReports((prev) => [saved, ...prev]);
      showToast('Feedback submitted and saved to your account.');
      return;
    }

    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ownerId: session?.uid || 'guest',
        targetType,
        targetId,
        message,
      }),
    });
    const created: FeedbackReport = res.ok
      ? await res.json()
      : {
          id: `fb-${Date.now()}`,
          ownerId: session?.uid || 'guest',
          targetType,
          targetId,
          message,
          status: 'submitted',
          createdAt: new Date().toISOString(),
        };
    setFeedbackReports((prev) => [created, ...prev]);
    showToast('Thank you! Your report has been recorded.');
  };

  const openFeedback = (
    targetType: FeedbackTargetType,
    targetId: string,
    targetLabel: string
  ) => {
    setFeedbackModal({
      isOpen: true,
      targetType,
      targetId,
      targetLabel,
    });
  };

  // Derived data
  const totalLessons = organicPractices.length + articles.length;
  const learningPercent = useMemo(
    () => calculateLearningProgress(completedIds, totalLessons),
    [completedIds, totalLessons]
  );
  const statusCounts = useMemo(() => countAdvisoriesByStatus(advisories), [advisories]);

  const pesticideCategories = useMemo(
    () => ['All', ...Array.from(new Set(pesticides.map((p) => p.category)))],
    [pesticides]
  );
  const pesticideCrops = useMemo(
    () => ['All', ...Array.from(new Set(pesticides.flatMap((p) => p.approvedCrops)))],
    [pesticides]
  );
  const filteredPesticides = useMemo(
    () => filterPesticides(pesticides, pesticideSearch, pesticideCategory, pesticideCrop),
    [pesticides, pesticideSearch, pesticideCategory, pesticideCrop]
  );

  const organicCategories = useMemo(
    () => ['All', ...Array.from(new Set(organicPractices.map((p) => p.category)))],
    [organicPractices]
  );
  const filteredOrganic = useMemo(
    () => filterOrganicPractices(organicPractices, organicSearch, organicCategory, organicLevel),
    [organicPractices, organicSearch, organicCategory, organicLevel]
  );

  const articleCategories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );
  const filteredArticles = useMemo(
    () => filterArticles(articles, articleSearch, articleCategory),
    [articles, articleSearch, articleCategory]
  );

  const filteredHistory = useMemo(
    () =>
      historyFilter === 'all'
        ? advisories
        : advisories.filter((a) => a.status === historyFilter),
    [advisories, historyFilter]
  );

  const selectedAdvisory = useMemo(
    () => advisories.find((a) => a.id === selectedAdvisoryId) || null,
    [advisories, selectedAdvisoryId]
  );

  const navigate = (view: AppView) => {
    setSelectedOrganic(null);
    setSelectedArticle(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderStatusBadge = (status: AdvisoryStatus) => {
    const map: Record<AdvisoryStatus, { label: string; cls: string }> = {
      open: { label: 'Open', cls: 'bg-[#3975A8]/12 text-[#3975A8] border-[#3975A8]/25' },
      reviewed: { label: 'Reviewed', cls: 'bg-[#2F7D50]/12 text-[#174B38] border-[#2F7D50]/25' },
      archived: { label: 'Archived', cls: 'bg-[#66756B]/12 text-[#66756B] border-[#66756B]/25' },
    };
    const cfg = map[status];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}`}>
        {cfg.label}
      </span>
    );
  };

  const isLegalPage =
    activeView === 'privacy' ||
    activeView === 'terms' ||
    activeView === 'about' ||
    activeView === 'contact';

  const showSidebar =
    Boolean(session) && activeView !== 'landing' && !isLegalPage;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F7F0] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#174B38] font-semibold">
          <Sprout className="w-6 h-6 text-[#2F7D50] animate-pulse" />
          <span>Loading AgriSage...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-[#1D2B24] relative">
      <BackgroundEffects />

      <Header
        session={session}
        activeView={activeView}
        onNavigate={navigate}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* Toast Banner */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-sm font-medium flex items-center gap-2.5 ${
            toast.tone === 'error'
              ? 'bg-[#B94343] text-white border-[#B94343]'
              : toast.tone === 'info'
                ? 'bg-[#174B38] text-white border-[#174B38]'
                : 'bg-white text-[#174B38] border-[#2F7D50]/30'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#2F7D50] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex-1 flex">
        {showSidebar && session && (
          <Sidebar
            session={session}
            activeView={activeView}
            isOpenMobile={isMobileMenuOpen}
            isCollapsed={isSidebarCollapsed}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
            onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
            onNavigate={navigate}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onSignOut={handleSignOut}
          />
        )}

        <main className="flex-1 min-w-0">
          {activeView === 'landing' && (
            <LandingView
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onSelectDemo={(acct) => activateDemoAccount(acct)}
              onNavigate={navigate}
            />
          )}

          {isLegalPage && (
            <LegalPages
              view={activeView}
              onBack={(v) => navigate(session ? 'dashboard' : v)}
              onSubmitInquiry={handleSubmitFeedback}
            />
          )}

          {/* DASHBOARD */}
          {activeView === 'dashboard' && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#2F7D50] uppercase tracking-wider">
                    {session?.mode === 'demo' ? `Demo Workspace · ${session.roleLabel}` : 'Farm Overview'}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                    Welcome back, {session?.displayName || 'Grower'}
                  </h1>
                  <p className="text-sm text-[#66756B]">
                    {farm.name}
                    {farm.region ? ` · ${farm.region}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {session?.mode === 'firebase' && !demoSeeded && (
                    <button
                      type="button"
                      onClick={handleLoadSampleDataIntoCloud}
                      disabled={seedingSample}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#2F7D50] text-[#174B38] text-sm font-semibold hover:bg-[#A7D7A8]/20 transition cursor-pointer disabled:opacity-60"
                    >
                      {seedingSample ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sprout className="w-4 h-4 text-[#2F7D50]" />
                      )}
                      <span>Load Sample Data</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate('advisory-new')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create advisory</span>
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {[
                  {
                    label: 'Farm Area',
                    value: `${farm.size || '0'} ${farm.sizeUnit}`,
                    sub: `${farm.crops.length} tracked crops`,
                    icon: MapPin,
                  },
                  {
                    label: 'Active Advisories',
                    value: String(statusCounts.open + statusCounts.reviewed),
                    sub: `${statusCounts.open} open · ${statusCounts.reviewed} reviewed`,
                    icon: Bug,
                  },
                  {
                    label: 'Learning Progress',
                    value: `${learningPercent}%`,
                    sub: `${completedIds.length} of ${totalLessons} completed`,
                    icon: BookOpen,
                  },
                  {
                    label: 'Saved Library',
                    value: String(savedItems.length),
                    sub: 'Bookmarked guides & labels',
                    icon: Bookmark,
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="bg-white rounded-2xl border border-[#E4EAE4] p-5 shadow-sm card-3d space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#66756B]">{stat.label}</span>
                        <Icon className="w-4 h-4 text-[#2F7D50]" />
                      </div>
                      <p className="text-2xl font-bold text-[#174B38] tabular-nums">{stat.value}</p>
                      <p className="text-[11px] text-[#66756B]">{stat.sub}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    title: 'Create advisory',
                    desc: 'Log crop symptoms for organic-first steps and safety reminders.',
                    icon: ClipboardList,
                    view: 'advisory-new' as AppView,
                  },
                  {
                    title: 'Explore organic methods',
                    desc: 'Review composting, rotation, and beneficial insect guides.',
                    icon: Leaf,
                    view: 'organic' as AppView,
                  },
                  {
                    title: 'View pesticide safety',
                    desc: 'Check PPE, PHI, REI, and official label factsheets.',
                    icon: ShieldCheck,
                    view: 'pesticide-guide' as AppView,
                  },
                ].map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.title}
                      type="button"
                      onClick={() => navigate(action.view)}
                      className="group text-left bg-white rounded-2xl border border-[#E4EAE4] hover:border-[#2F7D50] p-5 shadow-sm card-3d flex items-start gap-4 cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#2F7D50]/12 text-[#2F7D50] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-[#174B38]">
                          <span>{action.title}</span>
                          <ArrowRight className="w-4 h-4 text-[#2F7D50] group-hover:translate-x-0.5 transition" />
                        </div>
                        <p className="text-xs text-[#66756B] leading-relaxed">{action.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Advisories */}
                <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E4EAE4] p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#174B38]">Recent advisories</h2>
                    <button
                      type="button"
                      onClick={() => navigate('history')}
                      className="text-xs font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                    >
                      View all &rarr;
                    </button>
                  </div>

                  {advisories.length === 0 ? (
                    <div className="rounded-2xl bg-[#F7F7F0] border border-dashed border-[#E4EAE4] p-8 text-center space-y-3">
                      <Bug className="w-8 h-8 text-[#66756B] mx-auto" />
                      <p className="text-sm font-medium text-[#1D2B24]">No advisories yet</p>
                      <p className="text-xs text-[#66756B]">
                        Start your first crop observation to receive organic-first steps.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('advisory-new')}
                        className="px-4 py-2 rounded-xl bg-[#2F7D50] text-white text-xs font-semibold cursor-pointer"
                      >
                        Create advisory
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E4EAE4]">
                      {advisories.slice(0, 4).map((adv) => (
                        <button
                          key={adv.id}
                          type="button"
                          onClick={() => {
                            setSelectedAdvisoryId(adv.id);
                            setActiveView('advisory-detail');
                          }}
                          className="w-full text-left py-3.5 hover:bg-[#F7F7F0]/70 px-2 -mx-2 rounded-xl transition flex items-start justify-between gap-4 cursor-pointer"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-[#174B38]">
                                {adv.crop}
                              </span>
                              {adv.stage && (
                                <span className="text-[11px] text-[#66756B]">· {adv.stage}</span>
                              )}
                            </div>
                            <p className="text-xs text-[#66756B] line-clamp-1">{adv.symptoms}</p>
                            <p className="text-[11px] text-[#66756B]">
                              {new Date(adv.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          {renderStatusBadge(adv.status)}
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                {/* Recommended Learning & Farm Snapshot */}
                <section className="lg:col-span-5 bg-white rounded-3xl border border-[#E4EAE4] p-6 shadow-sm space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-[#174B38]">Farm snapshot</h2>
                      <button
                        type="button"
                        onClick={() => navigate('farm')}
                        className="text-xs font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                      >
                        Manage &rarr;
                      </button>
                    </div>
                    <div className="rounded-2xl bg-[#F7F7F0] p-4 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#66756B]">Soil type</span>
                        <span className="font-semibold text-[#1D2B24]">{farm.soilType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#66756B]">Language</span>
                        <span className="font-semibold text-[#1D2B24]">{farm.language}</span>
                      </div>
                      <div className="pt-2 border-t border-[#E4EAE4] flex flex-wrap gap-1.5">
                        {farm.crops.length > 0 ? (
                          farm.crops.map((crop) => (
                            <span
                              key={crop}
                              className="px-2.5 py-1 rounded-full bg-white border border-[#E4EAE4] text-[11px] font-medium text-[#174B38]"
                            >
                              {crop}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#66756B]">Add crops in My Farm</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#174B38]">Recommended reading</h3>
                    <div className="space-y-2.5">
                      {organicPractices.slice(0, 2).map((guide) => (
                        <button
                          key={guide.id}
                          type="button"
                          onClick={() => {
                            setSelectedOrganic(guide);
                            setActiveView('organic');
                          }}
                          className="w-full text-left flex items-center gap-3 p-2 rounded-xl hover:bg-[#F7F7F0] transition cursor-pointer"
                        >
                          <SafeImage
                            src={guide.imageUrl}
                            alt={guide.title}
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#174B38] line-clamp-1">
                              {guide.title}
                            </p>
                            <p className="text-[11px] text-[#66756B] mt-0.5">
                              {guide.category} · {guide.readTime}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* CREATE ADVISORY */}
          {activeView === 'advisory-new' && (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                  New Pest &amp; Crop Advisory
                </h1>
                <p className="text-sm text-[#66756B]">
                  Describe what you observe in the field to get structured, organic-first guidance and label-first safety reminders.
                </p>
              </div>

              <div className="rounded-2xl bg-[#B7791F]/10 border border-[#B7791F]/25 px-4 py-3 flex items-start gap-3 text-xs text-[#1D2B24]">
                <ShieldAlert className="w-4 h-4 text-[#B7791F] mt-0.5 shrink-0" />
                <span>
                  Advisory results support awareness and do not replace printed product labels or qualified local extension advice.
                </span>
              </div>

              <form
                onSubmit={handleCreateAdvisory}
                className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-8 shadow-sm space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="adv-crop" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
                      Crop
                    </label>
                    <input
                      id="adv-crop"
                      type="text"
                      value={advCrop}
                      onChange={(e) => setAdvCrop(e.target.value)}
                      placeholder="e.g., Tomatoes"
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                    />
                  </div>
                  <div>
                    <label htmlFor="adv-stage" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
                      Growth stage
                    </label>
                    <select
                      id="adv-stage"
                      value={advStage}
                      onChange={(e) => setAdvStage(e.target.value)}
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                    >
                      {CROP_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="adv-region" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
                    Region / Growing zone (optional)
                  </label>
                  <input
                    id="adv-region"
                    type="text"
                    value={advRegion}
                    onChange={(e) => setAdvRegion(e.target.value)}
                    placeholder="e.g., Central Punjab / Zone II"
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>

                <div>
                  <label htmlFor="adv-symptoms" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
                    Observed symptoms
                  </label>
                  <textarea
                    id="adv-symptoms"
                    rows={4}
                    maxLength={1500}
                    value={advSymptoms}
                    onChange={(e) => setAdvSymptoms(e.target.value)}
                    placeholder="Describe leaf color changes, spots, insects visible, curling, or wilting..."
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>

                <div>
                  <label htmlFor="adv-notes" className="block text-sm font-medium text-[#1D2B24] mb-1.5">
                    Recent weather or watering notes (optional)
                  </label>
                  <textarea
                    id="adv-notes"
                    rows={2}
                    maxLength={1000}
                    value={advNotes}
                    onChange={(e) => setAdvNotes(e.target.value)}
                    placeholder="e.g., Heavy morning dew all week, drip irrigation twice daily..."
                    className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>

                {advError && (
                  <p role="alert" className="text-sm font-medium text-[#B94343]">
                    {advError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(session ? 'dashboard' : 'landing')}
                    className="px-4 py-2.5 rounded-xl border border-[#E4EAE4] text-sm font-medium text-[#66756B] hover:text-[#1D2B24] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={advSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {advSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating advisory...</span>
                      </>
                    ) : (
                      <>
                        <Sprout className="w-4 h-4" />
                        <span>Generate advisory</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ADVISORY DETAIL */}
          {activeView === 'advisory-detail' && selectedAdvisory && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigate('history')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to history</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleBookmark(
                        'advisory',
                        selectedAdvisory.id,
                        `${selectedAdvisory.crop} Advisory`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4EAE4] bg-white text-xs font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                  >
                    {isSaved('advisory', selectedAdvisory.id) ? (
                      <BookmarkCheck className="w-4 h-4 text-[#2F7D50]" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                    <span>{isSaved('advisory', selectedAdvisory.id) ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openFeedback(
                        'advisory',
                        selectedAdvisory.id,
                        `${selectedAdvisory.crop} Advisory`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4EAE4] bg-white text-xs font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#2F7D50]" />
                    <span>Report / Feedback</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4EAE4] pb-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                        {selectedAdvisory.crop} Advisory
                      </h1>
                      {renderStatusBadge(selectedAdvisory.status)}
                    </div>
                    <p className="text-xs text-[#66756B]">
                      {selectedAdvisory.stage ? `${selectedAdvisory.stage} · ` : ''}
                      {selectedAdvisory.region ? `${selectedAdvisory.region} · ` : ''}
                      {new Date(selectedAdvisory.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {selectedAdvisory.status !== 'archived' && (
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedAdvisory.status === 'open' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateAdvisoryStatus(selectedAdvisory.id, 'reviewed')
                          }
                          className="px-3.5 py-2 rounded-xl bg-[#2F7D50] text-white text-xs font-semibold hover:bg-[#174B38] cursor-pointer"
                        >
                          Mark Reviewed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateAdvisoryStatus(selectedAdvisory.id, 'archived')
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4EAE4] text-xs font-semibold text-[#66756B] hover:text-[#1D2B24] cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Archive</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-[#F7F7F0] p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#174B38]">Reported observation</p>
                  <p className="text-sm text-[#1D2B24]">{selectedAdvisory.symptoms}</p>
                  {selectedAdvisory.notes && (
                    <p className="text-xs text-[#66756B] pt-1">Notes: {selectedAdvisory.notes}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-[#174B38]">Assessment summary</h2>
                  <p className="text-sm text-[#1D2B24] leading-relaxed">
                    {selectedAdvisory.analysis.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-2xl border border-[#E4EAE4] p-5 space-y-3">
                    <h3 className="text-sm font-bold text-[#174B38]">Possible causes</h3>
                    <ul className="space-y-2 text-sm text-[#66756B] list-disc pl-5">
                      {selectedAdvisory.analysis.possibleCauses.map((cause, idx) => (
                        <li key={idx}>{cause}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#A7D7A8]/15 border border-[#2F7D50]/20 p-5 space-y-3">
                    <h3 className="text-sm font-bold text-[#174B38] flex items-center gap-2">
                      <Leaf className="w-4 h-4 text-[#2F7D50]" />
                      <span>Non-chemical steps first</span>
                    </h3>
                    <ul className="space-y-2 text-sm text-[#1D2B24] list-disc pl-5">
                      {selectedAdvisory.analysis.nonChemicalSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {selectedAdvisory.analysis.pesticideRecommendations.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#174B38] flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-[#B7791F]" />
                      <span>Label-first input references</span>
                    </h3>
                    <div className="grid gap-3">
                      {selectedAdvisory.analysis.pesticideRecommendations.map((rec, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-[#E4EAE4] p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#1D2B24]">{rec.name}</span>
                            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#B7791F]/12 text-[#B7791F]">
                              {rec.type}
                            </span>
                          </div>
                          <p className="text-xs text-[#66756B]">{rec.labelStatus}</p>
                          <div className="flex flex-wrap gap-4 text-xs font-medium text-[#174B38]">
                            <span>PHI: {rec.phiDays} day(s)</span>
                            <span>REI: {rec.reEntryHours} hours</span>
                            <span>PPE: {rec.ppe.join(', ')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-[#B7791F]/10 border border-[#B7791F]/25 p-4 flex items-start gap-3 text-xs text-[#1D2B24]">
                  <ShieldAlert className="w-5 h-5 text-[#B7791F] shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold">Safety reminder</p>
                    <p>{selectedAdvisory.analysis.safetyReminder}</p>
                    <p className="text-[#66756B]">{selectedAdvisory.analysis.sourceMetadata}</p>
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-[#E4EAE4]">
                  {confirmDeleteId === selectedAdvisory.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#B94343] font-medium">
                        Delete this advisory permanently?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAdvisory(selectedAdvisory.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#B94343] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 rounded-lg border border-[#E4EAE4] text-xs font-medium text-[#66756B] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedAdvisory.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#B94343] hover:bg-[#B94343]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete advisory</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PESTICIDE GUIDE */}
          {activeView === 'pesticide-guide' && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                  Pesticide Safety Guide
                </h1>
                <p className="text-sm text-[#66756B]">
                  Review active ingredients, PPE checklists, Pre-Harvest Intervals (PHI), Re-Entry Intervals (REI), and verified label references.
                </p>
              </div>

              <div className="rounded-2xl bg-[#B7791F]/10 border border-[#B7791F]/25 px-4 py-3 flex items-start gap-3 text-xs text-[#1D2B24]">
                <ShieldAlert className="w-4 h-4 text-[#B7791F] mt-0.5 shrink-0" />
                <span>
                  Always follow the printed manufacturer label registered for your region. Green indicators do not alone imply universal safety or approval.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-[#E4EAE4]">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#66756B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search pesticide guide"
                    value={pesticideSearch}
                    onChange={(e) => setPesticideSearch(e.target.value)}
                    placeholder="Search ingredient, pest, or crop..."
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                  />
                </div>
                <select
                  aria-label="Filter by category"
                  value={pesticideCategory}
                  onChange={(e) => setPesticideCategory(e.target.value)}
                  className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                >
                  {pesticideCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All categories' : cat}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by crop"
                  value={pesticideCrop}
                  onChange={(e) => setPesticideCrop(e.target.value)}
                  className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                >
                  {pesticideCrops.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop === 'All' ? 'All crops' : crop}
                    </option>
                  ))}
                </select>
              </div>

              {filteredPesticides.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E4EAE4] p-10 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#174B38]">No matching entries found</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPesticideSearch('');
                      setPesticideCategory('All');
                      setPesticideCrop('All');
                    }}
                    className="text-xs font-semibold text-[#2F7D50] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPesticides.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-3xl border border-[#E4EAE4] overflow-hidden shadow-sm card-3d flex flex-col justify-between"
                    >
                      <div>
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-44 object-cover"
                        />
                        <div className="p-5 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#3975A8]/12 text-[#3975A8]">
                              {item.category}
                            </span>
                            <button
                              type="button"
                              aria-label={
                                isSaved('pesticide', item.id)
                                  ? `Remove ${item.name} bookmark`
                                  : `Bookmark ${item.name}`
                              }
                              onClick={() =>
                                handleToggleBookmark('pesticide', item.id, item.name)
                              }
                              className="p-1.5 rounded-lg text-[#66756B] hover:text-[#2F7D50] hover:bg-[#F7F7F0] cursor-pointer"
                            >
                              {isSaved('pesticide', item.id) ? (
                                <BookmarkCheck className="w-4 h-4 text-[#2F7D50]" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </button>
                          </div>

                          <div>
                            <h2 className="text-base font-bold text-[#174B38]">{item.name}</h2>
                            <p className="text-xs text-[#66756B] mt-0.5">
                              Active: {item.activeIngredient} · Reg: {item.registrationNumber}
                            </p>
                          </div>

                          <p className="text-xs text-[#1D2B24] leading-relaxed">
                            {item.safetySummary}
                          </p>

                          <div className="grid grid-cols-2 gap-2 text-xs bg-[#F7F7F0] rounded-xl p-3">
                            <div>
                              <span className="text-[#66756B] block">PHI</span>
                              <span className="font-bold text-[#174B38] tabular-nums">
                                {item.phiDays} day(s)
                              </span>
                            </div>
                            <div>
                              <span className="text-[#66756B] block">Re-Entry (REI)</span>
                              <span className="font-bold text-[#174B38] tabular-nums">
                                {item.reEntryHours} hours
                              </span>
                            </div>
                          </div>

                          <div className="text-[11px] text-[#66756B]">
                            <span className="font-semibold text-[#1D2B24]">PPE:</span>{' '}
                            {item.ppe.join(', ')}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-[#E4EAE4] bg-[#F7F7F0]/50 flex items-center justify-between gap-2 text-xs">
                        <a
                          href={item.labelSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#2F7D50] hover:text-[#174B38]"
                        >
                          <span>Official label info</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openFeedback('pesticide', item.id, item.name)}
                          className="font-medium text-[#66756B] hover:text-[#174B38] cursor-pointer"
                        >
                          Report issue
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ORGANIC FARMING HUB */}
          {activeView === 'organic' && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              {selectedOrganic ? (
                <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#E4EAE4] overflow-hidden shadow-sm">
                  <SafeImage
                    src={selectedOrganic.imageUrl}
                    alt={selectedOrganic.title}
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-6 sm:p-8 space-y-5">
                    <button
                      type="button"
                      onClick={() => setSelectedOrganic(null)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>All organic guides</span>
                    </button>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#A7D7A8]/30 text-[#174B38] font-semibold">
                          {selectedOrganic.category}
                        </span>
                        <span className="text-[#66756B]">{selectedOrganic.level}</span>
                        <span className="text-[#66756B] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {selectedOrganic.readTime}
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                        {selectedOrganic.title}
                      </h1>
                    </div>

                    <div className="text-sm text-[#1D2B24] leading-relaxed whitespace-pre-line">
                      {selectedOrganic.content}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4EAE4]">
                      <button
                        type="button"
                        onClick={() => handleMarkComplete('organic', selectedOrganic.id)}
                        disabled={completedIds.includes(selectedOrganic.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold transition cursor-pointer disabled:bg-[#A7D7A8] disabled:text-[#174B38]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {completedIds.includes(selectedOrganic.id)
                            ? 'Completed'
                            : 'Mark Complete'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleBookmark(
                            'organic',
                            selectedOrganic.id,
                            selectedOrganic.title
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4EAE4] text-sm font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                      >
                        {isSaved('organic', selectedOrganic.id) ? (
                          <BookmarkCheck className="w-4 h-4 text-[#2F7D50]" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                        <span>
                          {isSaved('organic', selectedOrganic.id) ? 'Saved' : 'Save Guide'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1.5">
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                        Organic Farming Hub
                      </h1>
                      <p className="text-sm text-[#66756B]">
                        Practical natural methods for composting, crop rotation, biological control, and water conservation.
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#174B38] bg-white border border-[#E4EAE4] px-3.5 py-2 rounded-xl">
                      Progress: {learningPercent}% complete
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-[#E4EAE4]">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#66756B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        aria-label="Search organic practices"
                        value={organicSearch}
                        onChange={(e) => setOrganicSearch(e.target.value)}
                        placeholder="Search organic practices..."
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                      />
                    </div>
                    <select
                      aria-label="Filter organic category"
                      value={organicCategory}
                      onChange={(e) => setOrganicCategory(e.target.value)}
                      className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                    >
                      {organicCategories.map((c) => (
                        <option key={c} value={c}>
                          {c === 'All' ? 'All topics' : c}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Filter experience level"
                      value={organicLevel}
                      onChange={(e) => setOrganicLevel(e.target.value)}
                      className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                    >
                      <option value="All">All levels</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredOrganic.map((guide) => {
                      const done = completedIds.includes(guide.id);
                      return (
                        <article
                          key={guide.id}
                          className="bg-white rounded-3xl border border-[#E4EAE4] overflow-hidden shadow-sm card-3d flex flex-col justify-between"
                        >
                          <div>
                            <SafeImage
                              src={guide.imageUrl}
                              alt={guide.title}
                              className="w-full h-44 object-cover"
                            />
                            <div className="p-5 space-y-2.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#A7D7A8]/30 text-[#174B38] font-semibold">
                                  {guide.category}
                                </span>
                                {done && (
                                  <span className="inline-flex items-center gap-1 text-[#2F7D50] font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Done
                                  </span>
                                )}
                              </div>
                              <h2 className="text-base font-bold text-[#174B38]">{guide.title}</h2>
                              <p className="text-xs text-[#66756B] leading-relaxed">
                                {guide.summary}
                              </p>
                            </div>
                          </div>
                          <div className="px-5 py-3.5 border-t border-[#E4EAE4] flex items-center justify-between text-xs">
                            <span className="text-[#66756B]">
                              {guide.level} · {guide.readTime}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedOrganic(guide)}
                              className="font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                            >
                              Read guide &rarr;
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* KNOWLEDGE HUB */}
          {activeView === 'knowledge' && (
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              {selectedArticle ? (
                <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#E4EAE4] overflow-hidden shadow-sm">
                  <SafeImage
                    src={selectedArticle.imageUrl}
                    alt={selectedArticle.title}
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-6 sm:p-8 space-y-5">
                    <button
                      type="button"
                      onClick={() => setSelectedArticle(null)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>All articles</span>
                    </button>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#3975A8]/12 text-[#3975A8]">
                        {selectedArticle.category}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                        {selectedArticle.title}
                      </h1>
                      <p className="text-xs text-[#66756B]">
                        {selectedArticle.author} · {selectedArticle.date} ·{' '}
                        {selectedArticle.readTime}
                      </p>
                    </div>

                    <div className="text-sm text-[#1D2B24] leading-relaxed whitespace-pre-line">
                      {selectedArticle.content}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4EAE4]">
                      <button
                        type="button"
                        onClick={() => handleMarkComplete('article', selectedArticle.id)}
                        disabled={completedIds.includes(selectedArticle.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold cursor-pointer disabled:bg-[#A7D7A8] disabled:text-[#174B38]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {completedIds.includes(selectedArticle.id)
                            ? 'Completed'
                            : 'Mark Complete'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleBookmark(
                            'article',
                            selectedArticle.id,
                            selectedArticle.title
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4EAE4] text-sm font-semibold text-[#174B38] cursor-pointer"
                      >
                        {isSaved('article', selectedArticle.id) ? (
                          <BookmarkCheck className="w-4 h-4 text-[#2F7D50]" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                        <span>
                          {isSaved('article', selectedArticle.id) ? 'Saved' : 'Save Article'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                      Knowledge Hub
                    </h1>
                    <p className="text-sm text-[#66756B]">
                      Articles on label reading, plant pathology, soil biology, and safe farm handling.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-4 rounded-2xl border border-[#E4EAE4]">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#66756B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        aria-label="Search articles"
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        placeholder="Search articles or authors..."
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                      />
                    </div>
                    <select
                      aria-label="Filter article category"
                      value={articleCategory}
                      onChange={(e) => setArticleCategory(e.target.value)}
                      className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                    >
                      {articleCategories.map((c) => (
                        <option key={c} value={c}>
                          {c === 'All' ? 'All categories' : c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredArticles.map((article) => {
                      const done = completedIds.includes(article.id);
                      return (
                        <article
                          key={article.id}
                          className="bg-white rounded-3xl border border-[#E4EAE4] overflow-hidden shadow-sm card-3d flex flex-col justify-between"
                        >
                          <div>
                            <SafeImage
                              src={article.imageUrl}
                              alt={article.title}
                              className="w-full h-44 object-cover"
                            />
                            <div className="p-5 space-y-2.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#3975A8]/12 text-[#3975A8] font-semibold">
                                  {article.category}
                                </span>
                                {done && (
                                  <span className="inline-flex items-center gap-1 text-[#2F7D50] font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Done
                                  </span>
                                )}
                              </div>
                              <h2 className="text-base font-bold text-[#174B38] leading-snug">
                                {article.title}
                              </h2>
                              <p className="text-xs text-[#66756B] leading-relaxed">
                                {article.summary}
                              </p>
                            </div>
                          </div>
                          <div className="px-5 py-3.5 border-t border-[#E4EAE4] flex items-center justify-between text-xs">
                            <span className="text-[#66756B]">{article.readTime}</span>
                            <button
                              type="button"
                              onClick={() => setSelectedArticle(article)}
                              className="font-semibold text-[#2F7D50] hover:text-[#174B38] cursor-pointer"
                            >
                              Read article &rarr;
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* MY FARM PROFILE */}
          {activeView === 'farm' && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">My Farm Profile</h1>
                <p className="text-sm text-[#66756B]">
                  Maintain farm details, soil characteristics, and active crops for more relevant advisories.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-8 shadow-sm space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="farm-name" className="block text-sm font-medium mb-1.5">
                      Farm name
                    </label>
                    <input
                      id="farm-name"
                      type="text"
                      value={farm.name}
                      onChange={(e) => setFarm({ ...farm, name: e.target.value })}
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                    />
                  </div>
                  <div>
                    <label htmlFor="farm-region" className="block text-sm font-medium mb-1.5">
                      Region / Zone
                    </label>
                    <input
                      id="farm-region"
                      type="text"
                      value={farm.region}
                      onChange={(e) => setFarm({ ...farm, region: e.target.value })}
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F7D50]"
                    />
                  </div>
                  <div>
                    <label htmlFor="farm-size" className="block text-sm font-medium mb-1.5">
                      Farm size
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="farm-size"
                        type="text"
                        value={farm.size}
                        onChange={(e) => setFarm({ ...farm, size: e.target.value })}
                        className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                      />
                      <select
                        aria-label="Size unit"
                        value={farm.sizeUnit}
                        onChange={(e) =>
                          setFarm({
                            ...farm,
                            sizeUnit: e.target.value === 'hectares' ? 'hectares' : 'acres',
                          })
                        }
                        className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3 py-2.5 text-sm"
                      >
                        <option value="acres">acres</option>
                        <option value="hectares">hectares</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="farm-soil" className="block text-sm font-medium mb-1.5">
                      Soil type
                    </label>
                    <select
                      id="farm-soil"
                      value={farm.soilType}
                      onChange={(e) => setFarm({ ...farm, soilType: e.target.value })}
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                    >
                      {SOIL_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={farmSaving}
                    onClick={() => handleSaveFarm(farm)}
                    className="px-5 py-2.5 rounded-xl bg-[#2F7D50] hover:bg-[#174B38] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                  >
                    {farmSaving ? 'Saving...' : 'Save Farm Details'}
                  </button>
                </div>
              </div>

              {/* Tracked Crops CRUD */}
              <div className="bg-white rounded-3xl border border-[#E4EAE4] p-6 sm:p-8 shadow-sm space-y-5">
                <h2 className="text-lg font-bold text-[#174B38]">Tracked crops</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {farm.cropEntries.map((crop) => (
                    <div
                      key={crop.name}
                      className="rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0]/60 p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#174B38]">{crop.name}</p>
                        <p className="text-xs text-[#66756B]">
                          {crop.stage}
                          {crop.area ? ` · ${crop.area}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${crop.name}`}
                        onClick={() => handleRemoveCrop(crop.name)}
                        className="p-2 rounded-lg text-[#B94343] hover:bg-[#B94343]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {farm.cropEntries.length === 0 && (
                    <p className="text-sm text-[#66756B] sm:col-span-2">
                      No crops added yet. Add your first crop below.
                    </p>
                  )}
                </div>

                <form
                  onSubmit={handleAddCrop}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E4EAE4]"
                >
                  <input
                    type="text"
                    aria-label="New crop name"
                    value={newCropName}
                    onChange={(e) => setNewCropName(e.target.value)}
                    placeholder="Crop name"
                    className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3 py-2 text-sm"
                  />
                  <select
                    aria-label="New crop stage"
                    value={newCropStage}
                    onChange={(e) => setNewCropStage(e.target.value)}
                    className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3 py-2 text-sm"
                  >
                    {CROP_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label="Area allocated"
                    value={newCropArea}
                    onChange={(e) => setNewCropArea(e.target.value)}
                    placeholder="Area (e.g., 3 acres)"
                    className="rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#174B38] hover:bg-[#2F7D50] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add crop</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ADVISORY HISTORY */}
          {activeView === 'history' && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                    Advisory History
                  </h1>
                  <p className="text-sm text-[#66756B]">
                    Review, update status, or archive past crop advisories.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'open', 'reviewed', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setHistoryFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border transition cursor-pointer ${
                        historyFilter === st
                          ? 'bg-[#174B38] text-white border-[#174B38]'
                          : 'bg-white text-[#66756B] border-[#E4EAE4] hover:border-[#2F7D50]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E4EAE4] p-10 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#174B38]">No advisories match this filter</p>
                  <button
                    type="button"
                    onClick={() => navigate('advisory-new')}
                    className="px-4 py-2 rounded-xl bg-[#2F7D50] text-white text-xs font-semibold cursor-pointer"
                  >
                    Create new advisory
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHistory.map((adv) => (
                    <div
                      key={adv.id}
                      className="bg-white rounded-2xl border border-[#E4EAE4] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAdvisoryId(adv.id);
                          setActiveView('advisory-detail');
                        }}
                        className="text-left space-y-1 min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-base font-bold text-[#174B38]">{adv.crop}</span>
                          {renderStatusBadge(adv.status)}
                          <span className="text-xs text-[#66756B]">
                            {new Date(adv.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-[#1D2B24] line-clamp-1">{adv.symptoms}</p>
                        <p className="text-xs text-[#66756B] line-clamp-1">
                          {adv.analysis.summary}
                        </p>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAdvisoryId(adv.id);
                            setActiveView('advisory-detail');
                          }}
                          className="px-3.5 py-2 rounded-xl border border-[#E4EAE4] text-xs font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                        >
                          Open
                        </button>
                        {adv.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateAdvisoryStatus(adv.id, 'archived')}
                            aria-label={`Archive ${adv.crop} advisory`}
                            className="p-2 rounded-xl border border-[#E4EAE4] text-[#66756B] hover:text-[#1D2B24] cursor-pointer"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED LIBRARY */}
          {activeView === 'saved' && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">Saved Library</h1>
                <p className="text-sm text-[#66756B]">
                  Quick access to your bookmarked organic guides, articles, pesticide labels, and advisories.
                </p>
              </div>

              {savedItems.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E4EAE4] p-10 text-center space-y-2">
                  <Bookmark className="w-8 h-8 text-[#66756B] mx-auto" />
                  <p className="text-sm font-semibold text-[#174B38]">Your library is empty</p>
                  <p className="text-xs text-[#66756B]">
                    Bookmark guides, pesticide references, or advisories to keep them here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-[#E4EAE4] p-5 shadow-sm flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (item.itemType === 'organic') {
                            const found = organicPractices.find((o) => o.id === item.itemId);
                            if (found) {
                              setSelectedOrganic(found);
                              setActiveView('organic');
                            }
                          } else if (item.itemType === 'article') {
                            const found = articles.find((a) => a.id === item.itemId);
                            if (found) {
                              setSelectedArticle(found);
                              setActiveView('knowledge');
                            }
                          } else if (item.itemType === 'pesticide') {
                            setPesticideSearch(item.title.split(' ')[0] || '');
                            setActiveView('pesticide-guide');
                          } else {
                            setSelectedAdvisoryId(item.itemId);
                            setActiveView('advisory-detail');
                          }
                        }}
                        className="text-left space-y-1.5 min-w-0 flex-1 cursor-pointer"
                      >
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#2F7D50]">
                          {item.itemType}
                        </span>
                        <p className="text-sm font-bold text-[#174B38]">{item.title}</p>
                        <p className="text-[11px] text-[#66756B]">
                          Saved {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() =>
                          handleToggleBookmark(item.itemType, item.itemId, item.title)
                        }
                        className="p-2 rounded-lg text-[#66756B] hover:text-[#B94343] hover:bg-[#B94343]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS & FEEDBACK */}
          {activeView === 'settings' && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
                  Settings &amp; Feedback
                </h1>
                <p className="text-sm text-[#66756B]">
                  Manage language, notification preferences, sample workspace data, and submitted reports.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-[#E4EAE4] p-6 shadow-sm space-y-5">
                <h2 className="text-lg font-bold text-[#174B38]">Preferences</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pref-lang" className="block text-sm font-medium mb-1.5">
                      Display language
                    </label>
                    <select
                      id="pref-lang"
                      value={farm.language}
                      onChange={(e) => handleSaveFarm({ ...farm, language: e.target.value })}
                      className="w-full rounded-xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-3.5 py-2.5 text-sm"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0]/60 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-[#1D2B24]">Safety reminders</p>
                      <p className="text-xs text-[#66756B]">Show label-first alerts on advisories</p>
                    </div>
                    <input
                      type="checkbox"
                      aria-label="Enable safety reminders"
                      checked={farm.notificationsEnabled}
                      onChange={(e) =>
                        handleSaveFarm({ ...farm, notificationsEnabled: e.target.checked })
                      }
                      className="w-5 h-5 accent-[#2F7D50] cursor-pointer"
                    />
                  </div>
                </div>

                {session?.mode === 'demo' && session.demoAccountId && (
                  <div className="pt-4 border-t border-[#E4EAE4] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#174B38]">Reset demo workspace</p>
                      <p className="text-xs text-[#66756B]">
                        Restore original seeded crops, advisories, and bookmarks for {session.displayName}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const acct = DEMO_ACCOUNTS.find((a) => a.id === session.demoAccountId);
                        if (acct) activateDemoAccount(acct);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E4EAE4] text-xs font-semibold text-[#174B38] hover:border-[#2F7D50] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Data</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-3xl border border-[#E4EAE4] p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#174B38]">Submitted feedback reports</h2>
                  <button
                    type="button"
                    onClick={() => openFeedback('general', 'app-settings', 'AgriSage Platform')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2F7D50] text-white text-xs font-semibold hover:bg-[#174B38] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>New report</span>
                  </button>
                </div>

                {feedbackReports.length === 0 ? (
                  <p className="text-sm text-[#66756B]">No feedback reports submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#E4EAE4]">
                    {feedbackReports.map((fb) => (
                      <div key={fb.id} className="py-3 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#174B38] capitalize">
                            {fb.targetType} · {fb.targetId}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#A7D7A8]/30 text-[#174B38] font-medium capitalize">
                            {fb.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#1D2B24]">{fb.message}</p>
                        <p className="text-[11px] text-[#66756B]">
                          {new Date(fb.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer onNavigate={navigate} />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSelectDemo={(acct) => activateDemoAccount(acct)}
        onGoogleSignIn={handleGoogleSignIn}
        googleLoading={googleLoading}
        authError={authError}
        activeDemoId={session?.demoAccountId}
      />

      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        targetType={feedbackModal.targetType}
        targetId={feedbackModal.targetId}
        targetLabel={feedbackModal.targetLabel}
        onClose={() => setFeedbackModal((prev) => ({ ...prev, isOpen: false }))}
        onSubmit={handleSubmitFeedback}
      />
    </div>
  );
}
