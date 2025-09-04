import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './prisma.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// Users
app.post('/api/users', async (req, res) => {
  try {
    const { username, displayName, phone } = req.body;
    if(!username) return res.status(400).json({ error: 'username required' });
    const u = await prisma.user.create({ data: { username, displayName, phone } });
    res.status(201).json(u);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'username_taken' });
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.get('/api/users/check-username', async (req, res) => {
  const u = String(req.query.u || '').trim();
  if (!u) return res.json({ available: false });
  const existing = await prisma.user.findUnique({ where: { username: u } });
  res.json({ available: !existing });
});

app.get('/api/users/suggest', async (req, res) => {
  const name = String(req.query.name || '').trim();
  if (!name) return res.json({ suggestions: [] });
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '').slice(0,20) || 'user';
  const suggestions = [];
  for (let i = 0; i < 10 && suggestions.length < 5; i++) {
    const s = base + (i === 0 ? '' : ('_' + (Math.floor(Math.random() * 900) + 100)));
    const ex = await prisma.user.findUnique({ where: { username: s } });
    if (!ex) suggestions.push(s);
  }
  res.json({ suggestions });
});

// Sessions
app.get('/api/sessions', async (req, res) => {
  const sessions = await prisma.session.findMany({
    orderBy: { date_start: 'asc' },
    include: { host: true, participants: { include: { user: true } } }
  });
  res.json(sessions);
});

app.post('/api/sessions', async (req, res) => {
  try {
    const { title, description, date_start, date_end, location, max_players, hostId } = req.body;
    if (!title || !date_start || !hostId) return res.status(400).json({ error: 'missing' });
    const s = await prisma.session.create({
      data: {
        title,
        description,
        date_start: new Date(date_start),
        date_end: date_end ? new Date(date_end) : null,
        location,
        max_players,
        hostId
      },
      include: { host: true }
    });
    res.status(201).json(s);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.post('/api/sessions/:id/join', async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const userId = Number(req.body.userId);
    if (!sessionId || !userId) return res.status(400).json({ error: 'missing' });
    const sp = await prisma.sessionParticipant.create({ data: { sessionId, userId, status: 'joined' } });
    res.status(201).json(sp);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'already_joined' });
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

app.post('/api/sessions/:id/leave', async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    const userId = Number(req.body.userId);
    const rec = await prisma.sessionParticipant.findUnique({ where: { sessionId_userId: { sessionId, userId } } });
    if (!rec) return res.status(404).json({ error: 'not_joined' });
    await prisma.sessionParticipant.delete({ where: { id: rec.id } });
    res.status(204).end();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal' });
  }
});

// KinhPhi endpoints (from Excel)
app.get('/api/kinhphi', async (req, res) => {
  const rows = await prisma.kinhPhi.findMany({ orderBy: { ngay: 'desc' } });
  res.json(rows);
});

// import-readiness test endpoint
app.get('/api/import-status', async (req, res) => {
  const cnt = await prisma.kinhPhi.count();
  res.json({ count: cnt });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server listening on ${port}`));
