import type { ContentItem, GlobalSettings } from '../types';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIResponse {
  choices?: Array<{
    message?: { content?: string };
  }>;
  error?: { message: string };
}

async function chatCompletion(
  settings: GlobalSettings,
  messages: ChatMessage[],
  temperature: number,
  maxTokens: number
): Promise<string> {
  const { apiKey, baseUrl, model } = settings;

  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    const msg = errBody?.error?.message || `API error: ${res.status} ${res.statusText}`;
    throw new Error(msg);
  }

  const data: OpenAIResponse = await res.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  return data.choices?.[0]?.message?.content ?? '';
}

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const DISCOVERY_SYSTEM_PROMPT = `You are a content discovery engine. Always respond with a valid JSON array of objects. Each object must have these fields: "title" (string), "subtitle" (string - date or price), "url" (string), "source" (string - website name), "description" (string - brief summary). Do NOT wrap the JSON in markdown code blocks. Return ONLY the raw JSON array.`;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message: string };
}

/**
 * Discovery via Gemini native API with googleSearch tool.
 * This gives real-time web results — URLs, dates, and data are live.
 */
async function discoverWithGoogleSearch(
  geminiKey: string,
  discoveryPrompt: string
): Promise<string> {
  const payload = {
    contents: [
      { role: 'user', parts: [{ text: discoveryPrompt }] },
    ],
    tools: [{ googleSearch: {} }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4096,
    },
    systemInstruction: {
      parts: [{ text: DISCOVERY_SYSTEM_PROMPT }],
    },
  };

  const res = await fetch(
    `${GEMINI_API_BASE}/gemini-2.0-flash:generateContent?key=${geminiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );

  const data: GeminiResponse = await res.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  return data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text)
    .join('') ?? '';
}

function parseDiscoveryResults(text: string, projectId: string): ContentItem[] {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  let parsed: Array<Record<string, string>>;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('Failed to parse AI response as JSON. Raw: ' + cleaned.slice(0, 200));
  }

  return parsed.map((item) => ({
    id: crypto.randomUUID(),
    projectId,
    status: 'RAW' as const,
    title: item.title || 'Untitled',
    subtitle: item.subtitle || item.price || item.date || '',
    url: item.url || '',
    source: item.source || 'Unknown',
    image: null,
    summary_raw: JSON.stringify(item),
    content_enriched: '',
  }));
}

export const AIService = {
  /**
   * Discover content. Uses Gemini + Google Search for live data when a Gemini key is available.
   * Falls back to the configured AI provider (no live search) otherwise.
   */
  async discover(
    settings: GlobalSettings,
    discoveryPrompt: string,
    projectId: string
  ): Promise<ContentItem[]> {
    // Prefer Gemini with live Google Search
    if (settings.geminiKey) {
      const text = await discoverWithGoogleSearch(settings.geminiKey, discoveryPrompt);
      return parseDiscoveryResults(text, projectId);
    }

    // Fallback: use configured provider (no live search)
    const text = await chatCompletion(
      settings,
      [
        { role: 'system', content: DISCOVERY_SYSTEM_PROMPT },
        { role: 'user', content: discoveryPrompt },
      ],
      0.7,
      4096
    );

    return parseDiscoveryResults(text, projectId);
  },

  async enrich(
    settings: GlobalSettings,
    enrichmentPrompt: string,
    item: ContentItem
  ): Promise<string> {
    return chatCompletion(
      settings,
      [
        {
          role: 'user',
          content: `${enrichmentPrompt}\n\nHere is the content data to transform:\n${item.summary_raw}`,
        },
      ],
      0.8,
      2048
    );
  },

  async broadcast(
    telegramToken: string,
    chatId: string,
    message: string
  ): Promise<boolean> {
    if (!telegramToken || !chatId) {
      console.log('[CuratorBot] Broadcast simulated (no token/chatId):', message);
      return true;
    }

    try {
      const res = await fetch(
        `https://api.telegram.org/bot${telegramToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'HTML',
          }),
        }
      );
      const data = await res.json();
      if (!data.ok) {
        throw new Error(data.description || 'Telegram API error');
      }
      return true;
    } catch (err) {
      console.error('[CuratorBot] Telegram broadcast failed:', err);
      throw err;
    }
  },
};
