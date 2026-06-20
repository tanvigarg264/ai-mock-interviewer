import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuidv4 } from 'uuid';
import { getDb, saveDb, initDb } from './db/init.js';

dotenv.config();
await initDb();

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_MODEL = 'gemini-1.5-flash';
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

app.use(cors());
app.use(express.json());

// ── helpers ───────────────────────────────────────────────────
function dbGet(db, sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) { const row = stmt.getAsObject(); stmt.free(); return row; }
  stmt.free(); return null;
}
function dbAll(db, sql, params = []) {
  const results = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free(); return results;
}
function dbRun(db, sql, params = []) { db.run(sql, params); }

async function callGemini(prompt) {
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

function getGeminiErrorDetails(err) {
  return {
    name: err?.name,
    message: err?.message,
    status: err?.status,
    statusText: err?.statusText,
    code: err?.code,
    cause: err?.cause ? {
      name: err.cause.name,
      message: err.cause.message,
      code: err.cause.code,
      errno: err.cause.errno,
      syscall: err.cause.syscall,
      hostname: err.cause.hostname,
      address: err.cause.address,
      port: err.cause.port,
    } : null,
  };
}

function logGeminiError(label, err) {
  console.error(label, JSON.stringify(getGeminiErrorDetails(err), null, 2));
}

async function testGeminiRest() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return { ok: false, error: { message: 'GEMINI_API_KEY is not loaded' } };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(key)}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with only OK.' }] }] }),
    });
    const body = await response.text();

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      bodySnippet: body.slice(0, 500),
    };
  } catch (err) {
    return {
      ok: false,
      error: getGeminiErrorDetails(err),
    };
  }
}

