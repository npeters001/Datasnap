import { getAnthropicClient } from './client'
import { SYSTEM_PROMPT, buildUserPrompt } from './prompts'
import { ExtractionResultSchema } from './schemas'
import type { ParsedFile, ExtractionResult } from '@/types/conversion'
import { z } from 'zod/v4'
import type Anthropic from '@anthropic-ai/sdk'

export async function extractData(
  source: ParsedFile,
  exampleCsv: string
): Promise<ExtractionResult> {
  const client = getAnthropicClient()
  const isImage = source.type === 'image'
  const userText = buildUserPrompt(source.content, exampleCsv, isImage)

  // Build message content
  const content: Anthropic.MessageCreateParams['messages'][0]['content'] = []

  if (isImage && source.mediaType) {
    (content as Anthropic.ImageBlockParam[]).push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: source.mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
        data: source.content,
      },
    })
  }

  // For text-based sources, include the source data in the prompt
  if (!isImage) {
    (content as Anthropic.TextBlockParam[]).push({
      type: 'text',
      text: `Source document content:\n\n${source.content}\n\n---\n\n${userText}`,
    })
  } else {
    (content as Anthropic.TextBlockParam[]).push({
      type: 'text',
      text: userText,
    })
  }

  const jsonSchema = z.toJSONSchema(ExtractionResultSchema)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content },
    ],
    tools: [
      {
        name: 'extraction_result',
        description: 'Return the extracted data in the required format',
        input_schema: jsonSchema as Anthropic.Tool['input_schema'],
      },
    ],
    tool_choice: { type: 'tool', name: 'extraction_result' },
  })

  // Extract the tool use result
  const toolUseBlock = response.content.find((block) => block.type === 'tool_use')
  if (!toolUseBlock || toolUseBlock.type !== 'tool_use') {
    throw new Error('No extraction result returned from AI')
  }

  // Validate with Zod
  const parsed = ExtractionResultSchema.parse(toolUseBlock.input)
  return parsed as ExtractionResult
}
