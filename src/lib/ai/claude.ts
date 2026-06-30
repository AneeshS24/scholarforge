import OpenAI from 'openai'

export const llm = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
  apiKey: 'ollama',
})

export const LLM_MODEL = process.env.OLLAMA_MODEL || 'llama3.2'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function generateText(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 4096,
  jsonMode = false
): Promise<string> {
  const response = await llm.chat.completions.create({
    model: LLM_MODEL,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    ...(jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
  })
  return response.choices[0]?.message?.content || ''
}
