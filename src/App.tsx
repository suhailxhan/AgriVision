/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sprout,
  Leaf,
  Wheat,
  ShieldCheck,
  Bug,
  Droplets,
  FlaskConical,
  BookOpen,
  LayoutDashboard,
  ClipboardList,
  History,
  MapPin,
  Bell,
  Search,
  Settings,
  CircleHelp,
  ChevronRight,
  ArrowUpRight,
  Menu,
  X,
  User,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Info,
  Calendar,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Bookmark,
  Share2,
  BookMarked
} from 'lucide-react';

// Types
interface FarmProfile {
  name: string;
  region: string;
  size: string;
  sizeUnit: 'acres' | 'hectares';
  crops: string[];
  soilType: string;
  language: string;
}

interface AdvisoryRecord {
  id: string;
  createdAt: string;
  crop: string;
  stage?: string;
  symptoms: string;
  region?: string;
  analysis: {
    summary: string;
    possibleCauses: string[];
    nonChemicalSteps: string[];
    pesticideRecommendations?: Array<{
      name: string;
      type: string;
      labelStatus: string;
      ppe: string[];
      phiDays: number | string;
      reEntryHours: number;
    }>;
    safetyReminder: string;
    sourceMetadata: string;
  };
}

interface PesticideItem {
  id: string;
  name: string;
  category: string;
  verifiedStatus: string;
  activeIngredient: string;
  approvedCrops: string[];
  targetPests: string[];
  registrationNumber: string;
  source: string;
  verificationDate: string;
  safetySummary: string;
  ppe: string[];
  phiDays: number;
  reEntryHours: number;
  labelSourceUrl: string;
}

interface OrganicPractice {
  id: string;
  title: string;
  category: string;
  readTime: string;
  level: string;
  summary: string;
  content: string;
}

interface ArticleItem {
  id: string;
  title: string;
  category: string;
  readTime: string;
  author: string;
  date: string;
  summary: string;
  content: string;
}

