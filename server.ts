import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  ARTICLES_SEED,
  DEMO_ACCOUNTS,
  ORGANIC_PRACTICES_SEED,
  PESTICIDES_SEED,
  buildFallbackAdvisory,
} from './src/data/seedData.ts';
import type { FeedbackReport } from './src/types.ts';

dotenv.config();

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = 3000;
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

// In-memory store for demo workspace feedback reports submitted during this session
const demoFeedbackStore: FeedbackReport[] = DEMO_ACCOUNTS.flatMap((a) => a.feedbackReports);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiConfigured: Boolean(ai),
    time: new Date().toISOString(),
  });
});

app.get('/api/demo-accounts', (_req, res) => {
  const accounts = DEMO_ACCOUNTS.map((acc) => ({
    id: acc.id,
    displayName: acc.displayName,
    email: acc.email,
    role: acc.role,
    roleLabel: acc.roleLabel,
    tagline: acc.tagline,
    avatarInitials: acc.avatarInitials,
    farmName: acc.farm.name,
    region: acc.farm.region,
    advisoryCount: acc.advisories.length,
    savedCount: acc.savedItems.length,
  }));
  res.json(accounts);
});

app.get('/api/demo-accounts/:id', (req, res) => {
  const acc = DEMO_ACCOUNTS.find((a) => a.id === req.params.id);
  if (!acc) {
    res.status(404).json({ error: 'Demo account not found.' });
    return;
  }
  res.json(acc);
});

app.get('/api/pesticides', (req, res) => {
  const { search, crop, pest, category } = req.query;
  let results = [...PESTICIDES_SEED];
  if (typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.activeIngredient.toLowerCase().includes(q) ||
        p.targetPests.some((t) => t.toLowerCase().includes(q))
    );
  }
  if (typeof category === 'string' && category.trim() && category !== 'all') {
    const cat = category.trim().toLowerCase();
    results = results.filter((p) => p.category.toLowerCase().includes(cat));
  }
  if (typeof crop === 'string' && crop.trim() && crop !== 'all') {
    const cr = crop.trim().toLowerCase();
    results = results.filter((p) => p.approvedCrops.some((c) => c.toLowerCase().includes(cr)));
  }
  if (typeof pest === 'string' && pest.trim()) {
    const pe = pest.trim().toLowerCase();
    results = results.filter((p) => p.targetPests.some((t) => t.toLowerCase().includes(pe)));
  }
  res.json(results);
});

app.get('/api/pesticides/:id', (req, res) => {
  const item = PESTICIDES_SEED.find((p) => p.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Pesticide reference not found.' });
    return;
  }
  res.json(item);
});

app.get('/api/organic-practices', (_req, res) => {
  res.json(ORGANIC_PRACTICES_SEED);
});

app.get('/api/organic-practices/:id', (req, res) => {
  const item = ORGANIC_PRACTICES_SEED.find((p) => p.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Organic practice not found.' });
    return;
  }
  res.json(item);
});

app.get('/api/articles', (_req, res) => {
  res.json(ARTICLES_SEED);
});

