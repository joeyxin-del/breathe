import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, RefreshCw } from 'lucide-react'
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
      // 演示模式：直接显示静态示例数据
      showDemoAnalysis(data)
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

  // 演示模式：显示静态示例数据
  const showDemoAnalysis = (data?: AnalysisData) => {
    const dataToAnalyze = data || analysisData
    if (!dataToAnalyze) return

    // 模拟加载过程
    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)

    // 延迟显示示例数据，模拟AI分析过程
    setTimeout(() => {
      const demoResult: AnalysisResult = {
        situation: `从你的时间节奏来看，你正处于第 ${dataToAnalyze.rhythm.semester.index + 1} 学期的中期阶段，学期进度已完成 ${(dataToAnalyze.rhythm.semester.progress * 100).toFixed(1)}%。当前项目进度为 ${(dataToAnalyze.rhythm.project.progress * 100).toFixed(1)}%，处于项目周期的中段。

从记录数据来看，你在本周期内共记录了 ${dataToAnalyze.records.total} 条内容，其中待办事项 ${dataToAnalyze.records.todos.length} 条，思想随笔 ${dataToAnalyze.records.essays.length} 条，心情记录 ${dataToAnalyze.records.moods.length} 条。活动密度为平均每天 ${dataToAnalyze.stats.activityDensity.toFixed(1)} 条记录，说明你保持了良好的记录习惯。

整体而言，你正处于一个相对稳定的节奏阶段，既有明确的项目目标，也有足够的记录来反映你的思考轨迹。`,
        mentalState: `从你的心情记录和活动模式来看，你的心理状态整体${dataToAnalyze.stats.moodTrend === 'positive' ? '较为积极' : dataToAnalyze.stats.moodTrend === 'negative' ? '需要关注' : '保持平稳'}。

待办事项的完成率为 ${dataToAnalyze.stats.todoCompletionRate.toFixed(1)}%，${dataToAnalyze.stats.todoCompletionRate > 70 ? '说明你执行力较强，能够有效推进任务' : dataToAnalyze.stats.todoCompletionRate > 40 ? '还有提升空间，建议合理规划任务优先级' : '建议审视任务设置是否合理，避免过度规划'}。

${dataToAnalyze.rhythm.isLowIntensityToday ? '今天是低强度日，适合放松和复盘。' : '今天是专注日，适合推进重要任务。'}当前是第 ${dataToAnalyze.rhythm.day.hour} 小时，${dataToAnalyze.rhythm.day.hour < 12 ? '上午时光，能量充沛' : dataToAnalyze.rhythm.day.hour < 18 ? '下午时光，保持节奏' : '晚间时光，适合总结和规划'}。`,
        rhythmInsight: `节奏亮点：
• 你保持了持续记录的习惯，这有助于你更好地感知自己的节奏
• ${dataToAnalyze.stats.focusAreas.length > 0 ? `你的关注领域主要集中在：${dataToAnalyze.stats.focusAreas.join('、')}` : '你正在探索不同的关注领域'}

需要注意的地方：
• ${dataToAnalyze.rhythm.week.progress > 0.7 ? '本周已接近尾声，建议提前规划下周节奏' : '本周还有时间，可以继续推进当前项目'}
• ${dataToAnalyze.rhythm.project.progress > 0.6 ? '项目已进入后期，建议开始收敛和总结' : '项目还有充足时间，可以继续深入探索'}
• ${dataToAnalyze.records.moods.length === 0 ? '建议多记录心情，有助于更好地了解自己的情绪节奏' : '心情记录显示你的情绪状态'}`,
        suggestions: [
          `${dataToAnalyze.rhythm.isLowIntensityToday ? '利用今天的低强度日，进行复盘和规划。' : '保持今天的专注节奏，推进重要任务。'}建议在${dataToAnalyze.rhythm.day.hour < 12 ? '上午' : dataToAnalyze.rhythm.day.hour < 18 ? '下午' : '晚上'}时段处理${dataToAnalyze.rhythm.day.hour < 12 ? '需要高能量的任务' : dataToAnalyze.rhythm.day.hour < 18 ? '需要持续专注的工作' : '总结和规划类的工作'}`,
          `本周进度 ${(dataToAnalyze.rhythm.week.progress * 100).toFixed(1)}%，${dataToAnalyze.rhythm.week.progress > 0.7 ? '建议开始为下周做准备，整理本周的收获和未完成事项' : '还有时间推进本周目标，建议检查待办事项的优先级'}`,
          `${dataToAnalyze.records.todos.length > 0 ? `当前有 ${dataToAnalyze.records.todos.length} 个待办事项，建议${dataToAnalyze.stats.todoCompletionRate > 70 ? '继续保持执行节奏' : '重新审视任务优先级，聚焦核心目标'}` : '当前待办事项较少，可以规划新的目标或深入现有项目'}`,
          `${dataToAnalyze.stats.focusAreas.length > 0 ? `你的关注领域是 ${dataToAnalyze.stats.focusAreas.join('、')}，建议在这些领域保持持续投入，同时注意平衡` : '建议明确当前阶段的重点领域，避免精力过于分散'}`,
          `学期进度 ${(dataToAnalyze.rhythm.semester.progress * 100).toFixed(1)}%，${dataToAnalyze.rhythm.semester.progress > 0.7 ? '学期已进入后期，建议开始总结和规划下一个学期' : '学期还有时间，可以继续推进长期目标'}`
        ]
      }
      setAnalysisResult(demoResult)
      setIsAnalyzing(false)
    }, 2000) // 模拟2秒的分析时间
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
        // 演示模式：如果没有API密钥，显示静态示例
        showDemoAnalysis(dataToAnalyze)
        return
      }

      const result = await analyzeWithAI(prompt, config)
      setAnalysisResult(result)
    } catch (error: any) {
      console.error('Analysis failed:', error)
      // 如果API调用失败，也显示演示数据
      showDemoAnalysis(dataToAnalyze)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
      {/* 背景装饰 - 水波纹效果 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-100/20 rounded-full blur-3xl animate-breathe" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-stone-200/20 rounded-full blur-3xl animate-breathe" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative max-w-3xl mx-auto px-6 py-16">
        {/* Header - 极简设计 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex items-center justify-between mb-16"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 text-stone-600 hover:text-stone-800 hover:bg-stone-100/50 rounded-full transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">返回</span>
          </button>
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="text-5xl"
            >
              🌬️
            </motion.div>
            <h1 className="text-2xl font-light text-stone-700 tracking-wide">Breathe</h1>
          </div>
          <button
            onClick={() => handleAnalyze()}
            disabled={isAnalyzing || !analysisData}
            className="flex items-center gap-2 px-4 py-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100/50 rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span className="text-sm">重新分析</span>
          </button>
        </motion.div>

        {/* 加载状态 - 禅意呼吸动画 */}
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24"
          >
            <motion.div
              className="relative w-32 h-32 mb-8"
            >
              {/* 呼吸圆圈 */}
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-stone-300"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute inset-4 rounded-full border-2 border-amber-300"
                animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              />
              <motion.div
                className="absolute inset-8 rounded-full bg-stone-200/50"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              />
            </motion.div>
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-stone-500 text-lg font-light tracking-wide"
            >
              正在感受你的节奏...
            </motion.p>
          </motion.div>
        )}

        {/* 错误提示 - 柔和设计 */}
        {error && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50/80 backdrop-blur-sm border border-amber-200/50 rounded-2xl p-6 mb-8 shadow-sm"
          >
            <p className="text-amber-800 mb-2 text-sm">💭 {error}</p>
            <p className="text-xs text-amber-700/70 leading-relaxed">
              提示：可以在设置页面配置AI服务。如果使用本地模型，请确保Ollama等服务正在运行。
            </p>
          </motion.div>
        )}

        {/* 分析结果 - 禅意卡片设计 */}
        {analysisResult && !isAnalyzing && (
          <AnimatePresence>
            <div className="space-y-12">
              {/* 处境分析 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6, ease: 'easeOut' }}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 shadow-sm border border-stone-200/50"
              >
                <h2 className="text-lg font-light text-stone-600 mb-6 tracking-wide">处境</h2>
                <div className="text-stone-700 leading-loose whitespace-pre-line text-[15px] font-light">
                  {analysisResult.situation}
                </div>
              </motion.div>

              {/* 心理状态 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6, ease: 'easeOut' }}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 shadow-sm border border-stone-200/50"
              >
                <h2 className="text-lg font-light text-stone-600 mb-6 tracking-wide">心境</h2>
                <div className="text-stone-700 leading-loose whitespace-pre-line text-[15px] font-light">
                  {analysisResult.mentalState}
                </div>
              </motion.div>

              {/* 节奏洞察 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 shadow-sm border border-stone-200/50"
              >
                <h2 className="text-lg font-light text-stone-600 mb-6 tracking-wide">洞察</h2>
                <div className="text-stone-700 leading-loose whitespace-pre-line text-[15px] font-light">
                  {analysisResult.rhythmInsight}
                </div>
              </motion.div>

              {/* 行动建议 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6, ease: 'easeOut' }}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 shadow-sm border border-stone-200/50"
              >
                <h2 className="text-lg font-light text-stone-600 mb-6 tracking-wide">建议</h2>
                <ul className="space-y-4">
                  {analysisResult.suggestions.map((suggestion, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.08, duration: 0.4 }}
                      className="flex items-start gap-4"
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-light mt-0.5">
                        {index + 1}
                      </span>
                      <span className="text-stone-700 leading-relaxed text-[15px] font-light flex-1">
                        {suggestion}
                      </span>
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
            className="mt-12"
          >
            <button
              onClick={() => setShowData(!showData)}
              className="w-full px-4 py-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100/30 rounded-full transition-all duration-300 text-xs font-light"
            >
              {showData ? '隐藏' : '查看'}分析数据
            </button>
            {showData && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 bg-white/40 backdrop-blur-sm rounded-2xl p-6 overflow-auto max-h-96 border border-stone-200/30"
              >
                <pre className="text-xs text-stone-600 font-mono leading-relaxed">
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
            className="text-center py-24"
          >
            <motion.p
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-stone-400 text-sm font-light tracking-wide"
            >
              准备开始分析...
            </motion.p>
          </motion.div>
        )}
      </div>
    </div>
  )
}


