import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import handler from './api/search.js';

// ─── Local Development Server ───
// Wraps the Vercel serverless function for local testing
// Run: node api/dev-server.js

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Mount the serverless function
app.post('/api/search', (req, res) => {
  return handler(req, res);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 loadth API server running at http://localhost:${PORT}`);
  console.log(`   POST /api/search — Search products`);
  console.log(`   GET  /api/health — Health check\n`);

  if (!process.env.GEMINI_API_KEY) {
    console.log('⚠️  GEMINI_API_KEY not set!');
    console.log('   Create a .env file with: GEMINI_API_KEY=your-key\n');
  } else {
    console.log('✅ Gemini API key configured\n');
  }
});