app.get('/api/articles/:id', (req, res) => {
  const item = ARTICLES_SEED.find((a) => a.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json(item);
});

app.get('/api/feedback', (req, res) => {
  const ownerId = typeof req.query.ownerId === 'string' ? req.query.ownerId : '';
  if (!ownerId) {
    res.json([]);
    return;
  }
  res.json(demoFeedbackStore.filter((f) => f.ownerId === ownerId));
});

app.post('/api/feedback', (req, res) => {
  const { ownerId, targetType, targetId, message } = req.body ?? {};
  const allowedTargets = new Set(['advisory', 'pesticide', 'organic', 'article', 'general']);
  if (
    typeof ownerId !== 'string' ||
    !ownerId.trim() ||
    typeof message !== 'string' ||
    message.trim().length < 5 ||
    message.trim().length > 1000
  ) {
    res.status(400).json({ error: 'Valid ownerId and feedback message (5–1000 chars) are required.' });
    return;
  }

  const safeTargetType =
    typeof targetType === 'string' && allowedTargets.has(targetType)
      ? (targetType as FeedbackReport['targetType'])
      : 'general';
  const safeTargetId =
    typeof targetId === 'string' && /^[a-zA-Z0-9_\-]{1,128}$/.test(targetId)
      ? targetId
      : 'general';

  const report: FeedbackReport = {
    id: `fb-${Date.now()}`,
    ownerId: ownerId.trim().slice(0, 128),
    targetType: safeTargetType,
    targetId: safeTargetId,
    message: message.trim(),
    status: 'submitted',
    createdAt: new Date().toISOString(),
  };
  demoFeedbackStore.unshift(report);
  res.status(201).json(report);
});

// Gemini AI Advisory Analysis Endpoint with strict safety & deterministic fallback
app.post('/api/advisories/analyze', async (req, res) => {
  try {
    const { crop, stage, symptoms, region, notes, ownerId } = req.body ?? {};

    if (typeof crop !== 'string' || !crop.trim() || typeof symptoms !== 'string' || symptoms.trim().length < 5) {
      res.status(400).json({ error: 'Crop and a symptom description (at least 5 characters) are required.' });
      return;
    }

    const safeCrop = crop.trim().slice(0, 80);
    const safeStage = typeof stage === 'string' ? stage.trim().slice(0, 80) : '';
    const safeSymptoms = symptoms.trim().slice(0, 1500);
    const safeRegion = typeof region === 'string' ? region.trim().slice(0, 120) : '';
    const safeNotes = typeof notes === 'string' ? notes.trim().slice(0, 1000) : '';
    const safeOwnerId =
      typeof ownerId === 'string' && /^[a-zA-Z0-9_\-]{1,128}$/.test(ownerId)
        ? ownerId
        : 'demo-farmer';

    let analysisResult = buildFallbackAdvisory(safeCrop, safeSymptoms, safeRegion);

    if (ai) {
      const prompt = `You are AgriSage, an agricultural advisory assistant specializing in sustainable farming, integrated pest management (IPM), and responsible pesticide safety.
Never invent dosage calculations, mixing ratios, or off-label instructions. Always clearly frame causes as possibilities rather than confirmed diagnoses.

Farmer report:
- Crop: ${safeCrop}
- Crop Stage: ${safeStage || 'Not specified'}
- Observed Symptoms: ${safeSymptoms}
- Region: ${safeRegion || 'General'}
- Notes: ${safeNotes || 'None'}

Respond with strictly valid JSON containing:
- "summary": concise 2-sentence summary
- "possibleCauses": array of 2-3 possibilities
- "nonChemicalSteps": array of 3-4 cultural/organic/IPM steps
- "pesticideRecommendations": array of 0-2 responsible options with keys: "name", "type", "labelStatus", "ppe" (string array), "phiDays" (number or string), "reEntryHours" (number)
- "safetyReminder": "Always read and follow the product label, verify local registration status, and consult your qualified local agricultural extension officer before application."
- "sourceMetadata": "Generated by AgriSage Advisory Engine (${new Date().toISOString().split('T')[0]})"`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        const textResponse = response.text || '';
        const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        if (
          parsed &&
          typeof parsed.summary === 'string' &&
          Array.isArray(parsed.possibleCauses) &&
          Array.isArray(parsed.nonChemicalSteps)
        ) {
          analysisResult = {
            summary: parsed.summary.slice(0, 1000),
            possibleCauses: parsed.possibleCauses.slice(0, 6).map((x: unknown) => String(x).slice(0, 300)),
            nonChemicalSteps: parsed.nonChemicalSteps.slice(0, 6).map((x: unknown) => String(x).slice(0, 300)),
            pesticideRecommendations: Array.isArray(parsed.pesticideRecommendations)
              ? parsed.pesticideRecommendations.slice(0, 3)
              : [],
            safetyReminder:
              typeof parsed.safetyReminder === 'string'
                ? parsed.safetyReminder.slice(0, 600)
                : analysisResult.safetyReminder,
            sourceMetadata:
              typeof parsed.sourceMetadata === 'string'
                ? parsed.sourceMetadata.slice(0, 300)
                : analysisResult.sourceMetadata,
          };
        }
      } catch (aiErr) {
        console.warn('Gemini call unavailable; returning structured advisory fallback:', aiErr);
      }
    }

    res.json({
      id: `adv-${Date.now()}`,
      ownerId: safeOwnerId,
      createdAt: new Date().toISOString(),
      crop: safeCrop,
      stage: safeStage,
      symptoms: safeSymptoms,
      region: safeRegion,
      notes: safeNotes,
      status: 'open',
      analysis: analysisResult,
    });
  } catch (err) {
    console.error('Advisory analysis error:', err);
    res.status(500).json({ error: 'Unable to process advisory request right now.' });
  }
});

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