const FALLBACK_QUESTIONS = {
  'Data Structures & Algorithms': [
    'Given an array of integers, explain how you would find the longest contiguous subarray whose sum equals a target value. Walk through the algorithm, time complexity, and edge cases.',
    'How would you design an LRU cache? Explain the data structures you would use and why each operation can be O(1).',
    'You are given a stream of numbers and need to return the median at any point. How would you support efficient inserts and median lookup?',
    'Describe how you would detect a cycle in a linked list, then explain how you would find the node where the cycle begins.',
    'How would you solve a shortest path problem on a grid with obstacles? Discuss the algorithm and how you would reconstruct the path.',
  ],
  'System Design': [
    'Design a URL shortener used by millions of users. Walk through APIs, storage, redirects, analytics, scaling, and failure handling.',
    'Design a notification service that sends email, SMS, and push notifications. How would you handle retries, rate limits, templates, and user preferences?',
    'Design a chat system for one-to-one and group conversations. Explain message storage, delivery guarantees, ordering, and presence.',
    'Design a file upload service for large media files. Discuss chunking, resumability, metadata, virus scanning, and CDN delivery.',
    'Design a leaderboard for a high-traffic gaming app. How would you handle ranking, pagination, caching, and updates?',
  ],
  'Behavioral': [
    'Tell me about a time you disagreed with a teammate on a technical or product decision. What did you do, and what changed because of your actions?',
    'Describe a project where the requirements were unclear. How did you create clarity and keep the work moving?',
    'Tell me about a time you made a mistake in production or on an important deliverable. How did you respond?',
    'Give an example of feedback you received that changed how you work. What did you do differently afterward?',
    'Describe a time you had to influence people without formal authority. What approach did you take?',
  ],
  'Full Stack': [
    'Design and implement the flow for a user submitting a form that creates a record and updates the UI instantly. Discuss frontend state, API design, validation, and persistence.',
    'How would you build authentication for a React and Node application? Cover sessions or tokens, secure storage, authorization, and logout behavior.',
    'A dashboard page is slow because both the frontend and backend do too much work. How would you diagnose and improve it end to end?',
    'How would you implement optimistic updates for comments while keeping the UI consistent when the server rejects a request?',
    'Explain how you would structure a full-stack feature from database migration through API route, frontend UI, testing, and rollout.',
  ],
  'JavaScript / React': [
    'Explain how you would build a reusable data-fetching hook in React. Include loading, error, caching, cancellation, and refetch behavior.',
    'A React component re-renders too often and feels slow. How would you diagnose the cause and decide which optimizations are worth applying?',
    'How would you manage form state and validation for a multi-step form with conditional fields?',
    'Explain the difference between controlled and uncontrolled components, and when you would choose each.',
    'How would you design client-side routing and route protection for a React app with authenticated and public pages?',
  ],
  'CSS & Layout': [
    'How would you build a responsive two-column layout that becomes a single column on small screens while keeping actions accessible?',
    'A modal looks correct on desktop but overflows on mobile. How would you debug and fix the layout?',
    'Explain how CSS grid and flexbox differ. Give an example where each one is the better choice.',
    'How would you create a design token system for spacing, color, typography, and component states?',
    'Describe how you would make a complex form accessible and keyboard friendly.',
  ],
  Performance: [
    'A page has a slow initial load and poor interaction responsiveness. How would you measure, prioritize, and improve performance?',
    'How would you reduce bundle size in a React app without breaking user workflows?',
    'Explain how you would optimize a large list or table with filtering, sorting, and virtualization.',
    'How would you diagnose whether slowness is caused by network, rendering, JavaScript, or backend latency?',
    'What performance metrics would you track for a frontend app, and how would you connect them to user impact?',
  ],
  Databases: [
    'Design a schema for orders, users, products, and payments. Explain indexes, constraints, and how you would support common queries.',
    'A database query is slow in production. Walk me through how you would investigate and improve it.',
    'Explain the tradeoffs between normalization and denormalization using a concrete example.',
    'How would you handle database migrations safely for a high-traffic service?',
    'Describe how transactions and isolation levels affect correctness in a concurrent system.',
  ],
  'APIs & Microservices': [
    'Design an API for creating, updating, and searching interview sessions. Cover request shapes, status codes, validation, and pagination.',
    'How would you split a monolith into services? Explain the boundaries, data ownership, and migration risks.',
    'A downstream service is unreliable. How would you protect your API and keep the user experience stable?',
    'How would you version a public API while avoiding breaking existing clients?',
    'Explain how you would implement idempotency for a payment or booking endpoint.',
  ],
  'SQL & Data Modeling': [
    'Given events for user signups, logins, and purchases, write how you would model the tables and compute weekly activation rate.',
    'How would you design a slowly changing dimension for customer attributes in a warehouse?',
    'Explain how you would debug duplicate rows appearing in an analytics table.',
    'How would you model many-to-many relationships in SQL, and what indexes would you add?',
    'Describe a query strategy for finding the top products by revenue for each category over the last 30 days.',
  ],
  'Pipelines & ETL': [
    'Design a daily pipeline that ingests raw events, validates them, transforms them, and publishes clean tables for analytics.',
    'How would you make an ETL job idempotent and safe to rerun after partial failure?',
    'A pipeline has started producing stale data. How would you detect, debug, and prevent this?',
    'Explain how you would handle schema evolution in event data from multiple producers.',
    'How would you design monitoring and alerting for a critical data pipeline?',
  ],
  'Product Sense': [
    'Pick a product you use often and propose one improvement. What user problem are you solving, and how would you validate it?',
    'How would you decide whether to build a new interview practice feature for resumes, coding, or behavioral prep?',
    'A feature has high usage but low retention impact. How would you reason about whether to keep investing in it?',
    'How would you prioritize a roadmap when engineering capacity is limited and stakeholders disagree?',
    'Design a feature for first-time users of this mock interview app. What would you ship first and why?',
  ],
  'Metrics & Analytics': [
    'What metrics would you use to evaluate whether this mock interview app is helping users improve?',
    'A key activation metric dropped by 20 percent this week. How would you investigate?',
    'How would you design an experiment to test whether AI feedback improves interview completion rate?',
    'Define a north star metric for a learning product and explain its limitations.',
    'How would you choose guardrail metrics for a feature that increases engagement?',
  ],
  Estimation: [
    'Estimate how many mock interview sessions are completed online each day in the United States. State your assumptions clearly.',
    'Estimate the storage needed for one year of chat-style interview transcripts for one million users.',
    'Estimate the market size for an AI interview preparation product. Walk through your segmentation and assumptions.',
    'Estimate the cost of serving AI-generated feedback for 100,000 answers per month.',
    'Estimate how many engineers are actively preparing for job interviews in a typical month.',
  ],
};

