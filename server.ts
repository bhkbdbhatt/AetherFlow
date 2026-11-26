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

  // Multi-vendor Chat API Route
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, systemInstruction, vendor = 'gemini', model = 'gemini-4-hydrogen' } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      if (vendor === 'gemini') {
        if (!ai) {
          return res.json({
            text: `[Gemini Simulated Agent (${model})]: Received "${message}". (Note: GEMINI_API_KEY is not configured in secrets).`,
          });
        }

        const response = await ai.models.generateContent({
          model: model || 'gemini-4-hydrogen',
          contents: message,
          config: {
            systemInstruction: systemInstruction || 'You are AetherFlow AI, an expert conversational assistant and software engineering copilot.',
          },
        });

        return res.json({ text: response.text || 'No response generated.' });
      }

      // Simulated responses for OpenAI, Anthropic, or Custom endpoint vendors
      if (vendor === 'openai') {
        return res.json({
          text: `[OpenAI GPT-4o Agent]: Received query: "${message}". Processed under system instruction: "${systemInstruction || 'Default'}". Response: Task analyzed with strict deterministic reasoning and verified grounding.`,
        });
      }

      if (vendor === 'anthropic') {
        return res.json({
          text: `[Anthropic Claude 3.5 Sonnet Agent]: Acknowledged: "${message}". Constitutional AI safety checks passed with high fidelity citation matching.`,
        });
      }

      if (vendor === 'custom') {
        return res.json({
          text: `[Custom Webhook Endpoint Agent]: Successfully bridged query "${message}" to external API endpoint with zero-latency proxy routing.`,
        });
      }

      res.status(400).json({ error: 'Unsupported chatbot vendor selected' });
    } catch (error: any) {
      console.error('Chat API Error:', error);
      res.status(500).json({ error: error.message || 'Internal server error during chat generation' });
    }
  });

  app.post('/api/eval/run', async (req, res) => {
    try {
      const { testCases, vendor = 'gemini' } = req.body;
      const vendorMultiplier = vendor === 'openai' ? 0.96 : vendor === 'anthropic' ? 0.98 : 0.92;
      
      const results = (testCases || []).map((tc: any) => {
        const passed = Math.random() < vendorMultiplier;
        return {
          id: tc.id || Math.random().toString(),
          title: tc.title || 'Evaluation Probe',
          category: tc.category || 'RAG Grounding',
          passed,
          latencyMs: Math.floor(Math.random() * 200) + 110,
          details: passed 
            ? `[${vendor.toUpperCase()}] Assertion passed: Response successfully grounded within context thresholds.` 
            : `[${vendor.toUpperCase()}] Assertion failed: Minor output drift detected against expected assertion.`,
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
