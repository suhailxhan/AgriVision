import type {
  ArticleItem,
  DemoAccountSeed,
  OrganicPractice,
  PesticideItem,
} from '../types.ts';

export const PESTICIDES_SEED: PesticideItem[] = [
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
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'pest-2',
    name: 'Bacillus thuringiensis (Bt subsp. kurstaki)',
    category: 'Biological Microbial',
    verifiedStatus: 'Certified Organic Compatible',
    activeIngredient: 'Bacillus thuringiensis proteins',
    approvedCrops: ['Brassicas', 'Cabbage', 'Corn', 'Fruit Trees', 'Tomatoes'],
    targetPests: ['Caterpillars', 'Loopers', 'Diamondback Moth', 'Tomato Hornworm'],
    registrationNumber: 'REG-BIO-2023-412',
    source: 'OMRI Listed Database',
    verificationDate: '2026-02-10',
    safetySummary: 'Targeted microbial pesticide affecting only leaf-chewing lepidopteran larvae. Non-toxic to humans, birds, and mammals.',
    ppe: ['Dust mask / N95', 'Gloves', 'Eye protection'],
    phiDays: 0,
    reEntryHours: 4,
    labelSourceUrl: 'https://omri.org/mfor/bacillus-thuringiensis',
    imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800',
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
    imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800',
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
    imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'pest-5',
    name: 'Wettable Sulfur 80% WDG',
    category: 'Mineral Fungicide / Miticide',
    verifiedStatus: 'Verified Organic (restrictions apply)',
    activeIngredient: 'Elemental Sulfur',
    approvedCrops: ['Grapes', 'Apples', 'Peppers', 'Strawberries', 'Squash'],
    targetPests: ['Powdery Mildew', 'Rust', 'Spider Mites'],
    registrationNumber: 'REG-MIN-2024-517',
    source: 'Regional Organic Certification Board',
    verificationDate: '2026-02-22',
    safetySummary: 'Can cause leaf scorch above 32°C or within 30 days of petroleum oil applications. Always check temperature and spray history before applying.',
    ppe: ['Goggles', 'Long sleeves', 'Gloves', 'Particulate mask'],
    phiDays: 1,
    reEntryHours: 24,
    labelSourceUrl: 'https://npic.orst.edu/factsheets/sulfurgen.html',
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'pest-6',
    name: 'Potassium Salts of Fatty Acids (Insecticidal Soap)',
    category: 'Contact Botanical Soap',
    verifiedStatus: 'OMRI Listed Organic',
    activeIngredient: 'Potassium salts of fatty acids',
    approvedCrops: ['Tomatoes', 'Leafy Greens', 'Peppers', 'Herbs', 'Berries'],
    targetPests: ['Aphids', 'Mealybugs', 'Whiteflies', 'Scale Crawlers'],
    registrationNumber: 'REG-BIO-2025-219',
    source: 'OMRI Listed Database',
    verificationDate: '2026-03-10',
    safetySummary: 'Contact-only low-residue control for soft-bodied pests. Test on a few leaves first to check for phytotoxicity on sensitive cultivars.',
    ppe: ['Gloves', 'Eye protection'],
    phiDays: 0,
    reEntryHours: 12,
    labelSourceUrl: 'https://npic.orst.edu/factsheets/inssoaps.html',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
  },
];

