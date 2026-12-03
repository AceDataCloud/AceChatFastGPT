import { afterEach, expect, test, vi } from 'vitest';
import { ask } from './client.js';

const id = 'f2f4b3e8-0c0a-4d3a-aaa2-7ff80c0a1c44';
const input = { question: 'Summarize these notes.', confirmed: true };
afterEach(() => vi.unstubAllGlobals());

test('makes one fresh request with history and account memory disabled', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ id, answer: 'Summary.', terminal_reason: 'completed', usage: { prompt_tokens: 8, completion_tokens: 3 } }, { headers: { 'x-trace-id': 'trace-fixture' } }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(ask(input, 'fixture-key')).resolves.toEqual({ answer: 'Summary.', conversationId: id, terminalReason: 'completed', promptTokens: 8, completionTokens: 3, traceId: 'trace-fixture' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://api.acedata.cloud/aichat2/conversations');
  expect(options.redirect).toBe('error');
  expect(options.headers.Authorization).toBe('Bearer fixture-key');
  expect(JSON.parse(options.body)).toEqual({ action: 'chat', model: 'gpt-4.1-mini', question: input.question, stateful: false, memory_enabled: false, unattended_policy: { allowed_skills: [], allowed_mcp_servers: [] } });
});

test('does not send an unconfirmed, malformed, or image-model request', async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  await expect(ask({ ...input, confirmed: false }, 'fixture-key')).rejects.toThrow('Confirm');
  await expect(ask({ ...input, question: 'x'.repeat(8001) }, 'fixture-key')).rejects.toThrow('8000');
  await expect(ask({ ...input, model: 'gpt-image-1' }, 'fixture-key')).rejects.toThrow('text model');
  await expect(ask({ ...input, model: 'gemini-3.1-flash-image-preview' }, 'fixture-key')).rejects.toThrow('text model');
  await expect(ask(input, 'Bearer fixture-key')).rejects.toThrow('without the Bearer prefix');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('passes an explicit model and instruction and reports an absent terminal reason', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ id, answer: 'Hello.' }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(ask({ ...input, model: 'claude-sonnet-4-6', preset: 'Be concise.' }, 'fixture-key')).resolves.toMatchObject({ terminalReason: 'unreported', promptTokens: null, completionTokens: null });
  const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
  expect(body).toMatchObject({ model: 'claude-sonnet-4-6', preset: 'Be concise.', stateful: false, memory_enabled: false });
  expect(body).not.toHaveProperty('id');
});

test('does not treat incomplete turns or invalid IDs as completed answers', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id, answer: 'Partial.', terminal_reason: 'max_turns' }))
    .mockResolvedValueOnce(Response.json({ id: 'invalid id', answer: 'Text.' }))
    .mockResolvedValueOnce(Response.json({ id, answer: '', terminal_reason: 'completed' }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(ask(input, 'fixture-key')).rejects.toThrow(`Check conversation ${id}`);
  await expect(ask(input, 'fixture-key')).rejects.toThrow('usable conversation ID');
  await expect(ask(input, 'fixture-key')).rejects.toThrow(`Check conversation ${id}`);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

test('sanitizes API failures and never retries ambiguous transport errors', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ error: 'private fixture diagnostics' }, { status: 429 }))
    .mockRejectedValueOnce(new DOMException('Timed out with fixture-key', 'TimeoutError'));
  vi.stubGlobal('fetch', fetchMock);
  await expect(ask(input, 'fixture-key')).rejects.toThrow('HTTP 429');
  await expect(ask(input, 'fixture-key')).rejects.toThrow('may still be running and may consume credits');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