const ROLE_FALLBACKS = {
  'software-engineer': FALLBACK_QUESTIONS['Data Structures & Algorithms'],
  'frontend-engineer': FALLBACK_QUESTIONS['JavaScript / React'],
  'backend-engineer': FALLBACK_QUESTIONS['APIs & Microservices'],
  'data-engineer': FALLBACK_QUESTIONS['Pipelines & ETL'],
  'product-manager': FALLBACK_QUESTIONS['Product Sense'],
};

function getFallbackQuestion(session, questionNumber) {
  const bank = FALLBACK_QUESTIONS[session.focus] || ROLE_FALLBACKS[session.role] || FALLBACK_QUESTIONS.Behavioral;
  const question = bank[(questionNumber - 1) % bank.length];
  return questionNumber === 1 ? `Great, let's begin. ${question}` : question;
}

function buildFallbackFeedback(answer) {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const hasExample = /\b(for example|for instance|when i|i would|i built|we built|because|tradeoff|metric|measure)\b/i.test(answer);
  const hasStructure = /\b(first|second|then|finally|step|approach|tradeoff|risk)\b/i.test(answer);
  let score = 4;
  if (words.length >= 45) score += 1;
  if (words.length >= 90) score += 1;
  if (hasExample) score += 1;
  if (hasStructure) score += 1;
  score = Math.min(score, 8);

  return {
    score,
    verdict: score >= 7 ? 'Good' : score >= 5 ? 'Needs Work' : 'Insufficient',
    strengths: [
      words.length >= 45 ? 'You gave enough detail to evaluate your reasoning.' : 'You provided a direct answer to the prompt.',
      hasStructure ? 'Your response has a clear structure.' : 'You started addressing the core topic.',
    ],
    improvements: [
      'Add a concrete example, metric, or tradeoff to make the answer more convincing.',
      'Explain why you chose your approach and what alternatives you considered.',
    ],
    ideal_answer_hint: 'A strong answer is structured, specific, and includes tradeoffs, examples, and measurable impact where possible.',
    follow_up: 'What is one risk or edge case in your approach, and how would you handle it?',
    source: 'fallback',
  };
}

function buildFallbackSummary(questions) {
  const avgScore = Math.round((questions.reduce((sum, q) => sum + (Number(q.score) || 0), 0) / questions.length) * 10) / 10;
  const hireSignal = avgScore >= 8 ? 'Hire' : avgScore >= 6 ? 'Borderline' : 'No Hire';
  return {
    overall_score: avgScore,
    hire_signal: hireSignal,
    summary: 'The session was completed using local fallback scoring because the AI provider was unavailable. Review the per-question feedback and focus on adding structured reasoning, examples, and tradeoffs.',
    top_strength: 'You completed the interview flow and gave evaluable responses.',
    top_growth_area: 'Make answers more specific by naming constraints, alternatives, and measurable impact.',
    recommended_resources: [
      'Practice the STAR method for behavioral answers',
      'Review role-specific system design or product case frameworks',
      'Record and refine answers until each includes context, decision, tradeoff, and result',
    ],
    avg_score: avgScore,
    questions_answered: questions.length,
    source: 'fallback',
  };
}