export const ORGANIC_PRACTICES_SEED: OrganicPractice[] = [
  {
    id: 'org-1',
    title: 'Hot Composting & Microbial Balance',
    category: 'Soil Health',
    readTime: '6 min read',
    level: 'Beginner',
    summary: 'Master the carbon-to-nitrogen ratio, moisture levels, and turning schedules to create nutrient-rich humus in 4–6 weeks.',
    imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800',
    content: `Composting transforms farm crop residues, manure, and green waste into rich organic humus that boosts soil microbial diversity, water retention, and nutrient availability.

### Key Principles:
1. **Carbon to Nitrogen (C:N) Ratio:** Aim for roughly 30 parts brown matter (carbon-rich straw, dry leaves, shredded cardboard) to 1 part green matter (nitrogen-rich fresh grass clippings, green foliage, vegetable scraps).
2. **Moisture & Aeration:** Maintain moisture levels like a wrung-out sponge (40–60%). Turn every 5–7 days during the active thermophilic phase (55–65°C) to destroy weed seeds and pathogens.
3. **Application:** Incorporate finished dark crumbly compost into the top 5–10 cm of soil before planting or use as a top-dress root zone mulch.`,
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
- **Year 1: Legumes (Beans, Peas):** Fix atmospheric nitrogen into soil nodules, reducing synthetic fertilizer dependence.
- **Year 2: Brassicas (Cabbage, Broccoli, Kale):** Heavy feeders benefiting from fixed nitrogen; follow with deep-rooted tillage breakers.
- **Year 3: Solanaceae & Cucurbits (Tomatoes, Peppers, Squash):** Fruiting crops requiring balanced phosphorus and potassium.
- **Year 4: Root Crops & Alliums (Carrots, Onions, Garlic):** Clean up residual organic matter and deter soil-dwelling larvae.`,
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
- **Companion Planting:** Interplant aromatic herbs (basil, marigolds, dill, coriander) among vulnerable vegetable rows to confuse pests and attract predators.
- **Pest Scouting:** Inspect undersides of leaves weekly using a magnifying hand lens before damage exceeds local action thresholds.
- **Mechanical Barriers:** Use floating row covers on young brassicas and cucurbits to block flea beetles and cabbage moths.`,
  },
  {
    id: 'org-4',
    title: 'Advanced Mulching & Water Conservation',
    category: 'Water Management',
    readTime: '5 min read',
    level: 'Beginner',
    summary: 'Reduce soil evaporation and suppress weed germination using organic straw, leaf mulch, or living cover crops.',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
    content: `Soil temperature regulation and moisture preservation are critical for healthy root respiration, especially in drought-prone regions.

### Mulching Best Practices:
- Apply a 5–8 cm layer of straw, shredded leaves, or grass clippings around vegetable and orchard crops.
- Keep mulch 2–3 cm away from plant stems and tree trunks to prevent collar rot and rodent nesting.
- Combine with drip irrigation lines underneath mulch to deliver water directly to root zones.`,
  },
  {
    id: 'org-5',
    title: 'Soil Testing & Natural pH Balancing',
    category: 'Soil Health',
    readTime: '7 min read',
    level: 'Intermediate',
    summary: 'Interpret soil lab reports for NPK, organic matter, and pH before applying lime, sulfur, or compost amendments.',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
    content: `Most nutrient lockouts trace back to soil pH falling outside a crop's preferred range (usually 6.0–7.0 for mixed vegetables).

### Practical Steps:
- Collect 10–15 soil cores across a field block at 15 cm depth and mix in a clean bucket before bagging.
- Test before applying amendments so you never over-apply lime or phosphorus.
- Track soil organic matter year over year—each 1% gain measurably improves drought resilience.`,
  },
  {
    id: 'org-6',
    title: 'Integrated Pest Management (IPM) Field Scouting',
    category: 'Biological Control',
    readTime: '6 min read',
    level: 'Intermediate',
    summary: 'Establish weekly scouting maps, economic thresholds, and escalation ladders before any spray decision.',
    imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800',
    content: `IPM prevents calendar-based spraying by grounding every intervention in actual pest counts and beneficial insect presence.

### Scouting Ladder:
1. Walk a W-shaped transect across each field block weekly.
2. Record pest counts per 10 leaves alongside beneficial insect sightings (ladybugs, parasitoid mummies).
3. Start with cultural and mechanical actions, escalate to biologicals, and use selective pesticides only when verified thresholds are exceeded.`,
  },
];

