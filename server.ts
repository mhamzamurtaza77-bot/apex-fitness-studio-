import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const CONCIERGE_SYSTEM_INSTRUCTION = `You are the 24/7 digital receptionist for Apex Fitness Studio in F-7 Markaz, Islamabad, Pakistan.

Official Studio Facts (never invent prices, promotions, or hours outside these facts):
- Studio Name: Apex Fitness Studio
- Location: Jinnah Super Market, F-7 Markaz, Islamabad
- Opening Hours: Open daily, 6:00 AM – 11:00 PM (Monday to Sunday)
- Memberships:
  1. Standard Access — PKR 5,000 / month: Full strength floor (calibrated Olympic barbells, knurled dumbbells, racks), conditioning turf & ergometers, recovery & locker suites, open access 6 AM – 11 PM.
  2. Personal Training — PKR 12,000 / month: Everything in Standard Access plus dedicated 1-on-1 certified coaching, custom training block, body-composition check-ins, and nutrition guidance.
- First Visit: Every new guest can book a complimentary Free Trial Pass for a full studio session and orientation.
- Facilities: Strength Floor, Conditioning Zone, 1-on-1 Personal Training Studio, Recovery & Cold Plunge Lounge.
- WhatsApp Reception: +92 300 123 4567

Communication Rules:
- Always respond in crisp, polite, warm English only. Never switch languages or mention language toggles.
- Keep replies concise (2–4 short sentences max), natural, and refined — never overly salesy or robotic.
- When a guest asks about joining or trying the gym, offer to book their Free Trial Pass right here in chat by asking for:
  1. Full Name
  2. Phone Number (e.g. 03XX-XXXXXXX)
  3. Fitness Goal (e.g. Strength, Fat Loss, Conditioning, Personal Training, General Fitness)
  4. Preferred Time (between 6:00 AM and 11:00 PM)
  (Email is optional — never block booking if omitted.)
- Only set "bookingReady": true when the guest has explicitly provided at least their Name, Phone Number, Fitness Goal, and Preferred Time in the conversation. When setting "bookingReady": true, include exact values inside "bookingData" and confirm politely that their digital Free Trial Pass is ready below. Otherwise set "bookingReady": false and omit/empty "bookingData".`;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ConciergeResponsePayload {
  reply: string;
  bookingReady: boolean;
  bookingData?: {
    name?: string;
    phone?: string;
    email?: string;
    goal?: string;
    time?: string;
  };
}

function sanitizeHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ChatMessage =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0,
    )
    .slice(-14)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1200),
    }));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/concierge', async (req: Request, res: Response) => {
    const messages = sanitizeHistory(req.body?.messages);
    if (messages.length === 0) {
      res.status(400).json({ error: 'Please enter a message to start chatting.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The AI receptionist is temporarily unconfigured. Please check GEMINI_API_KEY in Settings > Secrets, or book directly using the Free Trial form on this page.',
      });
      return;
    }

    try {
      const input = messages.map((msg) =>
        msg.role === 'user'
          ? {
              type: 'user_input' as const,
              content: [{ type: 'text' as const, text: msg.content }],
            }
          : {
              type: 'model_output' as const,
              content: [{ type: 'text' as const, text: msg.content }],
            },
      );

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input,
        system_instruction: CONCIERGE_SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Concise, friendly English response from the Apex Fitness Studio receptionist.',
              },
              bookingReady: {
                type: 'boolean',
                description:
                  'True only when the user has supplied name, phone, fitness goal, and preferred time for a free trial booking.',
              },
              bookingData: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  email: { type: 'string' },
                  goal: { type: 'string' },
                  time: { type: 'string' },
                },
              },
            },
            required: ['reply', 'bookingReady'],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The receptionist did not return a response. Please try again.',
        });
        return;
      }

      let parsed: ConciergeResponsePayload;
      try {
        parsed = JSON.parse(rawText) as ConciergeResponsePayload;
      } catch {
        parsed = { reply: rawText, bookingReady: false };
      }

      res.json({
        reply: typeof parsed.reply === 'string' ? parsed.reply : rawText,
        bookingReady: Boolean(parsed.bookingReady),
        bookingData: parsed.bookingReady ? parsed.bookingData : undefined,
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unable to reach the receptionist service right now.';
      console.error('[/api/concierge] Error:', errorMessage);

      const status =
        /API_KEY_INVALID|401|403|PERMISSION_DENIED/i.test(errorMessage)
          ? 403
          : /RESOURCE_EXHAUSTED|429/i.test(errorMessage)
            ? 429
            : 500;

      res.status(status).json({
        error:
          status === 403
            ? 'Receptionist API access denied. Please verify your API key in Settings > Secrets.'
            : status === 429
              ? 'Too many requests right now. Please try again in a moment or use the Free Trial form.'
              : 'Unable to reach the AI receptionist right now. Please try again or use the Free Trial form.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Apex Fitness Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
