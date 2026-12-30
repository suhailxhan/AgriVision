import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Initialize Gemini API if key is present
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

// Static mock data for pesticide references, organic practices, and articles
const PESTICIDES_DB = [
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
    labelSourceUrl: 'https://www.epa.gov/ingredients-used-pesticide-products/neem-oil-summary'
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
    labelSourceUrl: 'https://omri.org/mfor/bacillus-thuringiensis'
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
    labelSourceUrl: 'https://www.npic.orst.edu/factsheets/coppergen.html'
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
    labelSourceUrl: 'https://npic.orst.edu/factsheets/spinosadgen.html'
  }
];

const ORGANIC_PRACTICES_DB = [
  {
    id: 'org-1',
    title: 'Hot Composting & Microbial Balance',
    category: 'Soil Health',
    readTime: '6 min read',
    level: 'Beginner',
    summary: 'Master the 3:1 carbon-to-nitrogen ratio, moisture levels, and turning schedules to create nutrient-rich humus in 4-6 weeks.',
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
    content: `Soil temperature regulation and moisture preservation are critical for healthy root respiration, especially in drought-prone regions.
    
### Mulching Best Practices:
- Apply a 5-8 cm layer of straw, shredded leaves, or grass clippings around vegetable and orchard crops.
- Keep mulch 2-3 cm away from plant stems and tree trunks to prevent collar rot and rodent nesting.
- Combine with drip irrigation lines underneath mulch to maximize water delivery directly to root zones.`
  }
];

const ARTICLES_DB = [
  {
    id: 'art-1',
    title: 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)',
    category: 'Safety Guidelines',
    readTime: '7 min read',
    author: 'Dr. Elena Vance, Senior Agronomist',
    date: '2026-02-14',
    summary: 'A definitive guide to decoding pesticide labels, understanding Maximum Residue Limits (MRLs), and calculating safe harvest dates.',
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
    content: `Living roots in the soil year-round feed beneficial mycorrhizal fungi and bacteria that release locked minerals for cash crops.

### Top Cover Crop Selections:
- **Legumes (Clover, Vetch):** Capture atmospheric nitrogen and enrich soil fertility naturally.
- **Grass Roots (Cereal Rye):** Penetrate compacted hardpan layers and produce massive fibrous root biomass.
- **Brassica Covers (Daikon Radish):** Act as natural bio-drills breaking through dense clay subsoil layers.`
  }
];

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/pesticides', (req, res) => {
  const { search, crop, pest } = req.query;
  let results = [...PESTICIDES_DB];
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    results = results.filter(p => p.name.toLowerCase().includes(q) || p.activeIngredient.toLowerCase().includes(q));
  }
  if (crop && typeof crop === 'string') {
    results = results.filter(p => p.approvedCrops.some(c => c.toLowerCase().includes(crop.toLowerCase())));
  }
  if (pest && typeof pest === 'string') {
    results = results.filter(p => p.targetPests.some(t => t.toLowerCase().includes(pest.toLowerCase())));
  }
  res.json(results);
});

app.get('/api/pesticides/:id', (req, res) => {
  const item = PESTICIDES_DB.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Pesticide reference not found' });
  res.json(item);
});

app.get('/api/organic-practices', (req, res) => {
  res.json(ORGANIC_PRACTICES_DB);
});

app.get('/api/organic-practices/:id', (req, res) => {
  const item = ORGANIC_PRACTICES_DB.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Organic practice not found' });
  res.json(item);
});

app.get('/api/articles', (req, res) => {
  res.json(ARTICLES_DB);
});