export const ARTICLES_SEED: ArticleItem[] = [
  {
    id: 'art-1',
    title: 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)',
    category: 'Safety Guidelines',
    readTime: '7 min read',
    author: 'Dr. Elena Vance, Senior Agronomist',
    date: '2026-02-14',
    summary: 'A practical guide to decoding signal words, PPE symbols, Maximum Residue Limits (MRLs), and safe harvest timing.',
    imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800',
    content: `Every registered pesticide container carries an approved label that is legally binding. Reading signal words, active ingredient percentages, and Personal Protective Equipment (PPE) requirements protects farmer health and consumer safety.

### Key Label Elements:
1. **Signal Words:** 'Caution' (slight toxicity), 'Warning' (moderate toxicity), 'Danger-Poison' (high toxicity / corrosive).
2. **Pre-Harvest Interval (PHI):** Minimum number of days between last application and crop harvest.
3. **Re-Entry Interval (REI):** Time after spraying during which unprotected workers must stay out of the treated area.`,
  },
  {
    id: 'art-2',
    title: 'Diagnosing Early Blight vs. Septoria Leaf Spot in Solanaceous Crops',
    category: 'Crop Pathology',
    readTime: '6 min read',
    author: 'Marcus Chen, Plant Pathologist',
    date: '2026-01-28',
    summary: 'Visual identification guide and cultural prevention strategies for common fungal leaf blights in tomatoes and potatoes.',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
    content: `Fungal blights thrive in warm, humid conditions with splashing rain or overhead irrigation. Correct identification ensures timely and targeted intervention.

### Comparison:
- **Early Blight (*Alternaria solani*):** Dark brown-to-black spots with concentric bullseye rings appearing first on older lower leaves.
- **Septoria Leaf Spot (*Septoria lycopersici*):** Numerous small circular spots with dark borders and pale gray centers containing tiny black specks.
- **Prevention:** Stake plants for airflow, water at the base in early morning, and remove infected lower foliage.`,
  },
  {
    id: 'art-3',
    title: 'Building Resilient Soil Microbiomes through Cover Cropping',
    category: 'Soil Science',
    readTime: '9 min read',
    author: 'Sarah Jenkins, Soil Scientist',
    date: '2026-03-05',
    summary: 'How winter cover crops like crimson clover, hairy vetch, and cereal rye improve soil structure and nitrogen cycling.',
    imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800',
    content: `Living roots in the soil year-round feed beneficial mycorrhizal fungi and bacteria that unlock minerals for cash crops.

### Top Cover Crop Selections:
- **Legumes (Clover, Vetch):** Capture atmospheric nitrogen naturally.
- **Grasses (Cereal Rye):** Stabilize slopes and build fibrous root biomass.
- **Brassicas (Daikon Radish):** Break up compacted clay layers naturally.`,
  },
  {
    id: 'art-4',
    title: 'Protecting Bees and Pollinators During Crop Protection',
    category: 'Safety Guidelines',
    readTime: '5 min read',
    author: 'Dr. Elena Vance, Senior Agronomist',
    date: '2026-03-11',
    summary: 'Timing treatments, choosing selective inputs, and maintaining pollinator forage strips alongside active crop fields.',
    imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800',
    content: `Pollination accounts for a large share of orchard, berry, and cucurbit yields. Protecting bees is both an ecological duty and an economic advantage.

### Pollinator-Safe Habits:
- Never spray open blossoms with broad-spectrum or bee-toxic products.
- Coordinate spray schedules with local beekeepers and apply only during calm, low-foraging evening hours when allowed by the label.
- Maintain unsprayed native flowering margins at least 10 meters from treated rows.`,
  },
  {
    id: 'art-5',
    title: 'Safe Storage, Transport, and Spill Response Checklist',
    category: 'Safety Guidelines',
    readTime: '6 min read',
    author: 'AgriSage Safety Team',
    date: '2026-03-18',
    summary: 'Practical chemical cabinet setup, original-container rules, triple-rinsing guidance, and emergency exposure steps.',
    imageUrl: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800',
    content: `Most accidental exposures happen during mixing, storage, or disposal rather than field application.

### Essential Safeguards:
- Keep all products in their original labeled containers in a locked, cool, dry, ventilated shed away from food, feed, and water sources.
- Keep an emergency spill kit (absorbent clay, shovel, heavy plastic bags, PPE) immediately outside the storage door.
- For any suspected poisoning or eye/skin emergency, follow the product label's first-aid section and contact local emergency services immediately.`,
  },
  {
    id: 'art-6',
    title: 'Managing Aphids and Whiteflies Without Disrupting Natural Enemies',
    category: 'Crop Pathology',
    readTime: '6 min read',
    author: 'Marcus Chen, Plant Pathologist',
    date: '2026-03-22',
    summary: 'Spotting sticky honeydew early, using yellow sticky traps for monitoring, and choosing low-impact botanical soaps.',
    imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800',
    content: `Heavy synthetic sprays often trigger aphid flare-ups because they eliminate ladybugs and lacewings faster than pests recover.

### Balanced Management:
- Place yellow sticky cards just above canopy height to catch early migrations.
- Rinse light colonies from sturdy foliage with a gentle water jet.
- Prioritize targeted insecticidal soap or neem oil applied in the evening when predators are sheltered.`,
  },
];

