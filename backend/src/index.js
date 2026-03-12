import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

import { authMiddleware } from './middleware.js';
import authRoutes from './routes/auth.js';
import journalRoutes from './routes/journal.js';
import biodataRoutes from './routes/biodata.js';
import checklistRoutes from './routes/checklist.js';
import adminRoutes from './routes/admin.js';
import modulesRoutes from './routes/modules.js';
import rotationRoutes from './routes/rotation.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve uploaded PDFs
app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/auth/me', authMiddleware);
app.use('/api/journal', authMiddleware, journalRoutes);
app.use('/api/biodata', authMiddleware, biodataRoutes);
app.use('/api/checklist', authMiddleware, checklistRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);
app.use('/api/modules', authMiddleware, modulesRoutes);
app.use('/api/rotation', authMiddleware, rotationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`GFCF Backend running on port ${PORT}`);
});
