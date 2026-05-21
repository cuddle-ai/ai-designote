import fs from 'fs'
import path from 'path'

const DEFAULT_PROMPT = `请基于这张截图的使用场景和界面语境，从专业 UI / 视觉设计角度，提炼 5-10 个最关键的设计关键词。
重点解析以下维度：布局结构、组件形态、字体排版、配色方案、材质质感、层级关系、交互模式。
描述需具体、可直接用于复刻或检索类似设计，避免笼统的评价性表述。

以 JSON 数组返回，不要包含其他内容：
[{"label": "术语名称（Chinese Name）", "description": "3-4行具体描述，使用中文"}]

注意：label 和 description 均使用中文。`

const VISION_MODEL = process.env.DASHSCOPE_VISION_MODEL || 'qwen3.6-plus'
const PROMPT = process.env.DASHSCOPE_PROMPT || DEFAULT_PROMPT

export interface TermResult {
  label: string
  description: string
}

export async function analyzeImage(filePath: string): Promise<TermResult[]> {
  const absolutePath = path.join(__dirname, '../../uploads', filePath)
  const imageBuffer = fs.readFileSync(absolutePath)
  const base64 = imageBuffer.toString('base64')
  const ext = path.extname(filePath).slice(1).toLowerCase()
  const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg'

  const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY!}`,
    },
    body: JSON.stringify({
      model: VISION_MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64}`,
              },
            },
            {
              type: 'text',
              text: PROMPT,
            },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const errBody = await response.text()
    throw new Error(`DashScope API error: ${response.status} ${errBody}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content ?? ''

  // Strip markdown code block wrapper if present
  const cleaned = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim()

  const jsonMatch = cleaned.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('Failed to parse response: ' + content.slice(0, 200))

  return JSON.parse(jsonMatch[0]) as TermResult[]
}
