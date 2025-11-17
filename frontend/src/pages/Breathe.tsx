import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Brain, TrendingUp, Lightbulb, Target } from 'lucide-react'
import { RhythmStatus } from '../types'
import { fetchStatus } from '../utils/api'
import { aggregateAnalysisData, formatAnalysisPrompt, AnalysisData } from '../utils/analysisData'
import { analyzeWithAI, getAIConfig, AnalysisResult } from '../utils/aiService'

export default function Breathe() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<RhythmStatus | null>(null)
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showData, setShowData] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (status) {
      const data = aggregateAnalysisData(status)
      setAnalysisData(data)
      // 自动触发分析
      handleAnalyze(data)
    }
  }, [status])

  const loadData = async () => {
    try {
      const statusData = await fetchStatus()
      setStatus(statusData)
    } catch (error) {
      console.error('Failed to load status:', error)
      setError('加载数据失败，请检查后台服务是否运行')
    }
  }

  const handleAnalyze = async (data?: AnalysisData) => {
    const dataToAnalyze = data || analysisData
    if (!dataToAnalyze) return

    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)

    try {
      const prompt = formatAnalysisPrompt(dataToAnalyze)
      const config = getAIConfig()
      
      // 检查是否有API密钥
      if (config.provider !== 'local' && !config.apiKey) {
        setError('请先在设置中配置AI API密钥')
        setIsAnalyzing(false)
        return
      }

      const result = await analyzeWithAI(prompt, config)
      setAnalysisResult(result)
    } catch (error: any) {
      console.error('Analysis failed:', error)
      setError(error.message || '分析失败，请检查网络连接和API配置')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回
          </button>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span className="text-4xl">🌬️</span>
            Breathe 分析
          </h1>
          <button
            onClick={() => handleAnalyze()}
            disabled={isAnalyzing || !analysisData}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-5 h-5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            重新分析
          </button>
        </motion.div>

        {/* 加载状态 */}
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white/10 backdrop-blur-sm rounded-lg p-12 text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              🤖
            </motion.div>
            <p className="text-xl mb-2">AI 正在分析你的节奏...</p>
            <p className="text-sm text-white/70">这可能需要几秒钟</p>
          </motion.div>
        )}

        {/* 错误提示 */}
        {error && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 mb-6"
          >
            <p className="text-red-200 mb-2">❌ {error}</p>
            <p className="text-sm text-red-300/70">
              提示：可以在设置页面配置AI服务。如果使用本地模型，请确保Ollama等服务正在运行。
            </p>
          </motion.div>
        )}

        {/* 分析结果 */}
        {analysisResult && !isAnalyzing && (
          <AnimatePresence>
            <div className="space-y-6">
              {/* 处境分析 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                  <h2 className="text-2xl font-semibold">处境分析</h2>
                </div>
                <div className="text-white/90 leading-relaxed whitespace-pre-line">
                  {analysisResult.situation}
                </div>
              </motion.div>

              {/* 心理状态 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Brain className="w-6 h-6 text-purple-400" />
                  <h2 className="text-2xl font-semibold">心理状态</h2>
                </div>
                <div className="text-white/90 leading-relaxed whitespace-pre-line">
                  {analysisResult.mentalState}
                </div>
              </motion.div>

              {/* 节奏洞察 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Lightbulb className="w-6 h-6 text-yellow-400" />
                  <h2 className="text-2xl font-semibold">节奏洞察</h2>
                </div>
                <div className="text-white/90 leading-relaxed whitespace-pre-line">
                  {analysisResult.rhythmInsight}
                </div>
              </motion.div>

              {/* 行动建议 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Target className="w-6 h-6 text-green-400" />
                  <h2 className="text-2xl font-semibold">行动建议</h2>
                </div>
                <ul className="space-y-3">
                  {analysisResult.suggestions.map((suggestion, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex items-start gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500/30 flex items-center justify-center text-green-400 font-semibold text-sm">
                        {index + 1}
                      </span>
                      <span className="text-white/90 leading-relaxed">{suggestion}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </AnimatePresence>
        )}

        {/* 数据详情（可展开） */}
        {analysisData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8"
          >
            <button
              onClick={() => setShowData(!showData)}
              className="w-full px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm"
            >
              {showData ? '隐藏' : '查看'}分析数据
            </button>
            {showData && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 bg-white/5 rounded-lg p-4 overflow-auto max-h-96"
              >
                <pre className="text-xs text-white/70">
                  {JSON.stringify(analysisData, null, 2)}
                </pre>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* 空状态 */}
        {!isAnalyzing && !analysisResult && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-white/70">准备开始分析...</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