// ── Role configs ──────────────────────────────────────────────
const ROLE_CONFIGS = {
  'software-engineer': {
    label: 'Software Engineer',
    focuses: ['Data Structures & Algorithms', 'System Design', 'Behavioral', 'Full Stack'],
  },
  'frontend-engineer': {
    label: 'Frontend Engineer',
    focuses: ['JavaScript / React', 'CSS & Layout', 'Performance', 'Behavioral'],
  },
  'backend-engineer': {
    label: 'Backend Engineer',
    focuses: ['System Design', 'Databases', 'APIs & Microservices', 'Behavioral'],
  },
  'data-engineer': {
    label: 'Data Engineer',
    focuses: ['SQL & Data Modeling', 'Pipelines & ETL', 'System Design', 'Behavioral'],
  },
  'product-manager': {
    label: 'Product Manager',
    focuses: ['Product Sense', 'Metrics & Analytics', 'Behavioral', 'Estimation'],
  },
};

// ── GET /api/roles ────────────────────────────────────────────
app.get('/api/roles', (req, res) => res.json(ROLE_CONFIGS));

// ── GET /api/debug/gemini ─────────────────────────────────────
app.get('/api/debug/gemini', async (req, res) => {
  const rest = await testGeminiRest();

  try {
    const text = await callGemini('Reply with only the word OK.');
    res.json({
      ok: true,
      model: GEMINI_MODEL,
      keyLoaded: Boolean(process.env.GEMINI_API_KEY),
      rest,
      response: text,
    });
  } catch (err) {
    const error = getGeminiErrorDetails(err);
    console.error('Gemini debug error:', JSON.stringify(error, null, 2));
    res.status(500).json({
      ok: false,
      model: GEMINI_MODEL,
      keyLoaded: Boolean(process.env.GEMINI_API_KEY),
      rest,
      error,
    });
  }
});

// ── POST /api/sessions ────────────────────────────────────────
app.post('/api/sessions', async (req, res) => {
  const { role, level, focus } = req.body;
  if (!role || !level || !focus) return res.status(400).json({ error: 'role, level, focus required' });
  const id = uuidv4();
  const db = await getDb();
  dbRun(db, 'INSERT INTO sessions (id,role,level,focus,started_at) VALUES (?,?,?,?,?)',
    [id, role, level, focus, Date.now()]);
  saveDb(db); db.close();
  res.json({ sessionId: id });
});

// ── POST /api/sessions/:id/question ──────────────────────────
app.post('/api/sessions/:id/question', async (req, res) => {
  const { id } = req.params;
  const db = await getDb();
  const session = dbGet(db, 'SELECT * FROM sessions WHERE id=?', [id]);
  if (!session) { db.close(); return res.status(404).json({ error: 'Session not found' }); }

  const prevQuestions = dbAll(db,
    'SELECT question_number, question_text, answer_text FROM questions WHERE session_id=? ORDER BY question_number ASC',
    [id]);

  const questionNumber = prevQuestions.length + 1;
  const roleConfig = ROLE_CONFIGS[session.role];

  const historySection = prevQuestions.length > 0
    ? `Previous questions and answers:\n${prevQuestions.map(q => `Q${q.question_number}: ${q.question_text}\nAnswer: ${q.answer_text || '(no answer)'}`).join('\n\n')}\n\n`
    : '';

  const prompt = `You are an expert technical interviewer at a top tech company conducting a ${roleConfig?.label || session.role} interview.
Level: ${session.level}. Focus area: ${session.focus}.

${historySection}Now ask question number ${questionNumber}.

Rules:
- Ask exactly ONE interview question appropriate for ${session.level} level
- ${questionNumber === 1 ? 'Start with one brief warm welcoming sentence, then ask your first question' : questionNumber <= 3 ? 'Build on the theme with moderate difficulty' : 'Ask a challenging question testing deeper understanding'}
- Return ONLY the question text, no labels like "Question 3:" or "Here is your question:"
- Be specific and concise`;

  try {
    const questionText = await callGemini(prompt);
    const questionId = uuidv4();
    dbRun(db, 'INSERT INTO questions (id,session_id,question_number,question_text,asked_at) VALUES (?,?,?,?,?)',
      [questionId, id, questionNumber, questionText, Date.now()]);
    dbRun(db, 'UPDATE sessions SET total_questions=? WHERE id=?', [questionNumber, id]);
    saveDb(db); db.close();
    res.json({ questionId, questionNumber, question: questionText });
  } catch (err) {
    logGeminiError('Question generation error:', err);
    const questionText = getFallbackQuestion(session, questionNumber);
    const questionId = uuidv4();
    dbRun(db, 'INSERT INTO questions (id,session_id,question_number,question_text,asked_at) VALUES (?,?,?,?,?)',
      [questionId, id, questionNumber, questionText, Date.now()]);
    dbRun(db, 'UPDATE sessions SET total_questions=? WHERE id=?', [questionNumber, id]);
    saveDb(db); db.close();
    res.json({ questionId, questionNumber, question: questionText, source: 'fallback' });
  }
});

