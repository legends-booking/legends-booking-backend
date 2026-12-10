import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import { query } from './src/db/pool.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import authRoutes from './src/routes/auth.routes.js';
import membersRoutes from './src/routes/members.routes.js';
import membershipPlansRoutes from './src/routes/membershipPlans.routes.js';
import classesRoutes from './src/routes/classes/classes.routes.js';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.set('trust proxy', 1); // behind Nginx on the OCI VM

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
    maxAge: 600, // 10 minutes
  })
);
app.use(express.json());
app.use(cookieParser());


app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/members', membersRoutes);
app.use('/membership-plans', membershipPlansRoutes);
app.use('/classes', classesRoutes);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '7d',
  index: false,
  setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
}));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

(async()=>{
  try{
    await query('select 1',[]);
    console.log("Connected to DB")
  }catch(err){
    console.log("Error in connecting to db: ",err.message)
    process.exit(1)
  }
})();
app.listen(PORT, () => {
  console.log(`Legends booking backend listening on port ${PORT}`);
});
