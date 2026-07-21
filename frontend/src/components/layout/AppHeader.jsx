import { Sun, Moon, UserCircle, Loader2 } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function AppHeader({ title, isAnalyzing, apiOnline, doctor, onProfileClick }) {
  const { theme, toggleTheme } = useTheme()

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-6 sticky top-0 z-40 border-b border-gray-200/50 dark:border-slate-700/50 shadow-sm bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">

      {/* Left */}
      <div className="flex items-center gap-3">
        <span className="text-base font-bold text-gray-800 dark:text-slate-100 tracking-tight">{title}</span>
        {isAnalyzing && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 text-xs font-semibold rounded-full border border-indigo-200 dark:border-indigo-700/50">
            <Loader2 className="w-3 h-3 animate-spin" />
            Processing
          </span>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-400 dark:text-slate-400 font-medium hidden lg:block">{today}</span>

        <div className="w-px h-4 bg-gray-200 dark:bg-slate-700 hidden lg:block" />

        <StatusPill online={apiOnline} />

        <div className="w-px h-4 bg-gray-200 dark:bg-slate-700" />

        <button onClick={toggleTheme} aria-label="Toggle theme"
          className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors duration-200">
          {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>

        {doctor && (
          <>
            <div className="w-px h-4 bg-gray-200 dark:bg-slate-700" />
            <button
              onClick={onProfileClick}
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              title="View profile"
            >
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                style={{ background: theme === 'dark' ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                {doctor.full_name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-slate-200 hidden sm:block">
                {/^dr\.?\s/i.test(doctor.full_name) ? doctor.full_name : `Dr. ${doctor.full_name}`}
              </span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}

function StatusPill({ online }) {
  const isOnline  = online === true
  const isOffline = online === false
  return (
    <div title={isOnline ? 'All systems operational' : isOffline ? 'Backend unreachable' : 'Checking…'}
      className={[
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border',
        isOnline  ? 'bg-green-100/50 dark:bg-green-900/20 border-green-200 dark:border-green-800/60 text-green-700 dark:text-green-400'
        : isOffline ? 'bg-red-100/50 dark:bg-red-900/20 border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-400'
        : 'bg-gray-100/50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-500',
      ].join(' ')}
    >
      <span className={['w-1.5 h-1.5 rounded-full flex-shrink-0', isOnline ? 'bg-green-500' : isOffline ? 'bg-red-500' : 'bg-gray-400 animate-pulse'].join(' ')}
        style={isOnline ? { boxShadow: '0 0 6px rgba(34,197,94,0.7)' } : isOffline ? { boxShadow: '0 0 6px rgba(239,68,68,0.7)' } : {}} />
      {online === null ? 'Checking…' : isOnline ? 'Online' : 'Offline'}
    </div>
  )
}
