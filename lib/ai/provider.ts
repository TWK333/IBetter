import { createOpenAI } from '@ai-sdk/openai';

/**
 * Singleton OpenAI provider instance.
 * Uses OPENAI_API_KEY from environment (server-only).
 */
export const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY ?? '',
  compatibility: 'strict',
});