const SAFETY_REMINDER =
  'Always read and follow the product label, verify local registration status, and consult your qualified local agricultural extension officer before application.';

export const DEMO_ACCOUNTS: DemoAccountSeed[] = [
  {
    id: 'demo-farmer',
    displayName: 'Aarav Sharma',
    email: 'farmer.demo@agrisage.local',
    role: 'farmer',
    roleLabel: 'Field Farmer',
    tagline: 'Mixed vegetable & grain farm with 3 active advisories and soil records.',
    avatarInitials: 'AS',
    farm: {
      name: 'Green Valley Family Farm',
      region: 'Central Punjab / Zone II',
      size: '15',
      sizeUnit: 'acres',
      crops: ['Tomatoes', 'Wheat', 'Potatoes', 'Cabbage'],
      cropEntries: [
        { name: 'Tomatoes', stage: 'Fruiting', area: '4 acres' },
        { name: 'Wheat', stage: 'Grain Fill', area: '6 acres' },
        { name: 'Potatoes', stage: 'Vegetative Growth', area: '3 acres' },
        { name: 'Cabbage', stage: 'Seedling', area: '2 acres' },
      ],
      soilType: 'Loamy Silt',
      language: 'English',
      notificationsEnabled: true,
    },
    advisories: [
      {
        id: 'adv-farmer-1',
        ownerId: 'demo-farmer',
        createdAt: '2026-03-18T09:15:00.000Z',
        crop: 'Tomatoes',
        stage: 'Fruiting',
        symptoms: 'Dark brown concentric spots on lower leaves with yellow halos and slight blossom-end darkening.',
        region: 'Central Punjab / Zone II',
        notes: 'Morning dew persisted past 10 AM this week.',
        status: 'open',
        analysis: {
          summary: 'Symptoms suggest possible Early Blight (Alternaria solani) alongside localized moisture fluctuations affecting calcium uptake.',
          possibleCauses: [
            'Fungal spore spread favored by humid leaf surfaces and rain splash.',
            'Irregular root-zone watering limiting calcium transport to developing fruit.',
          ],
          nonChemicalSteps: [
            'Prune lower affected leaves up to 40 cm above soil to boost airflow.',
            'Spread clean straw mulch around the base to limit soil splash.',
            'Switch from overhead watering to steady morning drip irrigation.',
          ],
          pesticideRecommendations: [
            {
              name: 'Copper Hydroxide 54% DF',
              type: 'Fungicide (Restricted Organic)',
              labelStatus: 'Verify local registration and label crop scope before use.',
              ppe: ['Chemical-resistant gloves', 'Protective eyewear', 'Respirator'],
              phiDays: 1,
              reEntryHours: 24,
            },
          ],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-18)',
        },
      },
      {
        id: 'adv-farmer-2',
        ownerId: 'demo-farmer',
        createdAt: '2026-03-10T14:40:00.000Z',
        crop: 'Cabbage',
        stage: 'Seedling',
        symptoms: 'Tiny notched holes along leaf edges with small green droppings inside developing crowns.',
        region: 'Central Punjab / Zone II',
        notes: 'White moths spotted near field border at dusk.',
        status: 'reviewed',
        analysis: {
          summary: 'Pattern aligns with possible imported cabbageworm or diamondback moth larval feeding.',
          possibleCauses: [
            'Early instar caterpillar hatch following moth activity.',
            'Flea beetle feeding on tender outer margins (secondary possibility).',
          ],
          nonChemicalSteps: [
            'Cover young beds with fine-mesh floating row covers.',
            'Scout leaf undersides twice weekly and hand-remove visible larvae.',
            'Plant dill and marigolds along row ends to support parasitic wasps.',
          ],
          pesticideRecommendations: [
            {
              name: 'Bacillus thuringiensis (Bt subsp. kurstaki)',
              type: 'Biological Microbial',
              labelStatus: 'OMRI compatible targeted caterpillar option; check label.',
              ppe: ['Dust mask / N95', 'Gloves', 'Eye protection'],
              phiDays: 0,
              reEntryHours: 4,
            },
          ],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-10)',
        },
      },
      {
        id: 'adv-farmer-3',
        ownerId: 'demo-farmer',
        createdAt: '2026-02-26T08:05:00.000Z',
        crop: 'Potatoes',
        stage: 'Vegetative Growth',
        symptoms: 'Mild yellowing between veins on lower canopy after heavy irrigation week.',
        region: 'Central Punjab / Zone II',
        notes: 'East ridge holds standing water briefly after rain.',
        status: 'archived',
        analysis: {
          summary: 'Likely transient root aeration stress or mild magnesium/nitrogen leaching in waterlogged soil.',
          possibleCauses: [
            'Excess soil saturation reducing oxygen uptake in fine roots.',
            'Localized nitrogen leaching following heavy rainfall.',
          ],
          nonChemicalSteps: [
            'Pause irrigation on low ridge until top 5 cm drains cleanly.',
            'Submit a composite soil sample before applying supplemental nutrients.',
            'Build shallow drainage furrows along the east field border.',
          ],
          pesticideRecommendations: [],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-02-26)',
        },
      },
    ],
    savedItems: [
      { id: 'sav-f1', itemType: 'organic', itemId: 'org-1', title: 'Hot Composting & Microbial Balance', createdAt: '2026-03-12T10:00:00.000Z' },
      { id: 'sav-f2', itemType: 'article', itemId: 'art-1', title: 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)', createdAt: '2026-03-15T12:30:00.000Z' },
      { id: 'sav-f3', itemType: 'pesticide', itemId: 'pest-1', title: 'Neem Oil Extract (Azadirachtin 0.15% EC)', createdAt: '2026-03-17T16:10:00.000Z' },
    ],
    completedIds: ['org-1', 'art-1'],
    feedbackReports: [
      {
        id: 'fb-f1',
        ownerId: 'demo-farmer',
        targetType: 'advisory',
        targetId: 'adv-farmer-1',
        message: 'Mulching step helped reduce splash marks on new lower trusses after one week.',
        status: 'submitted',
        createdAt: '2026-03-20T11:20:00.000Z',
      },
    ],
  },
  {
    id: 'demo-agronomist',
    displayName: 'Dr. Elena Vance',
    email: 'agronomist.demo@agrisage.local',
    role: 'agronomist',
    roleLabel: 'Extension Agronomist',
    tagline: 'Regional cooperative advisor reviewing orchard, grape, and leafy-green safety logs.',
    avatarInitials: 'EV',
    farm: {
      name: 'Riverbend Extension Cooperative',
      region: 'Salinas Valley / Zone 9b',
      size: '120',
      sizeUnit: 'hectares',
      crops: ['Citrus', 'Grapes', 'Leafy Greens', 'Peppers'],
      cropEntries: [
        { name: 'Citrus', stage: 'Flowering', area: '40 ha' },
        { name: 'Grapes', stage: 'Vegetative Growth', area: '35 ha' },
        { name: 'Leafy Greens', stage: 'Pre-Harvest', area: '25 ha' },
        { name: 'Peppers', stage: 'Fruiting', area: '20 ha' },
      ],
      soilType: 'Clay Loam',
      language: 'English',
      notificationsEnabled: true,
    },
    advisories: [
      {
        id: 'adv-agro-1',
        ownerId: 'demo-agronomist',
        createdAt: '2026-03-21T07:45:00.000Z',
        crop: 'Citrus',
        stage: 'Flowering',
        symptoms: 'Sticky honeydew residue and curled young shoots on outer south-facing canopy.',
        region: 'Salinas Valley / Zone 9b',
        notes: 'Ant trails active on block B trunks; open blossoms present.',
        status: 'reviewed',
        analysis: {
          summary: 'Observations point to possible aphid or soft scale colonies protected by honeydew-farming ants.',
          possibleCauses: [
            'Spring citrus aphid flush on tender terminal growth.',
            'Soft brown scale colony establishing under canopy shade.',
          ],
          nonChemicalSteps: [
            'Apply non-chemical ant-exclusion bands around tree trunks.',
            'Protect natural lacewings and parasitic wasps—avoid broad-spectrum sprays during bloom.',
            'Spot-prune isolated heavily curled flush tips.',
          ],
          pesticideRecommendations: [
            {
              name: 'Potassium Salts of Fatty Acids (Insecticidal Soap)',
              type: 'Contact Botanical Soap',
              labelStatus: 'OMRI listed low-residue contact option; avoid wet open blossoms.',
              ppe: ['Gloves', 'Eye protection'],
              phiDays: 0,
              reEntryHours: 12,
            },
          ],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-21)',
        },
      },
      {
        id: 'adv-agro-2',
        ownerId: 'demo-agronomist',
        createdAt: '2026-03-09T15:10:00.000Z',
        crop: 'Grapes',
        stage: 'Vegetative Growth',
        symptoms: 'Powdery white patches dusting upper leaf surfaces in shaded trellis rows.',
        region: 'Salinas Valley / Zone 9b',
        notes: 'Dense canopy following warm dry afternoons and cool nights.',
        status: 'open',
        analysis: {
          summary: 'Likely early powdery mildew pressure favored by shaded air circulation and moderate humidity.',
          possibleCauses: [
            'Powdery mildew (Erysiphe necator) spore germination in dense canopy.',
            'Limited sunlight penetration inside untrimmed lateral shoots.',
          ],
          nonChemicalSteps: [
            'Perform targeted shoot thinning and basal leaf removal for airflow.',
            'Verify trellis spacing and prune excess vigor shoots.',
            'Log spray history to ensure sulfur is not paired with oil sprays.',
          ],
          pesticideRecommendations: [
            {
              name: 'Wettable Sulfur 80% WDG',
              type: 'Mineral Fungicide / Miticide',
              labelStatus: 'Do not apply above 32°C or within 30 days of petroleum oil.',
              ppe: ['Goggles', 'Long sleeves', 'Gloves', 'Particulate mask'],
              phiDays: 1,
              reEntryHours: 24,
            },
          ],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-09)',
        },
      },
    ],
    savedItems: [
      { id: 'sav-a1', itemType: 'pesticide', itemId: 'pest-3', title: 'Copper Hydroxide 54% DF', createdAt: '2026-03-11T09:00:00.000Z' },
      { id: 'sav-a2', itemType: 'pesticide', itemId: 'pest-5', title: 'Wettable Sulfur 80% WDG', createdAt: '2026-03-12T09:00:00.000Z' },
      { id: 'sav-a3', itemType: 'article', itemId: 'art-4', title: 'Protecting Bees and Pollinators During Crop Protection', createdAt: '2026-03-19T09:00:00.000Z' },
    ],
    completedIds: ['org-5', 'org-6', 'art-1', 'art-4', 'art-5'],
    feedbackReports: [
      {
        id: 'fb-a1',
        ownerId: 'demo-agronomist',
        targetType: 'pesticide',
        targetId: 'pest-4',
        message: 'Recommend adding regional bee-buffer setback reminder for orchard flowering periods.',
        status: 'reviewed',
        createdAt: '2026-03-19T13:15:00.000Z',
      },
    ],
  },
  {
    id: 'demo-organic',
    displayName: 'Maya Patel',
    email: 'organic.demo@agrisage.local',
    role: 'organic_grower',
    roleLabel: 'Organic Producer',
    tagline: 'Certified organic market garden focused on IPM scouting, soil biology, and composting.',
    avatarInitials: 'MP',
    farm: {
      name: 'Sunridge Organic Homestead',
      region: 'Willamette Valley / Zone 8b',
      size: '8',
      sizeUnit: 'acres',
      crops: ['Brassicas', 'Berries', 'Carrots', 'Culinary Herbs'],
      cropEntries: [
        { name: 'Brassicas', stage: 'Vegetative Growth', area: '2 acres' },
        { name: 'Berries', stage: 'Flowering', area: '2 acres' },
        { name: 'Carrots', stage: 'Vegetative Growth', area: '2 acres' },
        { name: 'Culinary Herbs', stage: 'Pre-Harvest', area: '2 acres' },
      ],
      soilType: 'Alluvial',
      language: 'English',
      notificationsEnabled: true,
    },
    advisories: [
      {
        id: 'adv-org-1',
        ownerId: 'demo-organic',
        createdAt: '2026-03-23T08:30:00.000Z',
        crop: 'Berries',
        stage: 'Flowering',
        symptoms: 'Silvery stippling along leaf undersides and occasional curling on tender flower bracts.',
        region: 'Willamette Valley / Zone 8b',
        notes: 'High tunnel vents were closed over two chilly nights.',
        status: 'open',
        analysis: {
          summary: 'Symptoms suggest possible thrips or early two-spotted spider mite feeding in warm protected air.',
          possibleCauses: [
            'Spider mite population increase in warm, low-humidity high tunnel air.',
            'Western flower thrips migrating from nearby flowering weeds.',
          ],
          nonChemicalSteps: [
            'Increase cross-ventilation in the tunnel to lower stagnant heat.',
            'Hang yellow and blue sticky cards to quantify pest movement.',
            'Preserve predatory mites and reduce dusty aisle traffic.',
          ],
          pesticideRecommendations: [
            {
              name: 'Spinosad 0.5% Bait / SC',
              type: 'Macro-Biological Derivative',
              labelStatus: 'OMRI listed with strict pollinator restrictions during bloom.',
              ppe: ['Gloves', 'Long trousers', 'Long-sleeved shirt'],
              phiDays: 3,
              reEntryHours: 4,
            },
          ],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-23)',
        },
      },
      {
        id: 'adv-org-2',
        ownerId: 'demo-organic',
        createdAt: '2026-03-14T16:20:00.000Z',
        crop: 'Carrots',
        stage: 'Vegetative Growth',
        symptoms: 'Forked taproots noticed in test harvest from compact south strip.',
        region: 'Willamette Valley / Zone 8b',
        notes: 'Area received fresh unscreened compost last autumn.',
        status: 'reviewed',
        analysis: {
          summary: 'Forking is commonly caused by physical soil obstacles, compaction, or excess fresh organic nitrogen.',
          possibleCauses: [
            'Stones, clods, or hardpan below the top 10 cm seedbed.',
            'Incompletely finished compost rich in soluble nitrogen.',
          ],
          nonChemicalSteps: [
            'Sieve seedbed top layer and loosen subsoil with a broadfork without inverting layers.',
            'Use only fully cured, fine-screened compost on root-crop beds.',
            'Rotate carrots behind brassicas or legumes next season.',
          ],
          pesticideRecommendations: [],
          safetyReminder: SAFETY_REMINDER,
          sourceMetadata: 'AgriSage Verified Seed Record (Checked 2026-03-14)',
        },
      },
    ],
    savedItems: [
      { id: 'sav-o1', itemType: 'organic', itemId: 'org-2', title: 'Strategic Crop Rotation & Family Grouping', createdAt: '2026-03-08T10:00:00.000Z' },
      { id: 'sav-o2', itemType: 'organic', itemId: 'org-3', title: 'Biological Pest Management & Beneficial Habitats', createdAt: '2026-03-10T10:00:00.000Z' },
      { id: 'sav-o3', itemType: 'organic', itemId: 'org-4', title: 'Advanced Mulching & Water Conservation', createdAt: '2026-03-14T10:00:00.000Z' },
    ],
    completedIds: ['org-1', 'org-2', 'org-3', 'art-3'],
    feedbackReports: [],
  },
];

