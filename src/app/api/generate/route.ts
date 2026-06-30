import { NextRequest, NextResponse } from 'next/server'
import { db, LOCAL_USER, newId } from '@/lib/db'
import { retrieveRelevantChunks } from '@/lib/ai/rag'
import { generateText } from '@/lib/ai/claude'

const SYSTEM_PROMPTS = {
  notes: (subject: string) => `You are an expert academic content creator for ${subject}.
Generate structured, comprehensive study notes from the provided material.
Format with clear headings, bullet points, and key definitions highlighted.
Focus on exam-relevant content. Be thorough but concise.`,

  quiz: (subject: string) => `You are an expert exam question creator for ${subject}.
Generate high-quality quiz questions from the provided material.
Return a JSON object with this structure:
{
  "title": "Quiz title",
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "answer": "A",
      "explanation": "Why this is correct"
    }
  ]
}
Mix MCQ and true/false questions. Make questions progressively harder.`,

  viva: (subject: string) => `You are preparing a student for a viva voce exam in ${subject}.
Generate likely viva questions with model answers from the provided material.
Return JSON:
{
  "title": "Viva Questions",
  "questions": [
    {
      "id": 1,
      "question": "Question",
      "answer": "Concise model answer",
      "followup": "Possible follow-up question",
      "difficulty": "easy|medium|hard"
    }
  ]
}`,

  summary: (subject: string) => `You are an expert at creating concise study summaries for ${subject}.
Create a quick-revision cheat sheet with:
- Key concepts and definitions
- Important formulas or rules (if applicable)
- Common exam topics
- Must-remember points
Format as structured markdown.`,

  flashcards: (subject: string) => `You are creating flashcards for ${subject} exam prep.
Return JSON:
{
  "title": "Flashcard Set",
  "cards": [
    {
      "id": 1,
      "front": "Term or question",
      "back": "Definition or answer",
      "category": "Topic category"
    }
  ]
}
Create 15-20 high-value flashcards covering key concepts.`,

  plan: (subject: string) => `You are an academic study planner for ${subject}.
Create a detailed study plan based on the material provided.
Return JSON:
{
  "title": "Study Plan",
  "duration": "7-day or 30-day",
  "overview": "Brief plan overview",
  "days": [
    {
      "day": 1,
      "date_label": "Day 1",
      "title": "Topic focus",
      "tasks": ["Task 1", "Task 2"],
      "estimated_hours": 2,
      "priority": "high|medium|low"
    }
  ],
  "tips": ["Study tip 1", "Study tip 2"]
}`,
}

export async function POST(request: NextRequest) {
  try {
    const { contentType, subjectId, subjectName, prompt, planType } = await request.json()
    if (!contentType || !subjectId) {
      return NextResponse.json({ error: 'Missing contentType or subjectId' }, { status: 400 })
    }

    const query = prompt || `Generate comprehensive ${contentType} for ${subjectName || 'this subject'}`
    const chunks = await retrieveRelevantChunks(query, subjectId, LOCAL_USER.id, 10)
    const context = chunks.length > 0
      ? chunks.map(c => c.content).join('\n\n---\n\n')
      : 'No documents uploaded yet. Generate based on the subject name.'

    const systemPromptFn = SYSTEM_PROMPTS[contentType as keyof typeof SYSTEM_PROMPTS]
    if (!systemPromptFn) {
      return NextResponse.json({ error: 'Invalid contentType' }, { status: 400 })
    }

    const basePrompt = systemPromptFn(subjectName || 'the subject')
    const systemPrompt = isJsonType
      ? `You are a JSON API. Respond with ONLY valid JSON — no explanation, no markdown, no code fences. ${basePrompt}`
      : basePrompt
    const userMessage = `Based on this study material:\n\n${context}\n\n${
      contentType === 'plan'
        ? `Create a ${planType || '7-day'} study plan.`
        : `Generate ${contentType} covering all important topics.`
    }${prompt ? `\n\nAdditional instruction: ${prompt}` : ''}`

    const isJsonType = ['quiz', 'viva', 'flashcards', 'plan'].includes(contentType)
    const response = await generateText(systemPrompt, userMessage, 6000, isJsonType)

    let parsedContent: unknown = response
    if (['quiz', 'viva', 'flashcards', 'plan'].includes(contentType)) {
      try {
        // Strip markdown code fences if present
        const stripped = response.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '')
        const jsonMatch = stripped.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          parsedContent = JSON.parse(jsonMatch[0])
        } else {
          console.error('No JSON object found in LLM response:', response.slice(0, 500))
          parsedContent = { raw: response }
        }
      } catch (e) {
        console.error('JSON parse failed:', e, '\nRaw response:', response.slice(0, 500))
        parsedContent = { raw: response }
      }
    }

    if (contentType === 'notes' || contentType === 'summary') {
      parsedContent = { text: response }
    }

    const id = newId()
    const title = `${subjectName || 'Subject'} — ${contentType.charAt(0).toUpperCase() + contentType.slice(1)}`
    db.prepare(`
      INSERT INTO generated_content (id, subject_id, user_id, content_type, title, content)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, subjectId, LOCAL_USER.id, contentType, title, JSON.stringify(parsedContent))

    return NextResponse.json({ success: true, content: parsedContent, id })
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
