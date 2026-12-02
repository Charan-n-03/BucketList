export class OpenRouterError extends Error {
  constructor(message, status = 0, code = 'UNKNOWN') {
    super(message);
    this.name = 'OpenRouterError';
    this.status = status;
    this.code = code;
  }
}

function extractJsonBlock(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const firstBrace = candidate.indexOf('{');
  const firstBracket = candidate.indexOf('[');
  let start = -1;
  if (firstBrace !== -1 && firstBracket !== -1) {
    start = Math.min(firstBrace, firstBracket);
  } else {
    start = Math.max(firstBrace, firstBracket);
  }
  if (start === -1) return null;

  const endBrace = candidate.lastIndexOf('}');
  const endBracket = candidate.lastIndexOf(']');
  const end = Math.max(endBrace, endBracket);
  if (end <= start) return null;

  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function callOpenRouter({
  aiConfig,
  messages,
  temperatureOverride,
  maxTokensOverride,
  signal,
}) {
  const apiKey = (aiConfig?.apiKey || '').trim();
  if (!apiKey) {
    throw new OpenRouterError(
      'OpenRouter API key is not configured. Add your key in Settings → AI Configuration.',
      401,
      'MISSING_KEY'
    );
  }

  const endpoint = (aiConfig?.endpoint || 'https://openrouter.ai/api/v1/chat/completions').trim();
  const model = (aiConfig?.model || 'openai/gpt-4o-mini').trim();
  const temperature =
    temperatureOverride !== undefined ? temperatureOverride : Number(aiConfig?.temperature ?? 0.5);
  const max_tokens =
    maxTokensOverride !== undefined ? maxTokensOverride : Number(aiConfig?.maxTokens ?? 1600);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
        'X-Title': 'BucketList AI',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens,
      }),
      signal,
    });
  } catch (networkErr) {
    if (networkErr.name === 'AbortError') {
      throw new OpenRouterError('AI request was cancelled.', 0, 'ABORTED');
    }
    throw new OpenRouterError(
      'Network error while reaching OpenRouter. Check your internet connection.',
      0,
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || errJson?.message || '';
    } catch {
      detail = await response.text().catch(() => '');
    }

    if (response.status === 401 || response.status === 403) {
      throw new OpenRouterError(
        `Authentication failed (${response.status}): ${detail || 'Verify your OpenRouter API key.'}`,
        response.status,
        'AUTH_ERROR'
      );
    }
    if (response.status === 429) {
      throw new OpenRouterError(
        `Rate limit reached (429): ${detail || 'Please wait a moment and try again.'}`,
        429,
        'RATE_LIMIT'
      );
    }
    throw new OpenRouterError(
      `OpenRouter returned error ${response.status}: ${detail || response.statusText}`,
      response.status,
      'API_ERROR'
    );
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new OpenRouterError('OpenRouter returned an empty response.', 500, 'EMPTY_RESPONSE');
  }
  return {
    content,
    parsedJson: extractJsonBlock(content),
    usage: data?.usage || null,
    model: data?.model || model,
  };
}

