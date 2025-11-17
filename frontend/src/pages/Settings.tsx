import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Save, RotateCcw } from 'lucide-react'
import { Config } from '../types'
import { getAIConfig, saveAIConfig, AIConfig } from '../utils/aiService'

export default function Settings() {
  const [config, setConfig] = useState<Config>({
    timezone: 'local',
    semester_months: 6,
    project_months: 2,
    project_override_months: null,
    low_intensity_weekdays: [2, 5, 6],
    block_minutes: 30,
    data_dir: './data',
    anchor_date: '2024-01-01T00:00:00',
  })
  const [aiConfig, setAiConfig] = useState<AIConfig>(getAIConfig())
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // 这里可以从后端加载配置，暂时使用默认值
    // 实际实现中可以通过 API 获取
    setAiConfig(getAIConfig())
  }, [])

  const handleSave = () => {
    // 这里应该调用后端 API 保存配置
    // 实际实现中需要与 backend 通信
    console.log('保存配置:', config)
    saveAIConfig(aiConfig)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    setConfig({
      timezone: 'local',
      semester_months: 6,
      project_months: 2,
      project_override_months: null,
      low_intensity_weekdays: [2, 5, 6],
      block_minutes: 30,
      data_dir: './data',
      anchor_date: '2024-01-01T00:00:00',
    })
  }

  const weekdays = [
    { value: 0, label: '周一' },
    { value: 1, label: '周二' },
    { value: 2, label: '周三' },
    { value: 3, label: '周四' },
    { value: 4, label: '周五' },
    { value: 5, label: '周六' },
    { value: 6, label: '周日' },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">设置</h1>
        <p className="text-gray-600">调整节奏参数和系统配置</p>
      </motion.div>

      <div className="space-y-6">
        {/* 时区设置 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            时区
          </label>
          <select
            value={config.timezone}
            onChange={(e) => setConfig({ ...config, timezone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          >
            <option value="local">本地时区</option>
            <option value="UTC">UTC</option>
            <option value="Asia/Shanghai">Asia/Shanghai</option>
          </select>
        </motion.div>

        {/* 半年周期长度 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            半年周期长度（月）
          </label>
          <input
            type="number"
            min="1"
            max="12"
            value={config.semester_months}
            onChange={(e) =>
              setConfig({ ...config, semester_months: parseInt(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          />
        </motion.div>

        {/* 项目周期 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            项目周期（月）
          </label>
          <select
            value={config.project_months}
            onChange={(e) =>
              setConfig({ ...config, project_months: parseInt(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          >
            <option value="2">2 个月</option>
            <option value="3">3 个月</option>
          </select>
        </motion.div>

        {/* 临时覆盖周期 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            临时覆盖周期（月，可选）
          </label>
          <input
            type="number"
            min="1"
            max="12"
            value={config.project_override_months || ''}
            onChange={(e) =>
              setConfig({
                ...config,
                project_override_months: e.target.value
                  ? parseInt(e.target.value)
                  : null,
              })
            }
            placeholder="留空使用默认项目周期"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          />
        </motion.div>

        {/* 低强度日 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            低强度日
          </label>
          <div className="flex flex-wrap gap-2">
            {weekdays.map((day) => (
              <label
                key={day.value}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={config.low_intensity_weekdays.includes(day.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setConfig({
                        ...config,
                        low_intensity_weekdays: [
                          ...config.low_intensity_weekdays,
                          day.value,
                        ],
                      })
                    } else {
                      setConfig({
                        ...config,
                        low_intensity_weekdays: config.low_intensity_weekdays.filter(
                          (d) => d !== day.value
                        ),
                      })
                    }
                  }}
                  className="w-4 h-4 text-breathe-blue-600 focus:ring-breathe-blue-500"
                />
                <span>{day.label}</span>
              </label>
            ))}
          </div>
        </motion.div>

        {/* 原子专注块 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            原子专注块（分钟）
          </label>
          <input
            type="number"
            min="5"
            max="120"
            step="5"
            value={config.block_minutes}
            onChange={(e) =>
              setConfig({ ...config, block_minutes: parseInt(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          />
          <p className="mt-2 text-sm text-gray-500">
            可与番茄钟联动，建议设置为 25 或 30 分钟
          </p>
        </motion.div>

        {/* 锚点日期 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            锚点日期
          </label>
          <input
            type="datetime-local"
            value={config.anchor_date.replace('T', 'T').slice(0, 16)}
            onChange={(e) =>
              setConfig({
                ...config,
                anchor_date: e.target.value + ':00',
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
          />
          <p className="mt-2 text-sm text-gray-500">
            节奏计算的起始日期
          </p>
        </motion.div>

        {/* AI 配置 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm border-2 border-breathe-purple-200"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span>🤖</span>
            AI 分析配置
          </h2>
          
          <div className="space-y-4">
            {/* AI 服务提供商 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI 服务提供商
              </label>
              <select
                value={aiConfig.provider}
                onChange={(e) =>
                  setAiConfig({
                    ...aiConfig,
                    provider: e.target.value as 'openai' | 'claude' | 'local',
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
              >
                <option value="openai">OpenAI (GPT-4/GPT-3.5)</option>
                <option value="claude">Anthropic Claude</option>
                <option value="local">本地模型 (Ollama)</option>
              </select>
            </div>

            {/* API Key */}
            {aiConfig.provider !== 'local' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={aiConfig.apiKey || ''}
                  onChange={(e) =>
                    setAiConfig({ ...aiConfig, apiKey: e.target.value })
                  }
                  placeholder={aiConfig.provider === 'openai' ? 'sk-...' : '输入API密钥'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
                />
                <p className="mt-2 text-sm text-gray-500">
                  {aiConfig.provider === 'openai'
                    ? '在 https://platform.openai.com/api-keys 获取'
                    : '在 https://console.anthropic.com 获取'}
                </p>
              </div>
            )}

            {/* 模型选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                模型
              </label>
              <select
                value={aiConfig.model || ''}
                onChange={(e) =>
                  setAiConfig({ ...aiConfig, model: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
              >
                {aiConfig.provider === 'openai' && (
                  <>
                    <option value="gpt-4">GPT-4</option>
                    <option value="gpt-4-turbo">GPT-4 Turbo</option>
                    <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  </>
                )}
                {aiConfig.provider === 'claude' && (
                  <>
                    <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                    <option value="claude-3-sonnet-20240229">Claude 3 Sonnet</option>
                    <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
                  </>
                )}
                {aiConfig.provider === 'local' && (
                  <>
                    <option value="llama2">Llama 2</option>
                    <option value="mistral">Mistral</option>
                    <option value="codellama">CodeLlama</option>
                  </>
                )}
              </select>
            </div>

            {/* 本地模型 Base URL */}
            {aiConfig.provider === 'local' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base URL
                </label>
                <input
                  type="text"
                  value={aiConfig.baseURL || 'http://localhost:11434'}
                  onChange={(e) =>
                    setAiConfig({ ...aiConfig, baseURL: e.target.value })
                  }
                  placeholder="http://localhost:11434"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Ollama 默认运行在 localhost:11434
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* 操作按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex items-center justify-end gap-4"
        >
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-breathe-blue-500 text-white rounded-lg hover:bg-breathe-blue-600 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saved ? '已保存' : '保存'}
          </button>
        </motion.div>
      </div>
    </div>
  )
}