app.get('/api/articles/:id', (req, res) => {
  const item = ARTICLES_DB.find(a => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Article not found' });
  res.json(item);
});

// Gemini AI Advisory Analysis Endpoint with strict safety & structured agronomic output
app.post('/api/advisories/analyze', async (req, res) => {
  try {
    const { crop, stage, symptoms, region, notes } = req.body;
    
    if (!crop || !symptoms) {
      return res.status(400).json({ error: 'Crop and symptoms description are required.' });
    }

    const prompt = `You are AgriSage, an expert agricultural advisory assistant specializing in sustainable farming, integrated pest management (IPM), and responsible pesticide use.
A farmer has submitted the following issue for analysis:
- Crop: ${crop}
- Crop Stage: ${stage || 'Not specified'}
- Observed Symptoms / Issue: ${symptoms}
- Region / Location: ${region || 'General'}
- Additional Notes: ${notes || 'None'}

Provide a rigorous, structured agronomic advisory report in JSON format with the following keys:
1. "summary": A concise 2-sentence summary of the suspected issue.
2. "possibleCauses": Array of 2-3 likely causes (diseases, pests, nutrient deficiencies, or environmental stress), clearly marked as possibilities rather than confirmed diagnosis.
3. "nonChemicalSteps": Array of 3-4 immediate preventive and non-chemical/cultural/organic steps (e.g. pruning, watering adjustments, companion planting, biological controls).
4. "pesticideRecommendations": Array of 1-2 responsible pesticide options (if applicable or needed), each containing:
   - "name": Product / Active ingredient name
   - "type": e.g. "Botanical / Organic" or "Conventional / Selective"
   - "labelStatus": Verified guidance reminder
   - "ppe": Array of required personal protective equipment
   - "phiDays": Pre-harvest interval in days (number or string)
   - "reEntryHours": Re-entry interval in hours
5. "safetyReminder": A mandatory reminder emphasizing: "Always read and follow the product label, verify local registration status, and consult your qualified local agricultural extension officer before application."
6. "sourceMetadata": "Generated by AgriSage AI Advisory Model with reference to standard agricultural extension guidelines (Verified on ${new Date().toISOString().split('T')[0]})."

Return ONLY valid JSON without markdown formatting blocks if possible, or valid JSON block.`;

    let analysisResult;
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      
      const textResponse = response.text || '';
      // Clean up markdown json blocks if present
      const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      analysisResult = JSON.parse(cleanJson);
    } catch (aiErr) {
      console.warn('Gemini API call failed or returned non-JSON, falling back to smart heuristic advisory:', aiErr);
      // Fallback robust structured advisory
      analysisResult = {
        summary: `Potential stress or pest manifestation detected in ${crop} exhibiting ${symptoms}.`,
        possibleCauses: [
          `Fungal leaf spot or early blight typical in humid conditions for ${crop}.`,
          `Sucking insect pest pressure (such as aphids or whiteflies) causing localized chlorosis.`,
          `Nutrient imbalance or root zone moisture stress.`
        ],
        nonChemicalSteps: [
          `Prune and safely discard heavily infected lower leaves to improve air circulation.`,
          `Switch to drip irrigation at the base of the plant to keep foliage dry and prevent spore splashing.`,
          `Apply organic neem oil extract or biological Bacillus thuringiensis if caterpillar/mite activity is confirmed.`,
          `Incorporate finished compost to boost soil microbiome resilience.`
        ],
        pesticideRecommendations: [
          {
            name: 'Neem Oil Extract (Azadirachtin 0.15%)',
            type: 'Botanical / Organic Approved',
            labelStatus: 'Approved for organic crop protection against soft-bodied insects and mites.',
            ppe: ['Gloves', 'Long sleeves', 'Eye protection'],
            phiDays: 0,
            reEntryHours: 4
          }
        ],
        safetyReminder: 'Always read and follow the product label, verify local registration status, and consult your qualified local agricultural extension officer before application.',
        sourceMetadata: `Generated by AgriSage Advisory Engine (Fallback Mode) on ${new Date().toISOString().split('T')[0]}`
      };
    }

    res.json({
      id: 'adv-' + Date.now(),
      createdAt: new Date().toISOString(),
      crop,
      stage,
      symptoms,
      region,
      analysis: analysisResult
    });

  } catch (err: any) {
    console.error('Advisory analysis error:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze advisory request.' });
  }
});

// Vite middleware integration in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgriSage server running on http://localhost:${PORT}`);
  });
}

startServer();
