import { createToolHandler, defineTool, type InputSchemaMetaType, type OutputSchemaMetaType, type SecretSchemaMetaType } from '@fastgpt-plugin/sdk-factory';
import z from 'zod';
import { ask } from './src/client.ts';

const handler = createToolHandler({
  secretSchema: z.object({
    apiKey: z.string().min(1).meta({ title: 'Ace Data Cloud API key', description: 'Application key without Bearer.', isSecret: true } satisfies SecretSchemaMetaType)
  }),
  inputSchema: z.object({
    model: z.string().trim().min(1).max(128).default('gpt-4.1-mini').meta({ title: 'Ace Chat text model', description: 'A text model available to your application.' } satisfies InputSchemaMetaType),
    question: z.string().trim().min(1).max(8000).meta({ title: 'Question', description: 'Text from this workflow run.', isToolParam: true } satisfies InputSchemaMetaType),
    preset: z.string().trim().max(4000).default('').meta({ title: 'Instruction', description: 'Optional instruction for this request.' } satisfies InputSchemaMetaType),
    confirmed: z.boolean().default(false).meta({ title: 'Confirm billable request', description: 'Enable after confirming this request can use credits.' } satisfies InputSchemaMetaType)
  }),
  outputSchema: z.object({
    answer: z.string().meta({ title: 'Answer text' } satisfies OutputSchemaMetaType),
    conversationId: z.string().meta({ title: 'New conversation ID' } satisfies OutputSchemaMetaType),
    terminalReason: z.enum(['completed', 'natural_stop', 'unreported']).meta({ title: 'Terminal reason' } satisfies OutputSchemaMetaType),
    promptTokens: z.number().nullable().meta({ title: 'Reported prompt tokens' } satisfies OutputSchemaMetaType),
    completionTokens: z.number().nullable().meta({ title: 'Reported completion tokens' } satisfies OutputSchemaMetaType),
    traceId: z.string().meta({ title: 'Trace ID' } satisfies OutputSchemaMetaType)
  }),
  handler: async (input, ctx) => ask(input, ctx.secrets?.apiKey ?? '')
});

export default defineTool({
  manifest: {
    pluginId: 'acedataAceChat', version: '0.1.1',
    name: { en: 'Ace Chat', 'zh-CN': 'Ace Chat 对话' },
    description: { en: 'Ask a fresh Ace Chat question from a FastGPT workflow with your own application key.', 'zh-CN': '使用应用密钥在 FastGPT 工作流中发起一次新的 Ace Chat 对话。' },
    versionDescription: { en: 'Clarify shared-key and stop behavior', 'zh-CN': '说明共享密钥及停止行为' },
    author: 'Ace Data Cloud', repoUrl: 'https://github.com/AceDataCloud/AceChatFastGPT',
    tutorialUrl: 'https://github.com/AceDataCloud/AceChatFastGPT#quick-start', tags: ['productivity'], permission: []
  },
  handler
});
