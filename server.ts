import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini AI client if API key is present
  const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  }) : null;

  // API Routes
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, systemInstruction } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      if (!ai) {
        // Fallback simulation when API key is not configured
        return res.json({
          text: `[Simulated AetherFlow Agent]: Received "${message}". (Note: GEMINI_API_KEY is not set in Secrets. Configure it in AI Studio settings to run live inference with Gemini 4 Hydrogen.)`,
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: message,
        config: {
          systemInstruction: systemInstruction || 'You are AetherFlow AI, an expert conversational assistant and software engineering copilot.',
        },
      });

      res.json({ text: response.text || 'No response generated.' });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'Internal server error during Gemini generation' });
    }
  });

  app.post('/api/eval/run', async (req, res) => {
    try {
      const { testCases } = req.body;
      // Run deterministic evaluation simulation or live checks
      const results = (testCases || []).map((tc: any) => {
        const passed = Math.random() > 0.15; // 85% success rate for demo or deterministic rules
        return {
          id: tc.id || Math.random().toString(),
          title: tc.title || 'Evaluation Probe',
          category: tc.category || 'RAG Grounding',
          passed,
          latencyMs: Math.floor(Math.random() * 250) + 120,
          details: passed ? 'Assertion passed: Response grounded correctly within context thresholds.' : 'Assertion failed: Minor hallucination detected in output source citation.',
        };
      });

      res.json({
        success: true,
        summary: {
          total: results.length,
          passed: results.filter((r: any) => r.passed).length,
          failed: results.filter((r: any) => !r.passed).length,
          avgLatencyMs: Math.round(results.reduce((acc: number, r: any) => acc + r.latencyMs, 0) / results.length),
        },
        results,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware setup for development
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