// ── POST /api/sessions/:id/answer ────────────────────────────
app.post('/api/sessions/:id/answer', async (req, res) => {
  const { id } = req.params;
  const { questionId, answer } = req.body;
  if (!questionId || !answer) return res.status(400).json({ error: 'questionId and answer required' });

  const db = await getDb();
  const session = dbGet(db, 'SELECT * FROM sessions WHERE id=?', [id]);
  const question = dbGet(db, 'SELECT * FROM questions WHERE id=? AND session_id=?', [questionId, id]);
  if (!session || !question) { db.close(); return res.status(404).json({ error: 'Not found' }); }

  const roleConfig = ROLE_CONFIGS[session.role];

  const prompt = `You are an expert technical interviewer evaluating a ${roleConfig?.label || session.role} candidate at ${session.level} level.

Question asked: ${question.question_text}
Candidate's answer: ${answer}

Evaluate the answer and return ONLY a valid JSON object — no markdown fences, no explanation, just raw JSON:
{"score":<integer 1-10>,"verdict":"<Strong|Good|Needs Work|Insufficient>","strengths":["<specific point>","<specific point>"],"improvements":["<specific point>","<specific point>"],"ideal_answer_hint":"<1-2 sentences on what a great answer includes>","follow_up":"<one natural follow-up question if relevant, otherwise null>"}

Be honest and specific. A vague answer = 3-4, solid = 7-8, exceptional = 9-10.`;

  try {
    let raw = await callGemini(prompt);
    // Robustly extract JSON — Gemini sometimes wraps in fences or adds commentary
    raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    // Extract first {...} block if there's surrounding text
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response: ' + raw);
    const feedback = JSON.parse(jsonMatch[0]);
    // Ensure required fields exist with fallbacks
    feedback.strengths = Array.isArray(feedback.strengths) ? feedback.strengths : ['Answer received'];
    feedback.improvements = Array.isArray(feedback.improvements) ? feedback.improvements : ['Keep practicing'];
    feedback.ideal_answer_hint = feedback.ideal_answer_hint || '';
    feedback.verdict = feedback.verdict || 'Good';
    feedback.score = Number(feedback.score) || 5;
    dbRun(db, 'UPDATE questions SET answer_text=?,score=?,feedback=?,answered_at=? WHERE id=?',
      [answer, feedback.score, JSON.stringify(feedback), Date.now(), questionId]);
    saveDb(db); db.close();
    res.json(feedback);
  } catch (err) {
    logGeminiError('Answer eval error:', err);
    const feedback = buildFallbackFeedback(answer);
    dbRun(db, 'UPDATE questions SET answer_text=?,score=?,feedback=?,answered_at=? WHERE id=?',
      [answer, feedback.score, JSON.stringify(feedback), Date.now(), questionId]);
    saveDb(db); db.close();
    res.json(feedback);
  }
});

