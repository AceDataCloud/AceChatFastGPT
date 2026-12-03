const endpoint = 'https://api.acedata.cloud/aichat2/conversations';
const defaultModel = 'gpt-4.1-mini';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AskInput = { model?: string; question: string; preset?: string; confirmed?: boolean };
export type AskOutput = {
  answer: string;
  conversationId: string;
  terminalReason: 'completed' | 'natural_stop' | 'unreported';
  promptTokens: number | null;
  completionTokens: number | null;
  traceId: string;
};

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function tokens(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export async function ask(input: AskInput, apiKey: string): Promise<AskOutput> {
  const key = typeof apiKey === 'string' ? apiKey.trim() : '';
  const model = input.model == null ? defaultModel : typeof input.model === 'string' ? input.model.trim() : '';
  const question = typeof input.question === 'string' ? input.question.trim() : '';
  const preset = input.preset == null ? '' : typeof input.preset === 'string' ? input.preset.trim() : null;
  if (!key || /^Bearer\s/i.test(key)) throw new Error('Enter the application API key without the Bearer prefix.');
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(model) || /(?:^gpt-image(?:[-.:]|$)|-image(?:[-.:]|$))/i.test(model)) {
    throw new Error('Enter an available Ace Chat text model.');
  }
  if (!question || question.length > 8000) throw new Error('Enter a question up to 8000 characters.');
  if (preset === null || preset.length > 4000) throw new Error('Enter an instruction up to 4000 characters.');
  if (input.confirmed !== true) throw new Error('Confirm the billable request before running this tool.');

  // No conversation ID is accepted or stored by the plugin. Each workflow run
  // starts a fresh request and asks the service not to use account memory.
  const payload = {
    action: 'chat', model, question, stateful: false, memory_enabled: false,
    unattended_policy: { allowed_skills: [], allowed_mcp_servers: [] },
    ...(preset ? { preset } : {})
  };
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), redirect: 'error', signal: AbortSignal.timeout(120_000)
    });
  } catch {
    throw new Error('Could not confirm the Ace Chat request. It may still be running and may consume credits. Check the original application request before retrying.');
  }
  if (!response.ok) throw new Error(`Ace Data Cloud HTTP ${response.status}. Check application access and the original request.`);
  let raw: unknown;
  try { raw = await response.json(); } catch { throw new Error('Ace Data Cloud returned invalid JSON.'); }
  const body = object(raw);
  const id = typeof body?.id === 'string' && uuid.test(body.id) ? body.id : '';
  if (!body || body.error || !id) throw new Error('Ace Data Cloud did not return a usable conversation ID.');
  const reason = body.terminal_reason;
  if (reason != null && reason !== 'completed' && reason !== 'natural_stop') {
    throw new Error(`Ace Chat did not complete the turn. Check conversation ${id} before retrying.`);
  }
  if (typeof body.answer !== 'string' || !body.answer.trim()) {
    throw new Error(`Ace Chat did not return an answer. Check conversation ${id} before retrying.`);
  }
  const usage = object(body.usage);
  const rawTrace = typeof body.trace_id === 'string' ? body.trace_id : response.headers.get('x-trace-id') ?? '';
  const traceId = /^[A-Za-z0-9._:-]{1,128}$/.test(rawTrace) ? rawTrace : '';
  return {
    answer: body.answer, conversationId: id,
    terminalReason: reason === 'completed' || reason === 'natural_stop' ? reason : 'unreported',
    promptTokens: tokens(usage?.prompt_tokens), completionTokens: tokens(usage?.completion_tokens), traceId
  };
}