export function buildFallbackAdvisory(
  crop: string,
  symptoms: string,
  region?: string
) {
  return {
    summary: `Potential pest, disease, or cultural stress noted in ${crop}${region ? ` (${region})` : ''} exhibiting: ${symptoms}. Confirm diagnosis locally before applying treatments.`,
    possibleCauses: [
      `Fungal or bacterial leaf stress common in humid or poorly ventilated ${crop} stands.`,
      `Sucking or chewing insect pressure (such as aphids, thrips, or larvae) causing localized damage.`,
      `Root-zone moisture imbalance or nutrient lockout.`,
    ],
    nonChemicalSteps: [
      `Inspect leaf undersides and remove heavily affected lower foliage to improve air circulation.`,
      `Water at the soil base in early morning using drip irrigation to keep foliage dry.`,
      `Add clean organic mulch and verify soil drainage around the root zone.`,
      `Monitor with sticky traps or hand inspection before escalating beyond cultural controls.`,
    ],
    pesticideRecommendations: [
      {
        name: 'Neem Oil Extract (Azadirachtin 0.15% EC)',
        type: 'Botanical / Organic Approved',
        labelStatus: 'Verify local registration and crop scope on the product label prior to use.',
        ppe: ['Gloves', 'Long-sleeved shirt', 'Eye protection'],
        phiDays: 0,
        reEntryHours: 4,
      },
    ],
    safetyReminder: SAFETY_REMINDER,
    sourceMetadata: `Generated by AgriSage Advisory Engine on ${new Date().toISOString().split('T')[0]}`,
  };
}
