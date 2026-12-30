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
  BookMarked,
  Shield,
  FileText,
  Mail,
  Phone,
  Image as ImageIcon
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
  imageUrl: string;
}

interface OrganicPractice {
  id: string;
  title: string;
  category: string;
  readTime: string;
  level: string;
  summary: string;
  content: string;
  imageUrl: string;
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
  imageUrl: string;
}

export default function App() {
  // Navigation & Auth state
  const [currentView, setCurrentView] = useState<
    'landing' | 'dashboard' | 'advisory-new' | 'advisory-detail' | 'pesticide-guide' | 'organic' | 'knowledge' | 'farm' | 'history' | 'saved' | 'settings' | 'privacy' | 'terms' | 'about' | 'contact'
  >('landing');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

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

  // Load initial data from localStorage & API
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const storedAuth = localStorage.getItem('agrisage_logged_in');
    if (storedAuth === 'true') {
      setIsLoggedIn(true);
      if (currentView === 'landing') setCurrentView('dashboard');
    }

    const storedFarm = localStorage.getItem('agrisage_farm');
    if (storedFarm) {
      try { setFarmProfile(JSON.parse(storedFarm)); } catch (e) { /* ignore */ }
    }

    const storedAdvisories = localStorage.getItem('agrisage_advisories');
    if (storedAdvisories) {
      try { setAdvisories(JSON.parse(storedAdvisories)); } catch (e) { /* ignore */ }
    } else {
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

    // Enriched Pesticides with high-res Unsplash agricultural imagery
    const enrichedPesticides: PesticideItem[] = [
      {
        id: 'pest-1',
        name: 'Neem Oil Extract (Azadirachtin 0.15% EC)',
        category: 'Botanical / Organic Approved',
        verifiedStatus: 'Verified Organic Input',
        activeIngredient: 'Azadirachtin',
        approvedCrops: ['Tomatoes', 'Peppers', 'Cucurbits', 'Leafy Greens', 'Orchard Crops'],
        targetPests: ['Aphids', 'Whiteflies', 'Spider Mites', 'Thrips', 'Leaf Miners'],
        registrationNumber: 'REG-BIO-2024-881',
        source: 'National Organic Standards Board / EPA Exempt',
        verificationDate: '2026-01-15',
        safetySummary: 'Low mammalian toxicity. Safe for beneficial insects when used according to label during evening hours. Avoid direct application to open pollinator blossoms.',
        ppe: ['Gloves', 'Long-sleeved shirt', 'Eye protection'],
        phiDays: 0,
        reEntryHours: 4,
        labelSourceUrl: 'https://www.epa.gov/ingredients-used-pesticide-products/neem-oil-summary',
        imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69204b56?auto=format&fit=crop&q=80&w=800'
      },
      {
        id: 'pest-2',
        name: 'Bacillus thuringiensis (Bt subsp. kurstaki)',
        category: 'Biological Microbial',
        verifiedStatus: 'Certified Organic Compatible',
        activeIngredient: 'Bacillus thuringiensis proteins',
        approvedCrops: ['Brassicas (Cabbage, Broccoli, Kale)', 'Corn', 'Fruit Trees', 'Tomatoes'],
        targetPests: ['Caterpillars', 'Loopers', 'Diamondback Moth', 'Tomato Hornworm'],
        registrationNumber: 'REG-BIO-2023-412',
        source: 'OMRI Listed Database',
        verificationDate: '2026-02-10',
        safetySummary: 'Targeted microbial pesticide affecting only leaf-chewing lepidopteran larvae. Non-toxic to humans, birds, and mammals.',
        ppe: ['Dust mask / N95', 'Gloves', 'Eye protection'],
        phiDays: 0,
        reEntryHours: 4,
        labelSourceUrl: 'https://omri.org/mfor/bacillus-thuringiensis',
        imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800'
      },
      {
        id: 'pest-3',
        name: 'Copper Hydroxide 54% DF',
        category: 'Fungicide / Bactericide',
        verifiedStatus: 'Restricted Organic / Conventional',
        activeIngredient: 'Copper Hydroxide',
        approvedCrops: ['Citrus', 'Tomatoes', 'Potatoes', 'Grapes', 'Pome Fruits'],
        targetPests: ['Bacterial Blight', 'Early & Late Blight', 'Downy Mildew', 'Anthracnose'],
        registrationNumber: 'REG-CONV-2022-993',
        source: 'State Agricultural Extension Service',
        verificationDate: '2026-01-20',
        safetySummary: 'Moderate eye and skin irritant. Toxic to aquatic organisms at high runoff levels. Do not apply near water bodies or sensitive drainage areas.',
        ppe: ['Chemical-resistant gloves', 'Protective eyewear', 'Respirator', 'Coveralls'],
        phiDays: 1,
        reEntryHours: 24,
        labelSourceUrl: 'https://www.npic.orst.edu/factsheets/coppergen.html',
        imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800'
      },
      {
        id: 'pest-4',
        name: 'Spinosad 0.5% Bait / SC',
        category: 'Macro-Biological Derivative',
        verifiedStatus: 'OMRI Listed Organic (with conditions)',
        activeIngredient: 'Spinosad (Spinosyn A and D)',
        approvedCrops: ['Berries', 'Tree Fruits', 'Vegetables', 'Turf & Ornamentals'],
        targetPests: ['Thrips', 'Leafminers', 'Spotted Wing Drosophila', 'Fruit Flies', 'Colorado Potato Beetle'],
        registrationNumber: 'REG-BIO-2025-104',
        source: 'AgriSage Regulatory Verification Board',
        verificationDate: '2026-03-01',
        safetySummary: 'Derived from soil bacterium. Highly toxic to bees during direct wet spray; apply strictly in early morning or evening when bees are not foraging once dried.',
        ppe: ['Gloves', 'Long trousers', 'Long-sleeved shirt'],
        phiDays: 3,
        reEntryHours: 4,
        labelSourceUrl: 'https://npic.orst.edu/factsheets/spinosadgen.html',
        imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800'
      }
    ];
    setPesticides(enrichedPesticides);

    // Enriched Organic Practices
    const enrichedOrganic: OrganicPractice[] = [
      {
        id: 'org-1',
        title: 'Hot Composting & Microbial Balance',
        category: 'Soil Health',
        readTime: '6 min read',
        level: 'Beginner',
        summary: 'Master the 3:1 carbon-to-nitrogen ratio, moisture levels, and turning schedules to create nutrient-rich humus in 4-6 weeks.',
        imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800',
        content: `Composting transforms farm crop residues, manure, and green waste into rich organic humus that boosts soil microbial diversity, water retention, and nutrient availability.
        
### Key Principles:
1. **Carbon to Nitrogen (C:N) Ratio:** Aim for roughly 30 parts brown matter (carbon-rich straw, dry leaves, shredded cardboard) to 1 part green matter (nitrogen-rich fresh grass clippings, green foliage, vegetable scraps).
2. **Moisture & Aeration:** Maintain moisture levels like a wrung-out sponge (40-60%). Turn every 5-7 days during the active thermophilic phase (55-65°C) to destroy weed seeds and pathogens.
3. **Application:** Incorporate finished dark crumbly compost into the top 5-10 cm of soil before planting or use as a top-dress root zone mulch.`
      },
      {
        id: 'org-2',
        title: 'Strategic Crop Rotation & Family Grouping',
        category: 'Crop Rotation',
        readTime: '8 min read',
        level: 'Intermediate',
        summary: 'Break pest and soil-borne disease cycles by rotating plant families across a 4-year seasonal bed schedule.',
        imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800',
        content: `Continuous planting of the same crop family (e.g., Solanaceae like tomatoes and potatoes) depletes specific micronutrients and builds up specialized soil pathogens and nematodes.
        
### The 4-Year Rotation Plan:
- **Year 1: Legumes (Beans, Peas):** Fix atmospheric nitrogen into the soil nodules, reducing synthetic fertilizer dependence.
- **Year 2: Brassicas (Cabbage, Broccoli, Kale):** Heavy feeders benefiting from fixed nitrogen; follow with deep-rooted tillage breakers.
- **Year 3: Solanaceae & Cucurbits (Tomatoes, Peppers, Squash):** Fruit and fruiting vegetables requiring balanced phosphorus and potassium.
- **Year 4: Root Crops & Alliums (Carrots, Onions, Garlic):** Clean up residual organic matter and deter soil-dwelling larvae.`
      },
      {
        id: 'org-3',
        title: 'Biological Pest Management & Beneficial Habitats',
        category: 'Biological Control',
        readTime: '5 min read',
        level: 'Beginner',
        summary: 'Attract ladybugs, lacewings, parasitic wasps, and hoverflies by planting diverse flowering hedgerows and beetle banks.',
        imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800',
        content: `Relying solely on knockdown treatments disrupts natural predator-prey equilibria. IPM emphasizes building permanent refuges for beneficial insects.
        
### Actionable Steps:
- **Companion Planting:** Interplant aromatic herbs (basil, marigolds, dill, coriander) among vulnerable vegetable rows to confuse pests and attract beneficial predators.
- **Pest Scouting:** Inspect underside of leaves weekly using magnifying hand lenses before any damage threshold exceeds 10% defoliation.
- **Mechanical Barriers:** Use floating row covers on young brassicas and curcubits to block entry of flea beetles and cabbage moths.`
      },
      {
        id: 'org-4',
        title: 'Advanced Mulching & Water Conservation',
        category: 'Water Management',
        readTime: '5 min read',
        level: 'Beginner',
        summary: 'Reduce soil evaporation by 70% and suppress weed germination using organic straw, leaf mulch, or living cover crops.',
        imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69204b56?auto=format&fit=crop&q=80&w=800',
        content: `Soil temperature regulation and moisture preservation are critical for healthy root respiration, especially in drought-prone regions.
        
### Mulching Best Practices:
- Apply a 5-8 cm layer of straw, shredded leaves, or grass clippings around vegetable and orchard crops.
- Keep mulch 2-3 cm away from plant stems and tree trunks to prevent collar rot and rodent nesting.
- Combine with drip irrigation lines underneath mulch to maximize water delivery directly to root zones.`
      }
    ];
    setOrganicPractices(enrichedOrganic);

    // Enriched Knowledge Articles
    const enrichedArticles: ArticleItem[] = [
      {
        id: 'art-1',
        title: 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)',
        category: 'Safety Guidelines',
        readTime: '7 min read',
        author: 'Dr. Elena Vance, Senior Agronomist',
        date: '2026-02-14',
        summary: 'A definitive guide to decoding pesticide labels, understanding Maximum Residue Limits (MRLs), and calculating safe harvest dates.',
        imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800',
        content: `Every registered pesticide container carries a federally or locally approved label that is legally binding. Understanding signal words, active ingredient percentages, and Personal Protective Equipment (PPE) requirements protects farmer health and consumer safety.

### Key Label Elements:
1. **Signal Words:** 'Caution' (slight toxicity), 'Warning' (moderate toxicity), 'Danger-Poison' (high toxicity / corrosive).
2. **Pre-Harvest Interval (PHI):** The minimum number of days that must elapse between the last application of a pesticide and crop harvest. Harvesting before PHI expiration can result in harmful chemical residues exceeding MRL thresholds.
3. **Re-Entry Interval (REI):** The time immediately following pesticide application during which workers without specialized PPE are restricted from entering the treated area.`
      },
      {
        id: 'art-2',
        title: 'Diagnosing Early Blight vs. Septoria Leaf Spot in Solanaceous Crops',
        category: 'Crop Pathology',
        readTime: '6 min read',
        author: 'Marcus Chen, Plant Pathologist',
        date: '2026-01-28',
        summary: 'Visual identification guide and cultural prevention strategies for common fungal leaf blights affecting tomatoes and potatoes.',
        imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69204b56?auto=format&fit=crop&q=80&w=800',
        content: `Fungal blights thrive in warm, humid conditions with splashing rain or overhead irrigation. Correct identification ensures timely and targeted intervention.

### Comparison:
- **Early Blight (*Alternaria solani*):** Characterized by dark brown-to-black spots with concentric rings (bullseye pattern) typically appearing first on older lower leaves.
- **Septoria Leaf Spot (*Septoria lycopersici*):** Numerous small circular spots with dark borders and pale gray centers containing tiny black fruiting bodies (pycnidia).
- **Prevention:** Stake plants for airflow, water at the base in early morning, remove infected lower foliage, and apply preventative organic copper or bio-fungicides during prolonged wet spells.`
      },
      {
        id: 'art-3',
        title: 'Building Resilient Soil Microbiomes through Cover Cropping',
        category: 'Soil Science',
        readTime: '9 min read',
        author: 'Sarah Jenkins, Soil Scientist',
        date: '2026-03-05',
        summary: 'How winter cover crops like crimson clover, hairy vetch, and cereal rye improve soil structure, nitrogen fixation, and carbon sequestration.',
        imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800',
        content: `Living roots in the soil year-round feed beneficial mycorrhizal fungi and bacteria that release locked minerals for cash crops.

### Top Cover Crop Selections:
- **Legumes (Clover, Vetch):** Capture atmospheric nitrogen and enrich soil fertility naturally.
- **Grass Roots (Cereal Rye):** Penetrate compacted hardpan layers and produce massive fibrous root biomass.
- **Brassica Covers (Daikon Radish):** Act as natural bio-drills breaking through dense clay subsoil layers.`
      }
    ];
    setArticles(enrichedArticles);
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

  // Robust image fallback helper component
  const SafeImage = ({ src, alt, className }: { src: string; alt: string; className: string }) => {
    const [imgError, setImgError] = useState(false);
    if (imgError) {
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#174B38] to-[#2F7D50] flex flex-col items-center justify-center text-white p-4 ${className}`}>
          <Sprout className="w-10 h-10 text-[#A7D7A8] mb-2" />
          <span className="text-xs font-bold text-center">AgriSage Verified Asset</span>
        </div>
      );
    }
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setImgError(true)}
      />
    );
  };

  // Render header with 3D glassmorphic styling
  const renderHeader = () => (
    <header className="sticky top-0 z-40 bg-[#F7F7F0]/85 backdrop-blur-xl border-b border-[#E4EAE4]/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between transition-all shadow-sm">
      <div className="flex items-center gap-3">
        {isLoggedIn && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2.5 rounded-2xl text-[#174B38] hover:bg-[#E4EAE4]/60 transition shadow-sm active:scale-95"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div 
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setCurrentView(isLoggedIn ? 'dashboard' : 'landing');
          }}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#174B38] to-[#2F7D50] flex items-center justify-center text-white shadow-lg shadow-[#174B38]/30 group-hover:scale-110 transition duration-300">
            <Sprout className="w-6 h-6 text-[#A7D7A8]" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-[#174B38]">AgriSage</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2.5 py-0.5 rounded-full bg-[#A7D7A8]/40 text-[#174B38] font-bold shadow-inner">
              Grow Smarter
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isLoggedIn ? (
          <>
            <button 
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCurrentView('advisory-new');
              }}
              className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D7E8A2]" />
              <span>New Advisory</span>
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-[#E4EAE4]">
              <div className="w-9 h-9 rounded-full bg-[#2F7D50]/20 border border-[#2F7D50]/40 flex items-center justify-center text-[#174B38] font-bold text-sm shadow-inner">
                {farmProfile.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-[#1D2B24] truncate max-w-[130px]">{farmProfile.name}</p>
                <p className="text-[11px] text-[#66756B]">{farmProfile.region}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCurrentView('landing');
              }}
              className="text-sm font-semibold text-[#1D2B24] hover:text-[#2F7D50] px-3 py-2 transition cursor-pointer"
            >
              Explore
            </button>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('dashboard');
                showToast('Welcome to AgriSage Demo!');
              }}
              className="bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:scale-95 duration-200 cursor-pointer"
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
      <>
        {/* Mobile Backdrop Overlay */}
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden"
          />
        )}

        <aside className={`fixed lg:sticky top-[69px] left-0 z-40 h-[calc(100vh-69px)] w-64 shrink-0 bg-white/95 backdrop-blur-md border-r border-[#E4EAE4] flex flex-col justify-between transition-transform duration-300 ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0 lg:w-20'}`}>
          <div className="p-4 space-y-1.5 overflow-y-auto">
            <div className="lg:hidden flex items-center justify-between pb-3 mb-2 border-b border-[#E4EAE4]">
              <span className="text-xs font-bold text-[#174B38] uppercase tracking-wider">Navigation Menu</span>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-xl text-[#66756B] hover:bg-[#E4EAE4] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id || (item.id === 'advisory-new' && currentView === 'advisory-detail');
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setCurrentView(item.id as any);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all group cursor-pointer ${
                    isActive 
                      ? 'bg-gradient-to-r from-[#174B38] to-[#2F7D50] text-white shadow-lg shadow-[#174B38]/30 transform translate-x-1' 
                      : 'text-[#1D2B24] hover:bg-[#F7F7F0] hover:text-[#2F7D50]'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-125 ${isActive ? 'text-[#D7E8A2]' : 'text-[#66756B] group-hover:text-[#2F7D50]'}`} />
                  <span className={`truncate ${sidebarOpen ? 'block' : 'lg:hidden'}`}>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-[#E4EAE4] bg-[#F7F7F0]/60">
            <button
              onClick={() => {
                handleLogout();
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#B94343] hover:bg-[#B94343]/10 transition cursor-pointer ${sidebarOpen ? '' : 'lg:justify-center'}`}
              title="Sign out"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span className={`${sidebarOpen ? 'block' : 'lg:hidden'}`}>Sign Out</span>
            </button>
          </div>
        </aside>
      </>
    );
  };

  // Toast Notification
  const renderToast = () => {
    if (!toastMessage) return null;
    return (
      <div className="fixed bottom-6 right-6 z-50 bg-[#174B38] text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce border border-[#A7D7A8]/40 backdrop-blur-md">
        <CheckCircle2 className="w-5 h-5 text-[#A7D7A8] shrink-0" />
        <p className="text-sm font-semibold">{toastMessage}</p>
      </div>
    );
  };

  // Footer Component
  const renderFooter = () => (
    <footer className="bg-gradient-to-b from-[#174B38] to-[#0F3024] text-[#F7F7F0] pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-20 border-t border-[#2F7D50] relative z-20 shadow-2xl">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#2F7D50] flex items-center justify-center text-white shadow-lg shadow-black/20">
              <Sprout className="w-5 h-5 text-[#D7E8A2]" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">AgriSage</span>
          </div>
          <p className="text-xs text-[#A7D7A8] leading-relaxed">
            Grow smarter. Protect better. Empowering farmers with responsible crop advisory, pesticide label safety, and organic farming intelligence.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#D7E8A2]">Platform</h4>
          <ul className="space-y-2 text-xs text-white/80">
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView(isLoggedIn ? 'dashboard' : 'landing'); }} className="hover:text-white transition cursor-pointer">Home / Dashboard</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('advisory-new'); }} className="hover:text-white transition cursor-pointer">Crop & Pest Advisory</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('pesticide-guide'); }} className="hover:text-white transition cursor-pointer">Pesticide Safety Guide</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('organic'); }} className="hover:text-white transition cursor-pointer">Organic Farming Hub</button></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#D7E8A2]">Resources & Legal</h4>
          <ul className="space-y-2 text-xs text-white/80">
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('knowledge'); }} className="hover:text-white transition cursor-pointer">Knowledge Articles</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('about'); }} className="hover:text-white transition cursor-pointer">About AgriSage</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('privacy'); }} className="hover:text-white transition cursor-pointer">Privacy Policy</button></li>
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('terms'); }} className="hover:text-white transition cursor-pointer">Terms of Service</button></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#D7E8A2]">Support & Safety</h4>
          <ul className="space-y-2 text-xs text-white/80">
            <li><button onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('contact'); }} className="hover:text-white transition cursor-pointer">Contact Agricultural Extension</button></li>
            <li><span className="text-white/60">Emergency: Check local label & authorities</span></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">
        <p>© 2026 AgriSage Systems Inc. All rights reserved.</p>
        <p className="flex items-center gap-1">
          <span>Designed with 3D depth and sustainability</span>
          <Leaf className="w-3.5 h-3.5 text-[#A7D7A8]" />
        </p>
      </div>
    </footer>
  );

  // --- Landing View ---
  const renderLanding = () => (
    <div className="space-y-20 animate-fade-in relative z-10">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-12 items-center pt-6 lg:pt-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2F7D50]/15 text-[#174B38] text-xs font-extrabold tracking-wide shadow-sm backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-[#2F7D50]" />
            <span>Pesticide Advisory & Organic Farming Awareness System</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#174B38] leading-[1.12]">
            Make every growing decision a smarter one.
          </h1>
          <p className="text-base lg:text-lg text-[#66756B] leading-relaxed max-w-xl font-medium">
            AgriSage helps farmers and agricultural stakeholders make informed crop-protection decisions, understand pesticide safety labels, and discover practical organic farming methods.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('dashboard');
              }}
              className="bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-[#2F7D50]/30 transition transform hover:-translate-y-1 hover:scale-105 duration-300 flex items-center gap-2 text-base cursor-pointer"
            >
              <span>Get Started</span>
              <ChevronRight className="w-5 h-5 text-[#D7E8A2]" />
            </button>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCurrentView('organic');
              }}
              className="bg-white/90 backdrop-blur-md hover:bg-white text-[#174B38] border border-[#E4EAE4] px-7 py-4 rounded-2xl font-bold transition shadow-lg shadow-black/5 hover:shadow-xl transform hover:-translate-y-1 duration-300 flex items-center gap-2 text-base cursor-pointer"
            >
              <Leaf className="w-5 h-5 text-[#2F7D50]" />
              <span>Explore Organic Practices</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-bold text-[#66756B]">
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

        <div className="lg:col-span-5 relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#2F7D50] to-[#A7D7A8] rounded-[2.5rem] blur-2xl opacity-30 animate-pulse-glow"></div>
          <div className="relative card-3d bg-white/90 backdrop-blur-xl p-6 lg:p-8 rounded-[2.5rem] border border-[#E4EAE4] shadow-2xl space-y-6">
            <div className="relative h-48 rounded-2xl overflow-hidden shadow-inner">
              <SafeImage 
                src="https://images.unsplash.com/photo-1592417817098-8f3d69204b56?auto=format&fit=crop&q=80&w=800" 
                alt="Smart Farming"
                className="w-full h-full object-cover transform hover:scale-110 transition duration-700" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#174B38]/90 via-transparent to-transparent flex items-end p-4">
                <span className="text-white text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#174B38]/90 backdrop-blur-md shadow-md">
                  AI-Powered Diagnosis
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] shadow-sm">
                <p className="text-[11px] font-extrabold text-[#66756B] uppercase tracking-wider">Sample Diagnostic Issue</p>
                <p className="text-sm font-bold text-[#1D2B24] mt-1">Tomato leaves showing concentric dark rings with yellow halos.</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#2F7D50]/15 border border-[#2F7D50]/30 space-y-1 shadow-sm">
                <div className="flex items-center gap-2 text-[#2F7D50] font-extrabold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Recommended Action</span>
                </div>
                <p className="text-xs text-[#1D2B24] leading-relaxed font-medium">
                  Prune infected lower foliage, apply preventative copper-based bio-fungicide, and ensure drip irrigation.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setIsLoggedIn(true);
                localStorage.setItem('agrisage_logged_in', 'true');
                setCurrentView('advisory-new');
              }}
              className="w-full py-4 bg-gradient-to-r from-[#174B38] to-[#2F7D50] hover:from-[#2F7D50] hover:to-[#174B38] text-white rounded-2xl text-sm font-bold transition text-center shadow-lg transform hover:-translate-y-0.5 cursor-pointer"
            >
              Try Advisory Tool Now
            </button>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section className="bg-white/80 backdrop-blur-xl py-16 px-6 lg:px-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl my-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="text-3xl font-black tracking-tight text-[#174B38]">Built for Practical Farming</h2>
          <p className="text-base text-[#66756B] font-medium">Designed with safety, clarity, and agricultural accuracy at its core.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="card-3d p-8 rounded-[2.5rem] bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 shadow-lg group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2F7D50] to-[#174B38] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition duration-300">
              <Bug className="w-7 h-7 text-[#D7E8A2]" />
            </div>
            <h3 className="text-xl font-black text-[#174B38]">Crop & Pest Guidance</h3>
            <p className="text-sm text-[#66756B] leading-relaxed font-medium">
              Step-by-step issue reporting with non-chemical methods prioritized first. Clear identification of possible causes and organic alternatives.
            </p>
          </div>

          <div className="card-3d p-8 rounded-[2.5rem] bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 shadow-lg group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#174B38] to-[#2F7D50] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition duration-300">
              <ShieldCheck className="w-7 h-7 text-[#A7D7A8]" />
            </div>
            <h3 className="text-xl font-black text-[#174B38]">Responsible Pesticide Safety</h3>
            <p className="text-sm text-[#66756B] leading-relaxed font-medium">
              Label-first information, PPE requirements, Pre-Harvest Intervals (PHI), and Re-Entry Intervals (REI) with verified authoritative sources.
            </p>
          </div>

          <div className="card-3d p-8 rounded-[2.5rem] bg-[#F7F7F0] border border-[#E4EAE4] space-y-4 shadow-lg group">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2F7D50] to-[#174B38] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition duration-300">
              <Leaf className="w-7 h-7 text-[#D7E8A2]" />
            </div>
            <h3 className="text-xl font-black text-[#174B38]">Organic Farming Hub</h3>
            <p className="text-sm text-[#66756B] leading-relaxed font-medium">
              Practical articles on composting, soil microbiome health, crop rotation families, companion planting, and biological pest control.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Safety Commitment */}
      <section className="card-3d bg-gradient-to-r from-[#174B38] via-[#2F7D50] to-[#174B38] text-white py-14 px-8 rounded-[3rem] shadow-2xl text-center space-y-4 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-60 h-60 bg-white/10 rounded-full blur-2xl"></div>
        <div className="w-12 h-12 rounded-full bg-white/15 mx-auto flex items-center justify-center text-[#A7D7A8] shadow-inner">
          <Info className="w-6 h-6" />
        </div>
        <h3 className="text-2xl font-black">Trust & Safety Commitment</h3>
        <p className="text-sm text-[#A7D7A8] max-w-2xl mx-auto leading-relaxed font-medium">
          AgriSage supports agricultural decision-making and does not replace product labels or qualified local agricultural extension officers. Always verify local regulations and consult agronomists for critical crop treatments.
        </p>
      </section>
    </div>
  );

  // --- Dashboard View ---
  const renderDashboard = () => (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Welcome Banner */}
      <div className="card-3d p-8 sm:p-10 rounded-[3rem] bg-gradient-to-r from-[#174B38] via-[#2F7D50] to-[#174B38] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[#D7E8A2] text-xs font-bold shadow-sm">
            <MapPin className="w-3.5 h-3.5" />
            <span>{farmProfile.region}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-black tracking-tight">Welcome back, {farmProfile.name}</h1>
          <p className="text-sm text-[#A7D7A8] leading-relaxed font-medium">
            Your farm snapshot is active. You have {farmProfile.crops.length} primary crops registered and {advisories.length} recent advisory reports.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('advisory-new'); }}
              className="bg-white hover:bg-[#F7F7F0] text-[#174B38] px-7 py-3.5 rounded-2xl font-bold text-sm transition shadow-xl transform hover:-translate-y-1 hover:scale-105 duration-300 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#2F7D50]" />
              <span>Create New Advisory</span>
            </button>
            <button
              onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('organic'); }}
              className="bg-white/15 backdrop-blur-md hover:bg-white/25 text-white border border-white/20 px-7 py-3.5 rounded-2xl font-bold text-sm transition shadow-md hover:shadow-xl transform hover:-translate-y-1 duration-300 flex items-center gap-2 cursor-pointer"
            >
              <Leaf className="w-4 h-4 text-[#D7E8A2]" />
              <span>Explore Organic Methods</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-black uppercase tracking-wider">Farm Size</span>
            <Wheat className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-3xl font-black text-[#174B38]">{farmProfile.size} <span className="text-sm font-bold text-[#66756B]">{farmProfile.sizeUnit}</span></p>
          <p className="text-xs text-[#66756B] font-semibold">Soil: {farmProfile.soilType}</p>
        </div>

        <div className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-black uppercase tracking-wider">Registered Crops</span>
            <Sprout className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-3xl font-black text-[#174B38]">{farmProfile.crops.length}</p>
          <p className="text-xs text-[#66756B] font-semibold truncate">{farmProfile.crops.join(', ')}</p>
        </div>

        <div className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-black uppercase tracking-wider">Advisory History</span>
            <ClipboardList className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-3xl font-black text-[#174B38]">{advisories.length}</p>
          <p className="text-xs text-[#66756B] font-semibold">Reports generated & saved</p>
        </div>

        <div className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#66756B]">
            <span className="text-xs font-black uppercase tracking-wider">Saved Library</span>
            <Bookmark className="w-5 h-5 text-[#2F7D50]" />
          </div>
          <p className="text-3xl font-black text-[#174B38]">{savedIds.length}</p>
          <p className="text-xs text-[#66756B] font-semibold">Bookmarked articles & guides</p>
        </div>
      </div>

      {/* Recent Advisories & Recommended Learning */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#174B38]">Recent Advisory Reports</h2>
            <button
              onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('history'); }}
              className="text-xs font-extrabold text-[#2F7D50] hover:underline flex items-center gap-1 cursor-pointer"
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
                  window.scrollTo({top:0, behavior:'smooth'});
                  setActiveAdvisory(adv);
                  setCurrentView('advisory-detail');
                }}
                className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl hover:border-[#2F7D50] transition cursor-pointer space-y-3 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-4 py-1 rounded-full bg-[#2F7D50]/15 text-[#2F7D50] text-xs font-extrabold shadow-sm">
                      {adv.crop} {adv.stage ? `• ${adv.stage}` : ''}
                    </span>
                    <span className="text-xs text-[#66756B] font-semibold">
                      {new Date(adv.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#66756B] group-hover:translate-x-1.5 transition" />
                </div>
                <p className="text-sm font-bold text-[#1D2B24] line-clamp-2">
                  {adv.symptoms}
                </p>
                <div className="p-4 rounded-2xl bg-[#F7F7F0] text-xs text-[#174B38] font-bold line-clamp-1 shadow-inner">
                  💡 {adv.analysis.summary}
                </div>
              </div>
            ))}

            {advisories.length === 0 && (
              <div className="card-3d bg-white/90 backdrop-blur-xl p-12 rounded-3xl border border-[#E4EAE4] text-center space-y-3 shadow-xl">
                <Bug className="w-12 h-12 text-[#66756B] mx-auto opacity-50" />
                <p className="text-sm font-bold text-[#1D2B24]">No advisory reports yet</p>
                <p className="text-xs text-[#66756B]">Submit your first crop issue to receive AI-powered guidance.</p>
                <button
                  onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('advisory-new'); }}
                  className="bg-gradient-to-r from-[#2F7D50] to-[#174B38] text-white px-6 py-3 rounded-2xl text-xs font-bold shadow-lg cursor-pointer"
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
              onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('organic'); }}
              className="text-xs font-extrabold text-[#2F7D50] hover:underline flex items-center gap-1 cursor-pointer"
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
                  window.scrollTo({top:0, behavior:'smooth'});
                  setSelectedOrganic(prac);
                  setCurrentView('organic');
                }}
                className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-[#E4EAE4] shadow-xl hover:border-[#2F7D50] transition cursor-pointer space-y-3 group"
              >
                <div className="relative h-36 rounded-2xl overflow-hidden shadow-inner mb-3">
                  <SafeImage src={prac.imageUrl} alt={prac.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#174B38] text-[11px] font-extrabold shadow-md">
                      {prac.category}
                    </span>
                  </div>
                </div>
                <h3 className="font-bold text-[#174B38] text-base group-hover:text-[#2F7D50] transition">{prac.title}</h3>
                <p className="text-xs text-[#66756B] line-clamp-2 leading-relaxed font-medium">{prac.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // --- Advisory New Flow View ---
  const renderAdvisoryNew = () => (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Pest & Crop Advisory Report</h1>
        <p className="text-sm text-[#66756B] font-medium">Describe your crop symptoms to receive structured AI guidance with non-chemical steps and responsible label advice.</p>
      </div>

      <form onSubmit={handleRunAdvisory} className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Select Crop</label>
            <select
              value={formCrop}
              onChange={(e) => setFormCrop(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner cursor-pointer"
            >
              {['Tomatoes', 'Wheat', 'Potatoes', 'Cabbage', 'Corn', 'Citrus', 'Peppers', 'Rice', 'Soybean', 'Cotton'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Crop Stage (Optional)</label>
            <select
              value={formStage}
              onChange={(e) => setFormStage(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner cursor-pointer"
            >
              {['Seedling', 'Vegetative Growth', 'Flowering', 'Fruiting', 'Pre-Harvest', 'Post-Harvest'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Describe Observed Symptoms / Issue *</label>
          <textarea
            rows={4}
            value={formSymptoms}
            onChange={(e) => setFormSymptoms(e.target.value)}
            placeholder="e.g., Yellowing leaves with brown spots on lower branches, whiteflies clustering under leaves, or stunted fruit development..."
            className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-medium text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Region / Location</label>
            <input
              type="text"
              value={formRegion}
              onChange={(e) => setFormRegion(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-medium text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Additional Notes (Optional)</label>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="e.g. Recent heavy rain or temperature spike"
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-medium text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#A7D7A8]/30 border border-[#A7D7A8]/60 flex items-start gap-3 shadow-inner">
          <Info className="w-5 h-5 text-[#174B38] shrink-0 mt-0.5" />
          <p className="text-xs text-[#174B38] leading-relaxed font-bold">
            AgriSage advisory prioritizes non-chemical preventative steps and organic IPM practices before recommending responsible pesticide applications.
          </p>
        </div>

        <button
          type="submit"
          disabled={isAnalyzing}
          className="w-full py-4.5 bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white font-black rounded-2xl shadow-xl transition flex items-center justify-center gap-2 text-base disabled:opacity-50 transform hover:-translate-y-0.5 cursor-pointer"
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
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in relative z-10">
        <div className="flex items-center justify-between">
          <button
            onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('dashboard'); }}
            className="text-xs font-bold text-[#2F7D50] hover:underline flex items-center gap-1 cursor-pointer"
          >
            ← Back to Dashboard
          </button>
          <span className="text-xs text-[#66756B] font-semibold">
            Report ID: {activeAdvisory.id} • {new Date(createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Report Header Card */}
        <div className="card-3d bg-white/90 backdrop-blur-xl p-8 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-4 py-1.5 rounded-full bg-[#174B38] text-[#A7D7A8] text-xs font-black shadow-md">
              {crop} {stage ? `• ${stage}` : ''}
            </span>
            {region && (
              <span className="px-4 py-1.5 rounded-full bg-[#F7F7F0] text-[#66756B] text-xs font-bold flex items-center gap-1.5 shadow-inner">
                <MapPin className="w-3.5 h-3.5" />
                {region}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#66756B]">Observed Symptoms</h2>
            <p className="text-base font-bold text-[#1D2B24] mt-1">{symptoms}</p>
          </div>
          <div className="p-5 rounded-2xl bg-[#2F7D50]/15 border border-[#2F7D50]/30 space-y-1 shadow-inner">
            <h3 className="text-xs font-black text-[#2F7D50] uppercase tracking-wider">Executive Summary</h3>
            <p className="text-sm font-bold text-[#1D2B24] leading-relaxed">{analysis.summary}</p>
          </div>
        </div>

        {/* Possible Causes */}
        <div className="card-3d bg-white/90 backdrop-blur-xl p-8 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-4">
          <h3 className="text-lg font-black text-[#174B38] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#B7791F]" />
            <span>Possible Causes (Diagnostic Possibilities)</span>
          </h3>
          <ul className="space-y-3">
            {analysis.possibleCauses.map((cause, idx) => (
              <li key={idx} className="flex items-start gap-3.5 text-sm text-[#1D2B24] font-medium">
                <span className="w-7 h-7 rounded-full bg-[#F7F7F0] border border-[#E4EAE4] text-[#174B38] font-black text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-inner">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{cause}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Non-Chemical & Preventive Steps */}
        <div className="card-3d bg-white/90 backdrop-blur-xl p-8 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-4">
          <h3 className="text-lg font-black text-[#174B38] flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[#2F7D50]" />
            <span>Non-Chemical & Cultural Prevention Steps</span>
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {analysis.nonChemicalSteps.map((step, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-2 shadow-inner">
                <div className="flex items-center gap-2 text-[#2F7D50] font-black text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Step {idx + 1}</span>
                </div>
                <p className="text-xs text-[#1D2B24] leading-relaxed font-medium">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pesticide Recommendations if any */}
        {analysis.pesticideRecommendations && analysis.pesticideRecommendations.length > 0 && (
          <div className="card-3d bg-white/90 backdrop-blur-xl p-8 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
            <h3 className="text-lg font-black text-[#174B38] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#174B38]" />
              <span>Responsible Pesticide Options & Safety Guidance</span>
            </h3>

            <div className="space-y-4">
              {analysis.pesticideRecommendations.map((p, idx) => (
                <div key={idx} className="p-6 rounded-2xl border border-[#E4EAE4] space-y-4 bg-[#F7F7F0]/80 shadow-inner">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-[#174B38] text-base">{p.name}</h4>
                    <span className="px-3.5 py-1 rounded-full bg-[#2F7D50]/15 text-[#2F7D50] text-xs font-black shadow-sm">
                      {p.type}
                    </span>
                  </div>
                  <p className="text-xs text-[#66756B] font-medium">📋 <strong className="text-[#1D2B24]">Label Status:</strong> {p.labelStatus}</p>
                  
                  <div className="grid sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-white border border-[#E4EAE4] shadow-sm">
                      <p className="text-[10px] text-[#66756B] uppercase font-black">Required PPE</p>
                      <p className="text-xs font-bold text-[#1D2B24] mt-1">{p.ppe.join(', ')}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-[#E4EAE4] shadow-sm">
                      <p className="text-[10px] text-[#66756B] uppercase font-black">Pre-Harvest Interval (PHI)</p>
                      <p className="text-xs font-bold text-[#1D2B24] mt-1">{p.phiDays} Days</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-[#E4EAE4] shadow-sm">
                      <p className="text-[10px] text-[#66756B] uppercase font-black">Re-Entry Interval (REI)</p>
                      <p className="text-xs font-bold text-[#1D2B24] mt-1">{p.reEntryHours} Hours</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Reminder Footer */}
        <div className="card-3d p-8 rounded-[3rem] bg-gradient-to-r from-[#174B38] to-[#2F7D50] text-white space-y-3 shadow-2xl">
          <div className="flex items-center gap-2 font-black text-[#D7E8A2]">
            <AlertTriangle className="w-5 h-5" />
            <span>Critical Safety Reminder</span>
          </div>
          <p className="text-xs text-[#A7D7A8] leading-relaxed font-medium">
            {analysis.safetyReminder}
          </p>
          <p className="text-[11px] text-white/70 pt-3 border-t border-white/15 font-medium">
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
      <div className="space-y-8 animate-fade-in relative z-10">
        <div>
          <h1 className="text-2xl font-black text-[#174B38]">Pesticide Guide & Responsible Use</h1>
          <p className="text-sm text-[#66756B] font-medium">Search verified pesticide active ingredients, safety ratings, PPE requirements, and Pre-Harvest Intervals.</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-4 w-5 h-5 text-[#66756B]" />
          <input
            type="text"
            value={pestSearch}
            onChange={(e) => setPestSearch(e.target.value)}
            placeholder="Search by product name, active ingredient, or crop..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/90 backdrop-blur-xl border border-[#E4EAE4] text-sm font-medium text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-lg"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredPests.map((pest) => (
            <div key={pest.id} className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="relative h-44 rounded-2xl overflow-hidden shadow-inner">
                  <SafeImage src={pest.imageUrl} alt={pest.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
                    <span className="text-white text-xs font-bold px-3 py-1 rounded-full bg-[#174B38]/90 backdrop-blur-md shadow-md">
                      {pest.verifiedStatus}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full bg-[#2F7D50]/15 text-[#2F7D50] text-xs font-black shadow-sm">
                    {pest.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black text-[#174B38]">{pest.name}</h3>
                  <p className="text-xs text-[#66756B] mt-0.5 font-medium">Active Ingredient: <strong className="text-[#1D2B24]">{pest.activeIngredient}</strong></p>
                </div>

                <p className="text-xs text-[#1D2B24] leading-relaxed font-medium">{pest.safetySummary}</p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-[#F7F7F0] border border-[#E4EAE4] shadow-inner">
                    <span className="text-[10px] uppercase font-black text-[#66756B]">PHI Interval</span>
                    <p className="text-xs font-black text-[#174B38] mt-0.5">{pest.phiDays} Days</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F7F0] border border-[#E4EAE4] shadow-inner">
                    <span className="text-[10px] uppercase font-black text-[#66756B]">Re-Entry Interval</span>
                    <p className="text-xs font-black text-[#174B38] mt-0.5">{pest.reEntryHours} Hours</p>
                  </div>
                </div>

                <div className="text-[11px] text-[#66756B] font-medium">
                  <strong className="text-[#1D2B24]">Approved Crops:</strong> {pest.approvedCrops.join(', ')}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs font-semibold">
                <span className="text-[#66756B]">Source: {pest.source}</span>
                <span className="text-[#2F7D50] font-bold">Checked: {pest.verificationDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // --- Organic Farming Hub View ---
  const renderOrganic = () => (
    <div className="space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Organic Farming & Soil Health Hub</h1>
        <p className="text-sm text-[#66756B] font-medium">Explore practical sustainable methods, composting techniques, crop rotation families, and biological pest management.</p>
      </div>

      {selectedOrganic ? (
        <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
          <button
            onClick={() => setSelectedOrganic(null)}
            className="text-xs font-bold text-[#2F7D50] hover:underline cursor-pointer"
          >
            ← Back to All Organic Practices
          </button>

          <div className="relative h-64 rounded-3xl overflow-hidden shadow-2xl">
            <SafeImage src={selectedOrganic.imageUrl} alt={selectedOrganic.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1 rounded-full bg-white text-[#174B38] text-xs font-black shadow-lg">
                    {selectedOrganic.category}
                  </span>
                  <span className="text-xs text-white font-bold">{selectedOrganic.readTime}</span>
                </div>
                <h1 className="text-2xl lg:text-3xl font-black text-white">{selectedOrganic.title}</h1>
              </div>
            </div>
          </div>

          <p className="text-sm text-[#66756B] italic font-semibold">{selectedOrganic.summary}</p>

          <div className="prose prose-sm max-w-none text-[#1D2B24] leading-relaxed whitespace-pre-line border-t border-[#E4EAE4] pt-6 font-medium">
            {selectedOrganic.content}
          </div>

          <div className="pt-6 border-t border-[#E4EAE4] flex justify-between items-center">
            <button
              onClick={() => toggleBookmark(selectedOrganic.id)}
              className="flex items-center gap-2 text-xs font-black text-[#2F7D50] hover:underline bg-[#2F7D50]/15 px-5 py-3 rounded-2xl transition shadow-sm cursor-pointer"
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
              onClick={() => {
                window.scrollTo({top:0, behavior:'smooth'});
                setSelectedOrganic(prac);
              }}
              className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition cursor-pointer space-y-4 flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="relative h-44 rounded-2xl overflow-hidden shadow-inner">
                  <SafeImage src={prac.imageUrl} alt={prac.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#174B38] text-xs font-black shadow-md">
                      {prac.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#66756B] font-semibold">{prac.readTime}</span>
                  <span className="text-xs font-black text-[#174B38] bg-[#D7E8A2]/60 px-3.5 py-1 rounded-full shadow-inner">
                    {prac.level}
                  </span>
                </div>
                <h3 className="text-lg font-black text-[#174B38] group-hover:text-[#2F7D50] transition">{prac.title}</h3>
                <p className="text-xs text-[#66756B] leading-relaxed line-clamp-3 font-medium">{prac.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs font-bold">
                <span className="text-[#174B38]">Sustainable Method</span>
                <span className="text-[#2F7D50] font-black flex items-center gap-1">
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
    <div className="space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Knowledge Hub & Articles</h1>
        <p className="text-sm text-[#66756B] font-medium">Expert agronomic articles, pathological guides, and research-backed farming tutorials.</p>
      </div>

      {selectedArticle ? (
        <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
          <button
            onClick={() => setSelectedArticle(null)}
            className="text-xs font-bold text-[#2F7D50] hover:underline cursor-pointer"
          >
            ← Back to All Articles
          </button>
          
          <div className="relative h-64 rounded-3xl overflow-hidden shadow-2xl">
            <SafeImage src={selectedArticle.imageUrl} alt={selectedArticle.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-6">
              <div className="space-y-2">
                <span className="px-3.5 py-1 rounded-full bg-white text-[#174B38] text-xs font-black shadow-lg">
                  {selectedArticle.category}
                </span>
                <h1 className="text-2xl lg:text-3xl font-black text-white">{selectedArticle.title}</h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#66756B] font-bold">
            <span>By {selectedArticle.author}</span>
            <span>•</span>
            <span>Published: {selectedArticle.date}</span>
            <span>•</span>
            <span>{selectedArticle.readTime}</span>
          </div>

          <div className="prose prose-sm max-w-none text-[#1D2B24] leading-relaxed whitespace-pre-line border-t border-[#E4EAE4] pt-6 font-medium">
            {selectedArticle.content}
          </div>

          <div className="pt-6 border-t border-[#E4EAE4] flex justify-between items-center">
            <button
              onClick={() => toggleBookmark(selectedArticle.id)}
              className="flex items-center gap-2 text-xs font-black text-[#2F7D50] hover:underline bg-[#2F7D50]/15 px-5 py-3 rounded-2xl transition shadow-sm cursor-pointer"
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
              onClick={() => {
                window.scrollTo({top:0, behavior:'smooth'});
                setSelectedArticle(art);
              }}
              className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition cursor-pointer space-y-4 flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="relative h-44 rounded-2xl overflow-hidden shadow-inner">
                  <SafeImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#174B38] text-xs font-black shadow-md">
                      {art.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#66756B] font-semibold">
                  <span>{art.readTime}</span>
                  <span>{art.date}</span>
                </div>
                <h3 className="text-base font-black text-[#174B38] group-hover:text-[#2F7D50] transition">{art.title}</h3>
                <p className="text-xs text-[#66756B] leading-relaxed line-clamp-3 font-medium">{art.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#E4EAE4] flex items-center justify-between text-xs font-bold text-[#66756B]">
                <span>{art.author}</span>
                <span className="text-[#2F7D50] font-black">Read Article →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // --- My Farm Profile View ---
  const renderFarm = () => (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">My Farm Profile</h1>
        <p className="text-sm text-[#66756B] font-medium">Manage your farm location, crops, soil type, and preferred units used by the advisory engine.</p>
      </div>

      <form onSubmit={handleSaveFarm} className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Farm / Enterprise Name</label>
          <input
            type="text"
            value={farmProfile.name}
            onChange={(e) => setFarmProfile({ ...farmProfile, name: e.target.value })}
            className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Region / Zone</label>
            <input
              type="text"
              value={farmProfile.region}
              onChange={(e) => setFarmProfile({ ...farmProfile, region: e.target.value })}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Soil Type</label>
            <select
              value={farmProfile.soilType}
              onChange={(e) => setFarmProfile({ ...farmProfile, soilType: e.target.value })}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner cursor-pointer"
            >
              {['Loamy Silt', 'Sandy Loam', 'Clay Loam', 'Alluvial', 'Black Soil', 'Red Laterite'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Farm Size</label>
            <input
              type="text"
              value={farmProfile.size}
              onChange={(e) => setFarmProfile({ ...farmProfile, size: e.target.value })}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Unit</label>
            <select
              value={farmProfile.sizeUnit}
              onChange={(e) => setFarmProfile({ ...farmProfile, sizeUnit: e.target.value as any })}
              className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner cursor-pointer"
            >
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-[#1D2B24]">Primary Crops (comma separated)</label>
          <input
            type="text"
            value={farmProfile.crops.join(', ')}
            onChange={(e) => setFarmProfile({ ...farmProfile, crops: e.target.value.split(',').map(c => c.trim()).filter(Boolean) })}
            className="w-full px-4 py-4 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] focus:outline-none focus:border-[#2F7D50] shadow-inner"
          />
        </div>

        <button
          type="submit"
          className="w-full py-4.5 bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white font-black rounded-2xl shadow-xl transition flex items-center justify-center gap-2 text-base cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5 text-[#D7E8A2]" />
          <span>Save Farm Profile</span>
        </button>
      </form>
    </div>
  );

  // --- History View ---
  const renderHistory = () => (
    <div className="space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Advisory History</h1>
        <p className="text-sm text-[#66756B] font-medium">Review all previous crop advisory reports and recommendations generated for your farm.</p>
      </div>

      <div className="space-y-4">
        {advisories.map((adv) => (
          <div
            key={adv.id}
            onClick={() => {
              window.scrollTo({top:0, behavior:'smooth'});
              setActiveAdvisory(adv);
              setCurrentView('advisory-detail');
            }}
            className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition cursor-pointer space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 rounded-full bg-[#174B38] text-[#A7D7A8] text-xs font-black shadow-md">
                  {adv.crop} {adv.stage ? `• ${adv.stage}` : ''}
                </span>
                <span className="text-xs text-[#66756B] font-semibold">
                  {new Date(adv.createdAt).toLocaleDateString()}
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#66756B] group-hover:translate-x-1.5 transition" />
            </div>
            <p className="text-sm font-bold text-[#1D2B24]">
              {adv.symptoms}
            </p>
            <div className="p-4 rounded-2xl bg-[#F7F7F0] text-xs text-[#174B38] font-bold shadow-inner">
              💡 {adv.analysis.summary}
            </div>
          </div>
        ))}

        {advisories.length === 0 && (
          <div className="card-3d bg-white/90 backdrop-blur-xl p-12 rounded-[3rem] border border-[#E4EAE4] text-center space-y-3 shadow-2xl">
            <History className="w-12 h-12 text-[#66756B] mx-auto opacity-50" />
            <p className="text-base font-bold text-[#1D2B24]">No advisory history found</p>
            <button
              onClick={() => { window.scrollTo({top:0, behavior:'smooth'}); setCurrentView('advisory-new'); }}
              className="bg-gradient-to-r from-[#2F7D50] to-[#174B38] text-white px-6 py-3 rounded-2xl text-xs font-bold shadow-xl cursor-pointer"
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
      <div className="space-y-8 animate-fade-in relative z-10">
        <div>
          <h1 className="text-2xl font-black text-[#174B38]">Saved Library</h1>
          <p className="text-sm text-[#66756B] font-medium">Access your bookmarked organic practices and knowledge articles.</p>
        </div>

        {savedPractices.length === 0 && savedArts.length === 0 ? (
          <div className="card-3d bg-white/90 backdrop-blur-xl p-12 rounded-[3rem] border border-[#E4EAE4] text-center space-y-3 shadow-2xl">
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
                        window.scrollTo({top:0, behavior:'smooth'});
                        setSelectedOrganic(prac);
                        setCurrentView('organic');
                      }}
                      className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition cursor-pointer space-y-3"
                    >
                      <span className="px-3.5 py-1 rounded-full bg-[#2F7D50]/15 text-[#2F7D50] text-xs font-black shadow-sm">
                        {prac.category}
                      </span>
                      <h3 className="font-bold text-[#174B38]">{prac.title}</h3>
                      <p className="text-xs text-[#66756B] line-clamp-2 font-medium">{prac.summary}</p>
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
                        window.scrollTo({top:0, behavior:'smooth'});
                        setSelectedArticle(art);
                        setCurrentView('knowledge');
                      }}
                      className="card-3d bg-white/90 backdrop-blur-xl p-6 rounded-[3rem] border border-[#E4EAE4] shadow-2xl hover:border-[#2F7D50] transition cursor-pointer space-y-3"
                    >
                      <span className="px-3.5 py-1 rounded-full bg-[#174B38]/15 text-[#174B38] text-xs font-black shadow-sm">
                        {art.category}
                      </span>
                      <h3 className="font-bold text-[#174B38]">{art.title}</h3>
                      <p className="text-xs text-[#66756B] line-clamp-2 font-medium">{art.summary}</p>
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
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Settings & Preferences</h1>
        <p className="text-sm text-[#66756B] font-medium">Manage notifications, language, and system preferences.</p>
      </div>

      <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-6 border-b border-[#E4EAE4]">
          <div>
            <h3 className="font-bold text-[#1D2B24] text-base">Advisory Alert Notifications</h3>
            <p className="text-xs text-[#66756B] font-medium">Receive weather and pest alert updates for your zone.</p>
          </div>
          <input type="checkbox" defaultChecked className="w-5 h-5 accent-[#2F7D50] rounded cursor-pointer" />
        </div>

        <div className="flex items-center justify-between pb-6 border-b border-[#E4EAE4]">
          <div>
            <h3 className="font-bold text-[#1D2B24] text-base">Preferred Language</h3>
            <p className="text-xs text-[#66756B] font-medium">Select your primary reading language.</p>
          </div>
          <select className="px-4 py-2.5 rounded-xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold text-[#1D2B24] shadow-inner cursor-pointer">
            <option>English</option>
            <option>Español (Coming soon)</option>
            <option>Français (Coming soon)</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#B94343] text-base">Clear Local Data</h3>
            <p className="text-xs text-[#66756B] font-medium">Reset saved advisories and farm profile.</p>
          </div>
          <button
            onClick={() => {
              localStorage.clear();
              setAdvisories([]);
              showToast('Local storage cleared successfully.');
              setCurrentView('landing');
              setIsLoggedIn(false);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#B94343]/15 text-[#B94343] text-xs font-black hover:bg-[#B94343]/25 transition shadow-sm cursor-pointer"
          >
            Clear Data
          </button>
        </div>
      </div>
    </div>
  );

  // --- Privacy Policy Page ---
  const renderPrivacy = () => (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in py-6 relative z-10">
      <div className="space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-[#174B38]/15 text-[#174B38] text-xs font-black shadow-sm">Legal & Compliance</span>
        <h1 className="text-3xl font-black text-[#174B38]">Privacy Policy</h1>
        <p className="text-xs text-[#66756B] font-semibold">Last updated: February 2026</p>
      </div>

      <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6 text-sm text-[#1D2B24] leading-relaxed font-medium">
        <h3 className="text-lg font-black text-[#174B38]">1. Information We Collect</h3>
        <p>
          At AgriSage, we respect your privacy and protect farm data. We collect information you provide directly such as farm profile details (region, farm size, crops grown), advisory request symptoms, and preferences.
        </p>

        <h3 className="text-lg font-black text-[#174B38]">2. How We Use Information</h3>
        <p>
          Data provided is used solely to generate relevant agronomic recommendations, connect with verified pesticide safety databases, and provide personalized organic farming insights. We never sell or share private farm data with third-party commercial advertisers.
        </p>

        <h3 className="text-lg font-black text-[#174B38]">3. Data Security</h3>
        <p>
          We employ industry-standard encryption and secure local storage / server protocols to protect your records. You retain full control to clear your data anytime via settings.
        </p>
      </div>
    </div>
  );

  // --- Terms of Service Page ---
  const renderTerms = () => (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in py-6 relative z-10">
      <div className="space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-[#174B38]/15 text-[#174B38] text-xs font-black shadow-sm">Legal & Compliance</span>
        <h1 className="text-3xl font-black text-[#174B38]">Terms of Service</h1>
        <p className="text-xs text-[#66756B] font-semibold">Last updated: February 2026</p>
      </div>

      <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6 text-sm text-[#1D2B24] leading-relaxed font-medium">
        <h3 className="text-lg font-black text-[#174B38]">1. Acceptance of Terms</h3>
        <p>
          By accessing and using AgriSage, you agree to comply with these terms and applicable agricultural safety and pesticide handling regulations.
        </p>

        <h3 className="text-lg font-black text-[#174B38]">2. Advisory Disclaimer</h3>
        <p>
          AgriSage is an educational decision-support tool. It does not replace official product labels, safety data sheets, or qualified local agricultural extension officers. Users are solely responsible for verifying local pesticide registration and compliance before application.
        </p>

        <h3 className="text-lg font-black text-[#174B38]">3. Intellectual Property</h3>
        <p>
          All AgriSage branding, interface design, algorithms, and content are protected by copyright and intellectual property laws.
        </p>
      </div>
    </div>
  );

  // --- About Us Page ---
  const renderAbout = () => (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in py-6 relative z-10">
      <div className="space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-[#174B38]/15 text-[#174B38] text-xs font-black shadow-sm">Our Mission</span>
        <h1 className="text-3xl font-black text-[#174B38]">About AgriSage</h1>
        <p className="text-base text-[#66756B] font-semibold">Grow smarter. Protect better.</p>
      </div>

      <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-12 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6 text-sm text-[#1D2B24] leading-relaxed font-medium">
        <p className="text-base font-black text-[#174B38]">
          AgriSage bridges the gap between complex agricultural science and everyday farming practicality.
        </p>
        <p>
          Founded by agronomists and technologists, AgriSage provides transparent, label-first pesticide guidance, integrated pest management (IPM) strategies, and sustainable organic farming education to foster resilient ecosystems and high-yield harvests.
        </p>
        <div className="grid sm:grid-cols-3 gap-6 pt-4">
          <div className="p-6 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-2 shadow-inner">
            <ShieldCheck className="w-6 h-6 text-[#2F7D50]" />
            <h4 className="font-black text-[#174B38]">Safety First</h4>
            <p className="text-xs text-[#66756B] font-medium">Label-compliant PPE, PHI, and REI checks.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-2 shadow-inner">
            <Leaf className="w-6 h-6 text-[#2F7D50]" />
            <h4 className="font-black text-[#174B38]">Organic Focus</h4>
            <p className="text-xs text-[#66756B] font-medium">OMRI-aligned soil health and composting.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-2 shadow-inner">
            <Sparkles className="w-6 h-6 text-[#2F7D50]" />
            <h4 className="font-black text-[#174B38]">AI Guidance</h4>
            <p className="text-xs text-[#66756B] font-medium">Instant diagnostic symptom analysis.</p>
          </div>
        </div>
      </div>
    </div>
  );

  // --- Contact & Agricultural Support Page ---
  const renderContact = () => (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in py-6 relative z-10">
      <div>
        <h1 className="text-2xl font-black text-[#174B38]">Contact Agricultural Support</h1>
        <p className="text-sm text-[#66756B] font-medium">Get in touch with our agronomy team or local extension support.</p>
      </div>

      <div className="card-3d bg-white/90 backdrop-blur-xl p-8 sm:p-10 rounded-[3rem] border border-[#E4EAE4] shadow-2xl space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-3 shadow-inner">
            <Mail className="w-6 h-6 text-[#2F7D50]" />
            <h3 className="font-black text-[#174B38]">Email Support</h3>
            <p className="text-xs text-[#66756B] font-bold">advisory@agrisage.farm</p>
            <p className="text-[11px] text-[#66756B] font-medium">Average response: 4-6 hours</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F7F7F0] border border-[#E4EAE4] space-y-3 shadow-inner">
            <Phone className="w-6 h-6 text-[#2F7D50]" />
            <h3 className="font-black text-[#174B38]">Extension Hotline</h3>
            <p className="text-xs text-[#66756B] font-bold">1-800-AGRI-SAGE</p>
            <p className="text-[11px] text-[#66756B] font-medium">Mon-Sat: 8:00 AM - 6:00 PM</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); showToast('Support message sent successfully!'); }} className="space-y-4 pt-4 border-t border-[#E4EAE4]">
          <h3 className="text-base font-black text-[#174B38]">Send an Inquiry</h3>
          <div className="space-y-2">
            <label className="text-xs font-black text-[#1D2B24]">Your Name</label>
            <input type="text" placeholder="Farmer / Advisor Name" className="w-full px-4 py-3.5 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-semibold shadow-inner" required />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-[#1D2B24]">Message / Question</label>
            <textarea rows={4} placeholder="Describe your technical inquiry or feedback..." className="w-full px-4 py-3.5 rounded-2xl border border-[#E4EAE4] bg-[#F7F7F0] text-sm font-medium shadow-inner" required />
          </div>
          <button type="submit" className="w-full py-4 bg-gradient-to-r from-[#2F7D50] to-[#174B38] hover:from-[#174B38] hover:to-[#2F7D50] text-white font-black rounded-2xl shadow-xl transition cursor-pointer">
            Submit Inquiry
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F0] text-[#1D2B24] font-sans antialiased selection:bg-[#2F7D50] selection:text-white flex flex-col justify-between relative overflow-x-hidden">
      {/* 3D Scrollable Background Gradient Orbs & Floating Leaf Effect */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-br from-[#A7D7A8]/35 to-[#2F7D50]/20 blur-[120px] animate-float-1"></div>
        <div className="absolute top-[35%] right-[-15%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-[#D7E8A2]/30 to-[#174B38]/15 blur-[140px] animate-float-2"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-[#2F7D50]/20 to-[#A7D7A8]/30 blur-[130px] animate-pulse-glow"></div>

        {/* Drifting 3D Leaf Particles */}
        <div className="absolute top-10 left-[10%] text-[#2F7D50]/25 animate-drift-1">
          <Leaf className="w-12 h-12 transform rotate-45" />
        </div>
        <div className="absolute top-20 right-[15%] text-[#A7D7A8]/30 animate-drift-2">
          <Sprout className="w-10 h-10 transform -rotate-12" />
        </div>
        <div className="absolute top-[50%] left-[5%] text-[#2F7D50]/20 animate-drift-2" style={{ animationDelay: '3s' }}>
          <Leaf className="w-14 h-14 transform -rotate-45" />
        </div>
        <div className="absolute top-[70%] right-[10%] text-[#2F7D50]/25 animate-drift-1" style={{ animationDelay: '5s' }}>
          <Sprout className="w-12 h-12 transform rotate-12" />
        </div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen justify-between">
        <div>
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
              {currentView === 'privacy' && renderPrivacy()}
              {currentView === 'terms' && renderTerms()}
              {currentView === 'about' && renderAbout()}
              {currentView === 'contact' && renderContact()}
            </main>
          </div>
        </div>

        {renderFooter()}
      </div>
    </div>
  );
}