// ── POST /api/sessions/:id/end ────────────────────────────────
app.post('/api/sessions/:id/end', async (req, res) => {
  const { id } = req.params;
  const db = await getDb();
  const session = dbGet(db, 'SELECT * FROM sessions WHERE id=?', [id]);
  if (!session) { db.close(); return res.status(404).json({ error: 'Not found' }); }

  const questions = dbAll(db,
    'SELECT question_number, question_text, answer_text, score FROM questions WHERE session_id=? AND answer_text IS NOT NULL ORDER BY question_number ASC',
    [id]);

  if (questions.length === 0) { db.close(); return res.status(400).json({ error: 'No answered questions' }); }

  const roleConfig = ROLE_CONFIGS[session.role];
  const context = questions.map(q =>
    `Q${q.question_number}: ${q.question_text}\nAnswer: ${q.answer_text}\nScore: ${q.score}/10`
  ).join('\n\n');

  const prompt = `You are a senior technical interviewer writing a final debrief for a ${roleConfig?.label || session.role} candidate at ${session.level} level.

Interview transcript:
${context}

Return ONLY a valid JSON object — no markdown fences, no explanation, just raw JSON:
{"overall_score":<number 1-10 with one decimal>,"hire_signal":"<Strong Hire|Hire|Borderline|No Hire>","summary":"<2-3 sentence honest overall narrative>","top_strength":"<their single biggest demonstrated strength>","top_growth_area":"<the most important thing to improve>","recommended_resources":["<specific resource 1>","<specific resource 2>","<specific resource 3>"]}`;

  try {
    let raw = await callGemini(prompt);
    raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response: ' + raw);
    const summary = JSON.parse(jsonMatch[0]);
    summary.recommended_resources = Array.isArray(summary.recommended_resources) ? summary.recommended_resources : [];
    dbRun(db, 'UPDATE sessions SET ended_at=?,overall_score=? WHERE id=?',
      [Date.now(), summary.overall_score, id]);
    saveDb(db); db.close();
    const avgScore = Math.round((questions.reduce((s, q) => s + (q.score || 0), 0) / questions.length) * 10) / 10;
    res.json({ ...summary, avg_score: avgScore, questions_answered: questions.length });
  } catch (err) {
    logGeminiError('Summary error:', err);
    const summary = buildFallbackSummary(questions);
    dbRun(db, 'UPDATE sessions SET ended_at=?,overall_score=? WHERE id=?',
      [Date.now(), summary.overall_score, id]);
    saveDb(db); db.close();
    res.json(summary);
  }
});

// ── GET /api/sessions/:id ─────────────────────────────────────
app.get('/api/sessions/:id', async (req, res) => {
  const db = await getDb();
  const session = dbGet(db, 'SELECT * FROM sessions WHERE id=?', [req.params.id]);
  if (!session) { db.close(); return res.status(404).json({ error: 'Not found' }); }
  const questions = dbAll(db, 'SELECT * FROM questions WHERE session_id=? ORDER BY question_number ASC', [req.params.id]);
  db.close();
  res.json({ ...session, questions: questions.map(q => ({ ...q, feedback: q.feedback ? JSON.parse(q.feedback) : null })) });
});

// ── GET /api/history ──────────────────────────────────────────
app.get('/api/history', async (req, res) => {
  const db = await getDb();
  const sessions = dbAll(db,
    'SELECT id,role,level,focus,started_at,ended_at,total_questions,overall_score FROM sessions ORDER BY started_at DESC LIMIT 20');
  db.close();
  res.json(sessions);
});

app.listen(PORT, () => console.log(`✓ Server on http://localhost:${PORT}`));
