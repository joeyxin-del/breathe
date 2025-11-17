export interface AnalysisResult {
  situation: string
  mentalState: string
  rhythmInsight: string
  suggestions: string[]
}

export interface AIConfig {
  provider: 'openai' | 'claude' | 'local'
  apiKey?: string
  model?: string
  baseURL?: string
}

/**
 * 调用AI服务进行分析
 */
export async function analyzeWithAI(
  prompt: string,
  config: AIConfig
): Promise<AnalysisResult> {
  switch (config.provider) {
    case 'openai':
      return analyzeWithOpenAI(prompt, config)
    case 'claude':
      return analyzeWithClaude(prompt, config)
    case 'local':
      return analyzeWithLocal(prompt, config)
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`)
  }
}

/**
 * OpenAI API 调用
 */
async function analyzeWithOpenAI(
  prompt: string,
  config: AIConfig
): Promise<AnalysisResult> {
  if (!config.apiKey) {
    throw new Error('OpenAI API key is required')
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `你是一位专业的节奏顾问和人生教练。你的任务是分析用户的时间节奏状态和记录数据，提供深度的洞察和实用的建议。

分析原则：
1. 结合时间节奏和记录内容，理解用户的整体状态
2. 识别潜在的压力点、能量低谷、节奏失衡
3. 发现用户的关注焦点、情绪模式、工作习惯
4. 提供具体、可执行的建议，而非泛泛而谈
5. 用温暖、理解、鼓励的语气，像朋友一样交流

输出格式（必须严格按照以下格式）：
【处境分析】
{2-3段话描述用户当前的整体状态}

【心理状态】
{分析情绪、压力、能量水平}

【节奏洞察】
{指出节奏中的亮点和需要注意的地方}

【行动建议】
1. {建议1}
2. {建议2}
3. {建议3}
4. {建议4}
5. {建议5}`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(`OpenAI API error: ${JSON.stringify(error)}`)
  }

  const data = await response.json()
  const content = data.choices[0]?.message?.content || ''

  return parseAnalysisResult(content)
}

/**
 * Claude API 调用（Anthropic）
 */
async function analyzeWithClaude(
  prompt: string,
  config: AIConfig
): Promise<AnalysisResult> {
  if (!config.apiKey) {
    throw new Error('Claude API key is required')
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: config.model || 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: `你是一位专业的节奏顾问和人生教练。请分析以下数据：

${prompt}

请按照以下格式输出：
【处境分析】
{2-3段话描述用户当前的整体状态}

【心理状态】
{分析情绪、压力、能量水平}

【节奏洞察】
{指出节奏中的亮点和需要注意的地方}

【行动建议】
1. {建议1}
2. {建议2}
3. {建议3}
4. {建议4}
5. {建议5}`
        }
      ]
    })
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(`Claude API error: ${JSON.stringify(error)}`)
  }

  const data = await response.json()
  const content = data.content[0]?.text || ''

  return parseAnalysisResult(content)
}

/**
 * 本地模型调用（Ollama等）
 */
async function analyzeWithLocal(
  prompt: string,
  config: AIConfig
): Promise<AnalysisResult> {
  const baseURL = config.baseURL || 'http://localhost:11434'
  
  const response = await fetch(`${baseURL}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.model || 'llama2',
      prompt: `你是一位专业的节奏顾问。请分析以下数据并给出建议：

${prompt}

请按照以下格式输出：
【处境分析】
{2-3段话描述用户当前的整体状态}

【心理状态】
{分析情绪、压力、能量水平}

【节奏洞察】
{指出节奏中的亮点和需要注意的地方}

【行动建议】
1. {建议1}
2. {建议2}
3. {建议3}
4. {建议4}
5. {建议5}`,
      stream: false
    })
  })

  if (!response.ok) {
    throw new Error(`Local model API error: ${response.statusText}`)
  }

  const data = await response.json()
  const content = data.response || ''

  return parseAnalysisResult(content)
}

/**
 * 解析AI返回的分析结果
 */
function parseAnalysisResult(content: string): AnalysisResult {
  // 提取各个部分
  const situationMatch = content.match(/【处境分析】\s*([\s\S]*?)(?=【|$)/)
  const mentalStateMatch = content.match(/【心理状态】\s*([\s\S]*?)(?=【|$)/)
  const rhythmInsightMatch = content.match(/【节奏洞察】\s*([\s\S]*?)(?=【|$)/)
  const suggestionsMatch = content.match(/【行动建议】\s*([\s\S]*?)$/)

  const situation = situationMatch?.[1]?.trim() || '暂无分析结果'
  const mentalState = mentalStateMatch?.[1]?.trim() || '暂无分析结果'
  const rhythmInsight = rhythmInsightMatch?.[1]?.trim() || '暂无分析结果'

  // 提取建议列表
  let suggestions: string[] = []
  if (suggestionsMatch) {
    const suggestionsText = suggestionsMatch[1]
    // 匹配编号列表
    const suggestionLines = suggestionsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => /^\d+\./.test(line))
      .map(line => line.replace(/^\d+\.\s*/, '').trim())
    
    suggestions = suggestionLines.length > 0 
      ? suggestionLines 
      : ['暂无具体建议']
  } else {
    suggestions = ['暂无具体建议']
  }

  return {
    situation,
    mentalState,
    rhythmInsight,
    suggestions
  }
}

/**
 * 从localStorage获取AI配置
 */
export function getAIConfig(): AIConfig {
  try {
    const config = localStorage.getItem('breathe_ai_config')
    if (config) {
      return JSON.parse(config)
    }
  } catch (error) {
    console.error('Failed to load AI config:', error)
  }
  
  // 默认配置
  return {
    provider: 'openai',
    model: 'gpt-4'
  }
}

/**
 * 保存AI配置到localStorage
 */
export function saveAIConfig(config: AIConfig): void {
  try {
    localStorage.setItem('breathe_ai_config', JSON.stringify(config))
  } catch (error) {
    console.error('Failed to save AI config:', error)
  }
}