export default function App() {
  // Navigation & Auth state
  const [currentView, setCurrentView] = useState<
    'landing' | 'dashboard' | 'advisory-new' | 'advisory-detail' | 'pesticide-guide' | 'organic' | 'knowledge' | 'farm' | 'history' | 'saved' | 'settings'
  >('landing');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // User & Farm Profile State
  const [farmProfile, setFarmProfile] = useState<FarmProfile>({
    name: 'Green Valley Family Farm',
    region: 'Central Punjab / Zone II',
    size: '15',
    sizeUnit: 'acres',
    crops: ['Tomatoes', 'Wheat', 'Potatoes', 'Cabbage'],
    soilType: 'Loamy Silt',
    language: 'English'
  });

  // Data states
  const [advisories, setAdvisories] = useState<AdvisoryRecord[]>([]);
  const [activeAdvisory, setActiveAdvisory] = useState<AdvisoryRecord | null>(null);
  
  // Pesticides state
  const [pesticides, setPesticides] = useState<PesticideItem[]>([]);
  const [pestSearch, setPestSearch] = useState<string>('');
  const [selectedPesticide, setSelectedPesticide] = useState<PesticideItem | null>(null);

  // Organic practices state
  const [organicPractices, setOrganicPractices] = useState<OrganicPractice[]>([]);
  const [selectedOrganic, setSelectedOrganic] = useState<OrganicPractice | null>(null);

  // Knowledge articles state
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);

  // Saved items & history
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Advisory form state
  const [formCrop, setFormCrop] = useState<string>('Tomatoes');
  const [formStage, setFormStage] = useState<string>('Vegetative Growth');
  const [formSymptoms, setFormSymptoms] = useState<string>('');
  const [formRegion, setFormRegion] = useState<string>(farmProfile.region);
  const [formNotes, setFormNotes] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Load initial data from server / localStorage
  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedAuth = localStorage.getItem('agrisage_logged_in');
    if (storedAuth === 'true') {
      setIsLoggedIn(true);
      setCurrentView('dashboard');
    }

    const storedFarm = localStorage.getItem('agrisage_farm');
    if (storedFarm) {
      try { setFarmProfile(JSON.parse(storedFarm)); } catch (e) { /* ignore */ }
    }

    const storedAdvisories = localStorage.getItem('agrisage_advisories');
    if (storedAdvisories) {
      try { setAdvisories(JSON.parse(storedAdvisories)); } catch (e) { /* ignore */ }
    } else {
      // Default sample advisory for demo
      const sampleAdv: AdvisoryRecord = {
        id: 'adv-sample-1',
        createdAt: new Date().toISOString(),
        crop: 'Tomatoes',
        stage: 'Fruiting',
        symptoms: 'Dark brown sunken spots on bottom of fruit and concentric rings on lower leaves with yellow halos.',
        region: 'Central Punjab',
        analysis: {
          summary: 'Symptoms strongly suggest Early Blight (Alternaria solani) and potential Blossom End Rot due to moisture fluctuations.',
          possibleCauses: [
            'Fungal spore germination favored by high humidity and leaf wetness exceeding 10 hours.',
            'Calcium deficiency in developing fruit tissue caused by irregular watering intervals.'
          ],
          nonChemicalSteps: [
            'Prune lower infected leaves up to 45cm from ground to prevent soil splash transmission.',
            'Apply straw or organic mulch around base to conserve soil moisture and prevent fungal spore splashing.',
            'Switch to consistent drip irrigation rather than overhead sprinkling.'
          ],
          pesticideRecommendations: [
            {
              name: 'Neem Oil Extract (Azadirachtin 0.15%)',
              type: 'Botanical / Organic Approved',
              labelStatus: 'Approved preventive bio-fungicide & insect deterrent.',
              ppe: ['Gloves', 'Long-sleeved shirt', 'Eye protection'],
              phiDays: 0,
              reEntryHours: 4
            },
            {
              name: 'Copper Hydroxide 54% DF',
              type: 'Fungicide (Restricted Organic)',
              labelStatus: 'Verified contact fungicide for blight management.',
              ppe: ['Chemical gloves', 'Respirator mask', 'Eye protection'],
              phiDays: 1,
              reEntryHours: 24
            }
          ],
          safetyReminder: 'Always read and follow the product label, verify local registration status, and consult your qualified local agricultural extension officer before application.',
          sourceMetadata: 'AgriSage Verified Agricultural Knowledge Base (Verified Feb 2026)'
        }
      };
      setAdvisories([sampleAdv]);
    }

    // Fetch API data
    fetch('/api/pesticides')
      .then(res => res.json())
      .then(data => setPesticides(data))
      .catch(() => {});

    fetch('/api/organic-practices')
      .then(res => res.json())
      .then(data => setOrganicPractices(data))
      .catch(() => {});

    fetch('/api/articles')
      .then(res => res.json())
      .then(data => setArticles(data))
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    localStorage.setItem('agrisage_logged_in', 'true');
    setCurrentView('dashboard');
    showToast('Welcome back to AgriSage, Partner!');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('agrisage_logged_in');
    setCurrentView('landing');
    showToast('Signed out securely.');
  };

  const handleSaveFarm = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('agrisage_farm', JSON.stringify(farmProfile));
    showToast('Farm profile updated successfully.');
  };

  const handleRunAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSymptoms.trim()) {
      showToast('Please describe the observed crop symptoms.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/advisories/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: formCrop,
          stage: formStage,
          symptoms: formSymptoms,
          region: formRegion,
          notes: formNotes
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze');

      const newAdv: AdvisoryRecord = data;
      const updated = [newAdv, ...advisories];
      setAdvisories(updated);
      localStorage.setItem('agrisage_advisories', JSON.stringify(updated));
      setActiveAdvisory(newAdv);
      setCurrentView('advisory-detail');
      showToast('Advisory analysis generated successfully.');
    } catch (err: any) {
      showToast('Error analyzing issue: ' + (err.message || 'Unknown error'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleBookmark = (id: string) => {
    if (savedIds.includes(id)) {
      setSavedIds(savedIds.filter(i => i !== id));
      showToast('Removed from saved items');
    } else {
      setSavedIds([...savedIds, id]);
      showToast('Saved to your library');
    }
  };

  // Render header
  const renderHeader = () => (
    <header className="sticky top-0 z-40 bg-[#F7F7F0]/90 backdrop-blur-md border-b border-[#E4EAE4] px-4 lg:px-8 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {isLoggedIn && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-[#174B38] hover:bg-[#E4EAE4]/60 transition"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div 
          onClick={() => setCurrentView(isLoggedIn ? 'dashboard' : 'landing')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#174B38] flex items-center justify-center text-white shadow-sm shadow-[#174B38]/20">
            <Sprout className="w-6 h-6 text-[#A7D7A8]" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-[#174B38]">AgriSage</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-[#A7D7A8]/30 text-[#174B38] font-medium">
              Grow Smarter
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isLoggedIn ? (
          <>
            <button 
              onClick={() => setCurrentView('advisory-new')}
              className="hidden sm:flex items-center gap-2 bg-[#2F7D50] hover:bg-[#174B38] text-white px-4 py-2 rounded-xl font-medium text-sm transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#D7E8A2]" />
              <span>New Advisory</span>
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-[#E4EAE4]">
              <div className="w-9 h-9 rounded-full bg-[#2F7D50]/10 border border-[#2F7D50]/20 flex items-center justify-center text-[#174B38] font-semibold text-sm">
                {farmProfile.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-[#1D2B24] truncate max-w-[120px]">{farmProfile.name}</p>
                <p className="text-[11px] text-[#66756B]">{farmProfile.region}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('landing')}
              className="text-sm font-medium text-[#1D2B24] hover:text-[#2F7D50] px-3 py-2"
            >
              Explore
            </button>
            <button
              onClick={() => {
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('dashboard');
                showToast('Welcome to AgriSage Demo!');
              }}
              className="bg-[#2F7D50] hover:bg-[#174B38] text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm"
            >
              Sign In / Demo
            </button>
          </div>
        )}
      </div>
    </header>
  );

  // Render Sidebar
  const renderSidebar = () => {
    if (!isLoggedIn) return null;

    const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'advisory-new', label: 'Pest & Crop Advisory', icon: Bug },
      { id: 'pesticide-guide', label: 'Pesticide Guide', icon: ShieldCheck },
      { id: 'organic', label: 'Organic Farming', icon: Leaf },
      { id: 'knowledge', label: 'Knowledge Hub', icon: BookOpen },
      { id: 'farm', label: 'My Farm Profile', icon: Wheat },
      { id: 'history', label: 'Advisory History', icon: History },
      { id: 'saved', label: 'Saved Library', icon: Bookmark },
      { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
      <aside className={`fixed lg:sticky top-[65px] left-0 z-30 h-[calc(100vh-65px)] w-64 bg-white border-r border-[#E4EAE4] flex flex-col justify-between transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'}`}>
        <div className="p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id || (item.id === 'advisory-new' && currentView === 'advisory-detail');
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id as any);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition group ${
                  isActive 
                    ? 'bg-[#174B38] text-white shadow-sm' 
                    : 'text-[#1D2B24] hover:bg-[#F7F7F0] hover:text-[#2F7D50]'
                }`}
                title={item.label}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#D7E8A2]' : 'text-[#66756B] group-hover:text-[#2F7D50]'}`} />
                <span className={`truncate ${sidebarOpen ? 'block' : 'lg:hidden'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-[#E4EAE4] bg-[#F7F7F0]/40">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#B94343] hover:bg-[#B94343]/10 transition ${sidebarOpen ? '' : 'lg:justify-center'}`}
            title="Sign out"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={`${sidebarOpen ? 'block' : 'lg:hidden'}`}>Sign Out</span>
          </button>
        </div>
      </aside>
    );
  };

  // Toast Notification
  const renderToast = () => {
    if (!toastMessage) return null;
    return (
      <div className="fixed bottom-6 right-6 z-50 bg-[#174B38] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce">
        <CheckCircle2 className="w-5 h-5 text-[#A7D7A8] shrink-0" />
        <p className="text-sm font-medium">{toastMessage}</p>
      </div>
    );
  };

  // --- Landing View ---
  const renderLanding = () => (
    <div className="min-h-[calc(100vh-65px)] bg-[#F7F7F0] text-[#1D2B24]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pesticide Advisory & Organic Farming Assistant</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#174B38] leading-[1.15]">
            Make every growing decision a smarter one.
          </h1>
          <p className="text-lg text-[#66756B] leading-relaxed max-w-xl">
            AgriSage helps farmers and agronomists identify crop issues, make responsible pesticide decisions with strict safety guidance, and explore proven organic farming methods.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => {
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('dashboard');
              }}
              className="bg-[#2F7D50] hover:bg-[#174B38] text-white px-7 py-3.5 rounded-xl font-medium shadow-md transition flex items-center gap-2 text-base"
            >
              <span>Get Started</span>
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('organic')}
              className="bg-white hover:bg-[#E4EAE4]/60 text-[#174B38] border border-[#E4EAE4] px-6 py-3.5 rounded-xl font-medium transition flex items-center gap-2 text-base"
            >
              <Leaf className="w-5 h-5 text-[#2F7D50]" />
              <span>Explore Organic Practices</span>
            </button>
          </div>
          <div className="flex items-center gap-6 pt-4 text-xs text-[#66756B]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2F7D50]" />
              <span>Label-first safety guidance</span>
            </div>
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-[#2F7D50]" />
              <span>OMRI-aligned organic insights</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white p-6 lg:p-8 rounded-3xl border border-[#E4EAE4] shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#A7D7A8]/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <div className="flex items-center justify-between border-b border-[#E4EAE4] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#174B38] flex items-center justify-center text-[#A7D7A8]">
                  <Bug className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-[#174B38] text-base">Instant Crop Advisory</h3>
                  <p className="text-xs text-[#66756B]">AI-powered symptom diagnosis</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#D7E8A2]/50 text-[#174B38] text-xs font-semibold">Active</span>
            </div>
            
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#F7F7F0] border border-[#E4EAE4]">
                <p className="text-xs font-semibold text-[#66756B] uppercase tracking-wider">Sample Issue</p>
                <p className="text-sm font-medium text-[#1D2B24] mt-1">Tomato leaves showing concentric dark rings with yellow halos.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#2F7D50]/10 border border-[#2F7D50]/20 space-y-2">
                <div className="flex items-center gap-2 text-[#2F7D50] font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Recommended Action</span>
                </div>
                <p className="text-xs text-[#1D2B24] leading-relaxed">
                  Prune infected lower foliage, apply preventative copper-based bio-fungicide, and ensure drip irrigation at the base.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('advisory-new');
              }}
              className="w-full py-3 bg-[#174B38] hover:bg-[#2F7D50] text-white rounded-xl text-sm font-medium transition text-center shadow-sm"
            >
              Try Advisory Tool Now
            </button>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section className="bg-white py-20 border-t border-[#E4EAE4]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-[#174B38]">Built for Practical Farming</h2>
            <p className="text-base text-[#66756B]">Designed with safety, clarity, and agricultural accuracy at its core.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 hover:shadow-md transition">
              <div className="w-14 h-14 rounded-2xl bg-[#2F7D50] flex items-center justify-center text-white shadow-sm">
                <Bug className="w-7 h-7 text-[#D7E8A2]" />
              </div>
              <h3 className="text-xl font-bold text-[#174B38]">Crop & Pest Guidance</h3>
              <p className="text-sm text-[#66756B] leading-relaxed">
                Step-by-step issue reporting with non-chemical methods prioritized first. Clear identification of possible causes and organic alternatives.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 hover:shadow-md transition">
              <div className="w-14 h-14 rounded-2xl bg-[#174B38] flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-7 h-7 text-[#A7D7A8]" />
              </div>
              <h3 className="text-xl font-bold text-[#174B38]">Responsible Pesticide Safety</h3>
              <p className="text-sm text-[#66756B] leading-relaxed">
                Label-first information, PPE requirements, Pre-Harvest Intervals (PHI), and Re-Entry Intervals (REI) with verified authoritative sources.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 hover:shadow-md transition">
              <div className="w-14 h-14 rounded-2xl bg-[#2F7D50] flex items-center justify-center text-white shadow-sm">
                <Leaf className="w-7 h-7 text-[#D7E8A2]" />
              </div>
              <h3 className="text-xl font-bold text-[#174B38]">Organic Farming Hub</h3>
              <p className="text-sm text-[#66756B] leading-relaxed">
                Practical articles on composting, soil microbiome health, crop rotation families, companion planting, and biological pest control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Notice Footer banner */}
      <section className="bg-[#174B38] text-white py-12 px-4 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-white/10 mx-auto flex items-center justify-center text-[#A7D7A8]">
            <Info className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Trust & Safety Commitment</h3>
          <p className="text-sm text-[#A7D7A8] max-w-2xl mx-auto leading-relaxed">
            AgriSage supports agricultural decision-making and does not replace product labels or qualified local agricultural extension officers. Always verify local regulations and consult agronomists for critical crop treatments.
          </p>
        </div>
      </section>
    </div>
  );

  // --- Dashboard View ---
  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#174B38] to-[#2F7D50] text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#D7E8A2] text-xs font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>{farmProfile.region}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Welcome back, {farmProfile.name}</h1>
          <p className="text-sm text-[#A7D7A8] leading-relaxed">
            Your farm snapshot is active. You have {farmProfile.crops.length} primary crops registered and {advisories.length} recent advisory reports.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setCurrentView('advisory-new')}
              className="bg-white hover:bg-[#F7F7F0] text-[#174B38] px-5 py-2.5 rounded-xl font-medium text-sm transition shadow-sm flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#2F7D50]" />
              <span>Create New Advisory</span>
            </button>
            <button
              onClick={() => setCurrentView('organic')}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-xl font-medium text-sm transition flex items-center gap-2"
            >
              <Leaf className="w-4 h-4 text-[#D7E8A2]" />
              <span>Explore Organic Methods</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Farm Size</span>
            <Wheat className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-2xl font-bold text-[#174B38]">{farmProfile.size} <span className="text-sm font-medium text-[#66756B]">{farmProfile.sizeUnit}</span></p>
          <p className="text-xs text-[#66756B]">Soil: {farmProfile.soilType}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Registered Crops</span>
            <Sprout className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-2xl font-bold text-[#174B38]">{farmProfile.crops.length}</p>
          <p className="text-xs text-[#66756B] truncate">{farmProfile.crops.join(', ')}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Advisory History</span>
            <ClipboardList className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-2xl font-bold text-[#174B38]">{advisories.length}</p>
          <p className="text-xs text-[#66756B]">Reports generated & saved</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Saved Library</span>
            <Bookmark className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-2xl font-bold text-[#174B38]">{savedIds.length}</p>
          <p className="text-xs text-[#66756B]">Bookmarked articles & guides</p>
        </div>
      </div>

      {/* Recent Advisories & Recommended Learning */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#174B38]">Recent Advisory Reports</h2>
            <button
              onClick={() => setCurrentView('history')}
              className="text-xs font-semibold text-[#2F7D50] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {advisories.slice(0, 3).map((adv) => (
              <div
                key={adv.id}
                onClick={() => {
                  setActiveAdvisory(adv);
                  setCurrentView('advisory-detail');
                }}
                className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                      {adv.crop} {adv.stage ? `• ${adv.stage}` : ''}
                    </span>
                    <span className="text-xs text-[#66756B]">
                      {new Date(adv.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#66756B]" />
                </div>
                <p className="text-sm font-medium text-[#1D2B24] line-clamp-2">
                  {adv.symptoms}
                </p>
                <div className="p-3 rounded-xl bg-[#F7F7F0] text-xs text-[#174B38] font-medium line-clamp-1">
                  💡 {adv.analysis.summary}
                </div>
              </div>
            ))}

            {advisories.length === 0 && (
              <div className="bg-white p-10 rounded-2xl border border-[#E4EAE4] text-center space-y-3">
                <Bug className="w-10 h-10 text-[#66756B] mx-auto opacity-50" />
                <p className="text-sm font-semibold text-[#1D2B24]">No advisory reports yet</p>
                <p className="text-xs text-[#66756B]">Submit your first crop issue to receive AI-powered guidance.</p>
                <button
                  onClick={() => setCurrentView('advisory-new')}
                  className="bg-[#2F7D50] text-white px-4 py-2 rounded-xl text-xs font-medium"
                >
                  Create Advisory
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recommended Organic Practices */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#174B38]">Organic Farming Focus</h2>
            <button
              onClick={() => setCurrentView('organic')}
              className="text-xs font-semibold text-[#2F7D50] hover:underline flex items-center gap-1"
            >
              <span>Explore All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {organicPractices.slice(0, 2).map((prac) => (
              <div
                key={prac.id}
                onClick={() => {
                  setSelectedOrganic(prac);
                  setCurrentView('organic');
                }}
                className="bg-white p-6 rounded-2xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#A7D7A8]/30 text-[#174B38] text-[11px] font-semibold">
                    {prac.category}
                  </span>
                  <span className="text-xs text-[#66756B]">{prac.readTime}</span>
                </div>
                <h3 className="font-bold text-[#174B38] text-base">{prac.title}</h3>
                <p className="text-xs text-[#66756B] line-clamp-2 leading-relaxed">{prac.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // --- Advisory New Flow View ---
  const renderAdvisoryNew = () => (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">Pest & Crop Advisory Report</h1>
        <p className="text-sm text-[#66756B]">Describe your crop symptoms to receive structured AI guidance with non-chemical steps and responsible label advice.</p>
      </div>

      <form onSubmit={handleRunAdvisory} className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Select Crop</label>
            <select
              value={formCrop}
              onChange={(e) => setFormCrop(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            >
              {['Tomatoes', 'Wheat', 'Potatoes', 'Cabbage', 'Corn', 'Citrus', 'Peppers', 'Rice', 'Soybean', 'Cotton'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Crop Stage (Optional)</label>
            <select
              value={formStage}
              onChange={(e) => setFormStage(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            >
              {['Seedling', 'Vegetative Growth', 'Flowering', 'Fruiting', 'Pre-Harvest', 'Post-Harvest'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Describe Observed Symptoms / Issue *</label>
          <textarea
            rows={4}
            value={formSymptoms}
            onChange={(e) => setFormSymptoms(e.target.value)}
            placeholder="e.g., Yellowing leaves with brown spots on lower branches, whiteflies clustering under leaves, or stunted fruit development..."
            className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Region / Location</label>
            <input
              type="text"
              value={formRegion}
              onChange={(e) => setFormRegion(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Additional Notes (Optional)</label>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="e.g. Recent heavy rain or temperature spike"
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#A7D7A8]/20 border border-[#A7D7A8]/40 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#174B38] shrink-0 mt-0.5" />
          <p className="text-xs text-[#174B38] leading-relaxed">
            AgriSage advisory prioritizes non-chemical preventative steps and organic IPM practices before recommending responsible pesticide applications.
          </p>
        </div>

        <button
          type="submit"
          disabled={isAnalyzing}
          className="w-full py-4 bg-[#2F7D50] hover:bg-[#174B38] text-white font-medium rounded-xl shadow-md transition flex items-center justify-center gap-2 text-base disabled:opacity-50"
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Analyzing Crop Issue with Gemini AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-[#D7E8A2]" />
              <span>Generate Agronomic Advisory</span>
            </>
          )}
        </button>
      </form>
    </div>
  );

  // --- Advisory Detail View ---
  const renderAdvisoryDetail = () => {
    if (!activeAdvisory) return null;
    const { crop, stage, symptoms, region, createdAt, analysis } = activeAdvisory;

    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="text-xs font-semibold text-[#2F7D50] hover:underline flex items-center gap-1"
          >
            ← Back to Dashboard
          </button>
          <span className="text-xs text-[#66756B]">
            Report ID: {activeAdvisory.id} • {new Date(createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Report Header Card */}
        <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-[#174B38] text-[#A7D7A8] text-xs font-semibold">
              {crop} {stage ? `• ${stage}` : ''}
            </span>
            {region && (
              <span className="px-3 py-1 rounded-full bg-[#F7F7F0] text-[#66756B] text-xs font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {region}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#66756B]">Observed Symptoms</h2>
            <p className="text-base font-semibold text-[#1D2B24] mt-1">{symptoms}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#2F7D50]/10 border border-[#2F7D50]/20 space-y-1">
            <h3 className="text-xs font-semibold text-[#2F7D50] uppercase tracking-wider">Executive Summary</h3>
            <p className="text-sm font-medium text-[#1D2B24] leading-relaxed">{analysis.summary}</p>
          </div>
        </div>

        {/* Possible Causes */}
        <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-[#174B38] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#B7791F]" />
            <span>Possible Causes (Diagnostic Possibilities)</span>
          </h3>
          <ul className="space-y-2">
            {analysis.possibleCauses.map((cause, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-[#1D2B24]">
                <span className="w-6 h-6 rounded-full bg-[#F7F7F0] text-[#174B38] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{cause}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Non-Chemical & Preventive Steps */}
        <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-[#174B38] flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[#2F7D50]" />
            <span>Non-Chemical & Cultural Prevention Steps</span>
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {analysis.nonChemicalSteps.map((step, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-2">
                <div className="flex items-center gap-2 text-[#2F7D50] font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Step {idx + 1}</span>
                </div>
                <p className="text-xs text-[#1D2B24] leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pesticide Recommendations if any */}
        {analysis.pesticideRecommendations && analysis.pesticideRecommendations.length > 0 && (
          <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-[#174B38] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#174B38]" />
              <span>Responsible Pesticide Options & Safety Guidance</span>
            </h3>

            <div className="space-y-4">
              {analysis.pesticideRecommendations.map((p, idx) => (
                <div key={idx} className="p-6 rounded-2xl border border-[#E4EAE4] space-y-4 bg-[#F7F7F0]/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-[#174B38] text-base">{p.name}</h4>
                    <span className="px-3 py-1 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                      {p.type}
                    </span>
                  </div>
                  <p className="text-xs text-[#66756B]">📋 <strong className="text-[#1D2B24]">Label Status:</strong> {p.labelStatus}</p>
                  
                  <div className="grid sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-white border border-[#E4EAE4]">
                      <p className="text-[11px] text-[#66756B] uppercase font-semibold">Required PPE</p>
                      <p className="text-xs font-medium text-[#1D2B24] mt-1">{p.ppe.join(', ')}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-[#E4EAE4]">
                      <p className="text-[11px] text-[#66756B] uppercase font-semibold">Pre-Harvest Interval (PHI)</p>
                      <p className="text-xs font-medium text-[#1D2B24] mt-1">{p.phiDays} Days</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-[#E4EAE4]">
                      <p className="text-[11px] text-[#66756B] uppercase font-semibold">Re-Entry Interval (REI)</p>
                      <p className="text-xs font-medium text-[#1D2B24] mt-1">{p.reEntryHours} Hours</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Reminder Footer */}
        <div className="p-6 rounded-3xl bg-[#174B38] text-white space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#D7E8A2]">
            <AlertTriangle className="w-5 h-5" />
            <span>Critical Safety Reminder</span>
          </div>
          <p className="text-xs text-[#A7D7A8] leading-relaxed">
            {analysis.safetyReminder}
          </p>
          <p className="text-[11px] text-white/60 pt-2 border-t border-white/10">
            {analysis.sourceMetadata}
          </p>
        </div>
      </div>
    );
  };

  // --- Pesticide Guide View ---
  const renderPesticideGuide = () => {
    const filteredPests = pesticides.filter(p => 
      p.name.toLowerCase().includes(pestSearch.toLowerCase()) ||
      p.activeIngredient.toLowerCase().includes(pestSearch.toLowerCase()) ||
      p.approvedCrops.some(c => c.toLowerCase().includes(pestSearch.toLowerCase()))
    );

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#174B38]">Pesticide Guide & Responsible Use</h1>
          <p className="text-sm text-[#66756B]">Search verified pesticide active ingredients, safety ratings, PPE requirements, and Pre-Harvest Intervals.</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-[#66756B]" />
          <input
            type="text"
            value={pestSearch}
            onChange={(e) => setPestSearch(e.target.value)}
            placeholder="Search by product name, active ingredient, or crop..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-[#E4EAE4] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-sm"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredPests.map((pest) => (
            <div key={pest.id} className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-4 hover:border-[#2F7D50] transition flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                    {pest.category}
                  </span>
                  <span className="text-[11px] font-semibold text-[#174B38] bg-[#D7E8A2]/50 px-2 py-0.5 rounded-full">
                    {pest.verifiedStatus}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#174B38]">{pest.name}</h3>
                  <p className="text-xs text-[#66756B] mt-0.5">Active Ingredient: <strong className="text-[#1D2B24]">{pest.activeIngredient}</strong></p>
                </div>

                <p className="text-xs text-[#1D2B24] leading-relaxed">{pest.safetySummary}</p>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-2.5 rounded-xl bg-[#F7F7F0] border border-[#E4EAE4]">
                    <span className="text-[10px] uppercase font-semibold text-[#66756B]">PHI</span>
                    <p className="text-xs font-bold text-[#174B38]">{pest.phiDays} Days</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7F7F0] border border-[#E4EAE4]">
                    <span className="text-[10px] uppercase font-semibold text-[#66756B]">Re-Entry</span>
                    <p className="text-xs font-bold text-[#174B38]">{pest.reEntryHours} Hours</p>
                  </div>
                </div>

                <div className="text-[11px] text-[#66756B]">
                  <strong className="text-[#1D2B24]">Approved Crops:</strong> {pest.approvedCrops.join(', ')}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs">
                <span className="text-[#66756B]">Source: {pest.source}</span>
                <span className="text-[#2F7D50] font-semibold">Checked: {pest.verificationDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // --- Organic Farming Hub View ---
  const renderOrganic = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">Organic Farming & Soil Health Hub</h1>
        <p className="text-sm text-[#66756B]">Explore practical sustainable methods, composting techniques, crop rotation families, and biological pest management.</p>
      </div>

      {selectedOrganic ? (
        <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
          <button
            onClick={() => setSelectedOrganic(null)}
            className="text-xs font-semibold text-[#2F7D50] hover:underline"
          >
            ← Back to All Organic Practices
          </button>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                {selectedOrganic.category}
              </span>
              <span className="text-xs text-[#66756B]">{selectedOrganic.readTime}</span>
              <span className="text-xs font-semibold text-[#174B38] bg-[#D7E8A2]/50 px-2.5 py-0.5 rounded-full">
                {selectedOrganic.level}
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#174B38]">{selectedOrganic.title}</h1>
            <p className="text-sm text-[#66756B] italic">{selectedOrganic.summary}</p>
          </div>

          <div className="prose prose-sm max-w-none text-[#1D2B24] leading-relaxed whitespace-pre-line border-t border-[#E4EAE4] pt-6">
            {selectedOrganic.content}
          </div>

          <div className="pt-4 border-t border-[#E4EAE4] flex justify-between items-center">
            <button
              onClick={() => toggleBookmark(selectedOrganic.id)}
              className="flex items-center gap-2 text-xs font-medium text-[#2F7D50] hover:underline"
            >
              <Bookmark className="w-4 h-4" />
              <span>{savedIds.includes(selectedOrganic.id) ? 'Saved in Library' : 'Save to Library'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {organicPractices.map((prac) => (
            <div
              key={prac.id}
              onClick={() => setSelectedOrganic(prac)}
              className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                    {prac.category}
                  </span>
                  <span className="text-xs text-[#66756B]">{prac.readTime}</span>
                </div>
                <h3 className="text-lg font-bold text-[#174B38]">{prac.title}</h3>
                <p className="text-xs text-[#66756B] leading-relaxed line-clamp-3">{prac.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#174B38]">Level: {prac.level}</span>
                <span className="text-[#2F7D50] font-semibold flex items-center gap-1">
                  <span>Read Guide</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // --- Knowledge Hub View ---
  const renderKnowledge = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">Knowledge Hub & Articles</h1>
        <p className="text-sm text-[#66756B]">Expert agronomic articles, pathological guides, and research-backed farming tutorials.</p>
      </div>

      {selectedArticle ? (
        <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
          <button
            onClick={() => setSelectedArticle(null)}
            className="text-xs font-semibold text-[#2F7D50] hover:underline"
          >
            ← Back to All Articles
          </button>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#174B38] text-[#A7D7A8] text-xs font-semibold">
                {selectedArticle.category}
              </span>
              <span className="text-xs text-[#66756B]">{selectedArticle.readTime}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#174B38]">{selectedArticle.title}</h1>
            <div className="flex items-center gap-4 text-xs text-[#66756B]">
              <span>By {selectedArticle.author}</span>
              <span>•</span>
              <span>Published: {selectedArticle.date}</span>
            </div>
          </div>

          <div className="prose prose-sm max-w-none text-[#1D2B24] leading-relaxed whitespace-pre-line border-t border-[#E4EAE4] pt-6">
            {selectedArticle.content}
          </div>

          <div className="pt-4 border-t border-[#E4EAE4] flex justify-between items-center">
            <button
              onClick={() => toggleBookmark(selectedArticle.id)}
              className="flex items-center gap-2 text-xs font-medium text-[#2F7D50] hover:underline"
            >
              <Bookmark className="w-4 h-4" />
              <span>{savedIds.includes(selectedArticle.id) ? 'Saved in Library' : 'Save to Library'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {articles.map((art) => (
            <div
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#174B38]/10 text-[#174B38] text-xs font-semibold">
                    {art.category}
                  </span>
                  <span className="text-xs text-[#66756B]">{art.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-[#174B38]">{art.title}</h3>
                <p className="text-xs text-[#66756B] leading-relaxed line-clamp-3">{art.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs text-[#66756B]">
                <span>{art.author}</span>
                <span className="text-[#2F7D50] font-semibold">Read</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // --- My Farm Profile View ---
  const renderFarm = () => (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">My Farm Profile</h1>
        <p className="text-sm text-[#66756B]">Manage your farm location, crops, soil type, and preferred units used by the advisory engine.</p>
      </div>

      <form onSubmit={handleSaveFarm} className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Farm / Enterprise Name</label>
          <input
            type="text"
            value={farmProfile.name}
            onChange={(e) => setFarmProfile({ ...farmProfile, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Region / Zone</label>
            <input
              type="text"
              value={farmProfile.region}
              onChange={(e) => setFarmProfile({ ...farmProfile, region: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Soil Type</label>
            <select
              value={farmProfile.soilType}
              onChange={(e) => setFarmProfile({ ...farmProfile, soilType: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            >
              {['Loamy Silt', 'Sandy Loam', 'Clay Loam', 'Alluvial', 'Black Soil', 'Red Laterite'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Farm Size</label>
            <input
              type="text"
              value={farmProfile.size}
              onChange={(e) => setFarmProfile({ ...farmProfile, size: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Unit</label>
            <select
              value={farmProfile.sizeUnit}
              onChange={(e) => setFarmProfile({ ...farmProfile, sizeUnit: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
            >
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#1D2B24]">Primary Crops (comma separated)</label>
          <input
            type="text"
            value={farmProfile.crops.join(', ')}
            onChange={(e) => setFarmProfile({ ...farmProfile, crops: e.target.value.split(',').map(c => c.trim()).filter(Boolean) })}
            className="w-full px-4 py-3 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24] focus:outline-none focus:border-[#2F7D50]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-4 bg-[#2F7D50] hover:bg-[#174B38] text-white font-medium rounded-xl shadow-md transition flex items-center justify-center gap-2 text-base"
        >
          <CheckCircle2 className="w-5 h-5 text-[#D7E8A2]" />
          <span>Save Farm Profile</span>
        </button>
      </form>
    </div>
  );

  // --- History View ---
  const renderHistory = () => (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">Advisory History</h1>
        <p className="text-sm text-[#66756B]">Review all previous crop advisory reports and recommendations generated for your farm.</p>
      </div>

      <div className="space-y-4">
        {advisories.map((adv) => (
          <div
            key={adv.id}
            onClick={() => {
              setActiveAdvisory(adv);
              setCurrentView('advisory-detail');
            }}
            className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#174B38] text-[#A7D7A8] text-xs font-semibold">
                  {adv.crop} {adv.stage ? `• ${adv.stage}` : ''}
                </span>
                <span className="text-xs text-[#66756B]">
                  {new Date(adv.createdAt).toLocaleDateString()}
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#66756B]" />
            </div>
            <p className="text-sm font-medium text-[#1D2B24]">
              {adv.symptoms}
            </p>
            <div className="p-3 rounded-2xl bg-[#F7F7F0] text-xs text-[#174B38] font-medium">
              💡 {adv.analysis.summary}
            </div>
          </div>
        ))}

        {advisories.length === 0 && (
          <div className="bg-white p-12 rounded-3xl border border-[#E4EAE4] text-center space-y-3">
            <History className="w-12 h-12 text-[#66756B] mx-auto opacity-50" />
            <p className="text-base font-bold text-[#1D2B24]">No advisory history found</p>
            <button
              onClick={() => setCurrentView('advisory-new')}
              className="bg-[#2F7D50] text-white px-5 py-2.5 rounded-xl text-xs font-medium"
            >
              Create Advisory
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // --- Saved Library View ---
  const renderSaved = () => {
    const savedPractices = organicPractices.filter(p => savedIds.includes(p.id));
    const savedArts = articles.filter(a => savedIds.includes(a.id));

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#174B38]">Saved Library</h1>
          <p className="text-sm text-[#66756B]">Access your bookmarked organic practices and knowledge articles.</p>
        </div>

        {savedPractices.length === 0 && savedArts.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-[#E4EAE4] text-center space-y-3">
            <Bookmark className="w-12 h-12 text-[#66756B] mx-auto opacity-50" />
            <p className="text-base font-bold text-[#1D2B24]">Your saved library is empty</p>
            <p className="text-xs text-[#66756B]">Bookmark articles or organic guides while browsing to access them offline.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {savedPractices.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#174B38]">Organic Practices</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {savedPractices.map(prac => (
                    <div
                      key={prac.id}
                      onClick={() => {
                        setSelectedOrganic(prac);
                        setCurrentView('organic');
                      }}
                      className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-3"
                    >
                      <span className="px-2.5 py-0.5 rounded-full bg-[#2F7D50]/10 text-[#2F7D50] text-xs font-semibold">
                        {prac.category}
                      </span>
                      <h3 className="font-bold text-[#174B38]">{prac.title}</h3>
                      <p className="text-xs text-[#66756B] line-clamp-2">{prac.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {savedArts.length > 0 && (
              <div className="space-y-4 pt-4">
                <h2 className="text-lg font-bold text-[#174B38]">Knowledge Articles</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {savedArts.map(art => (
                    <div
                      key={art.id}
                      onClick={() => {
                        setSelectedArticle(art);
                        setCurrentView('knowledge');
                      }}
                      className="bg-white p-6 rounded-3xl border border-[#E4EAE4] shadow-sm hover:border-[#2F7D50] transition cursor-pointer space-y-3"
                    >
                      <span className="px-2.5 py-0.5 rounded-full bg-[#174B38]/10 text-[#174B38] text-xs font-semibold">
                        {art.category}
                      </span>
                      <h3 className="font-bold text-[#174B38]">{art.title}</h3>
                      <p className="text-xs text-[#66756B] line-clamp-2">{art.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // --- Settings View ---
  const renderSettings = () => (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#174B38]">Settings & Preferences</h1>
        <p className="text-sm text-[#66756B]">Manage notifications, language, and system preferences.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-[#E4EAE4] shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-6 border-b border-[#E4EAE4]">
          <div>
            <h3 className="font-bold text-[#1D2B24] text-base">Advisory Alert Notifications</h3>
            <p className="text-xs text-[#66756B]">Receive weather and pest alert updates for your zone.</p>
          </div>
          <input type="checkbox" defaultChecked className="w-5 h-5 accent-[#2F7D50] rounded" />
        </div>

        <div className="flex items-center justify-between pb-6 border-b border-[#E4EAE4]">
          <div>
            <h3 className="font-bold text-[#1D2B24] text-base">Preferred Language</h3>
            <p className="text-xs text-[#66756B]">Select your primary reading language.</p>
          </div>
          <select className="px-4 py-2 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm text-[#1D2B24]">
            <option>English</option>
            <option>Español (Coming soon)</option>
            <option>Français (Coming soon)</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#B94343] text-base">Clear Local Data</h3>
            <p className="text-xs text-[#66756B]">Reset saved advisories and farm profile.</p>
          </div>
          <button
            onClick={() => {
              localStorage.clear();
              setAdvisories([]);
              showToast('Local storage cleared successfully.');
              setCurrentView('landing');
              setIsLoggedIn(false);
            }}
            className="px-4 py-2 rounded-xl bg-[#B94343]/10 text-[#B94343] text-xs font-semibold hover:bg-[#B94343]/20 transition"
          >
            Clear Data
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F0] text-[#1D2B24] font-sans antialiased selection:bg-[#2F7D50] selection:text-white">
      {renderHeader()}
      {renderToast()}

      <div className="flex">
        {renderSidebar()}

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto">
          {currentView === 'landing' && renderLanding()}
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'advisory-new' && renderAdvisoryNew()}
          {currentView === 'advisory-detail' && renderAdvisoryDetail()}
          {currentView === 'pesticide-guide' && renderPesticideGuide()}
          {currentView === 'organic' && renderOrganic()}
          {currentView === 'knowledge' && renderKnowledge()}
          {currentView === 'farm' && renderFarm()}
          {currentView === 'history' && renderHistory()}
          {currentView === 'saved' && renderSaved()}
          {currentView === 'settings' && renderSettings()}
        </main>
      </div>
    </div>
  );
}
