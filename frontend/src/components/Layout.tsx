import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Settings, Home, Calendar as CalendarIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/20 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-2xl"
            >
              🌬️
            </motion.div>
            <span className="text-xl font-semibold text-gray-800 group-hover:text-breathe-blue-600 transition-colors">
              Breathe
            </span>
          </Link>
          
          <nav className="flex items-center gap-2">
            <Link
              to="/"
              className={`p-2 rounded-lg transition-colors ${
                location.pathname === '/'
                  ? 'bg-breathe-blue-100 text-breathe-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="首页"
            >
              <Home size={20} />
            </Link>
            <Link
              to="/calendar"
              className={`p-2 rounded-lg transition-colors ${
                location.pathname === '/calendar'
                  ? 'bg-breathe-blue-100 text-breathe-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="月历"
            >
              <CalendarIcon size={20} />
            </Link>
            <Link
              to="/settings"
              className={`p-2 rounded-lg transition-colors ${
                location.pathname === '/settings'
                  ? 'bg-breathe-blue-100 text-breathe-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="设置"
            >
              <Settings size={20} />
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/20 bg-white/50 backdrop-blur-sm py-4">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>时间不是线性的，而是呼吸的。</p>
        </div>
      </footer>
    </div>
  )
}

