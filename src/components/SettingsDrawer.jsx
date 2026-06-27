import { motion, AnimatePresence } from 'framer-motion'
import { HiXMark } from 'react-icons/hi2'
import { calculationMethods } from '../data/prayers'
import { defaultSettings } from '../utils/api'

export default function SettingsDrawer({ isOpen, onClose, settings, onUpdate, isDark }) {
  const update = (key, value) => {
    onUpdate({ ...settings, [key]: value })
  }

  const handleReset = () => {
    onUpdate(defaultSettings)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed right-0 top-0 h-full w-full max-w-sm z-50 overflow-y-auto ${
              isDark ? 'bg-dark-surface' : 'bg-white'
            } shadow-2xl`}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className={`font-amiri text-2xl ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Settings
                </h2>
                <button onClick={onClose} className="p-2 rounded-xl hover:bg-gold/10">
                  <HiXMark className={`text-xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Calculation Method
                  </label>
                  <select
                    value={settings.method}
                    onChange={(e) => update('method', Number(e.target.value))}
                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-gold/50 ${
                      isDark
                        ? 'bg-dark-bg border-dark-border text-gray-300'
                        : 'bg-light-bg border-green-islam/20 text-gray-700'
                    }`}
                  >
                    {calculationMethods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Asr Juristic Method
                  </label>
                  <select
                    value={settings.school}
                    onChange={(e) => update('school', Number(e.target.value))}
                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-gold/50 ${
                      isDark
                        ? 'bg-dark-bg border-dark-border text-gray-300'
                        : 'bg-light-bg border-green-islam/20 text-gray-700'
                    }`}
                  >
                    <option value={0}>Standard (Shafi, Maliki, Hanbali)</option>
                    <option value={1}>Hanafi</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Time Format
                  </label>
                  <div className="flex gap-2">
                    {['12', '24'].map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => update('timeFormat', fmt)}
                        className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                          settings.timeFormat === fmt
                            ? 'bg-gold/20 border border-gold/40 text-gold'
                            : isDark
                              ? 'bg-dark-bg border border-dark-border text-gray-400'
                              : 'bg-light-bg border border-green-islam/20 text-gray-600'
                        }`}
                      >
                        {fmt === '12' ? '12 Hour' : '24 Hour'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Prayer Reminder
                  </label>
                  <select
                    value={settings.notificationMinutes}
                    onChange={(e) => update('notificationMinutes', Number(e.target.value))}
                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none focus:border-gold/50 ${
                      isDark
                        ? 'bg-dark-bg border-dark-border text-gray-300'
                        : 'bg-light-bg border-green-islam/20 text-gray-700'
                    }`}
                  >
                    <option value={0}>Off</option>
                    <option value={5}>5 minutes before</option>
                    <option value={10}>10 minutes before</option>
                    <option value={15}>15 minutes before</option>
                  </select>
                </div>

                <button
                  onClick={handleReset}
                  className={`w-full py-3 rounded-xl text-sm border transition-all ${
                    isDark
                      ? 'border-dark-border text-gray-400 hover:border-gold/30 hover:text-gold'
                      : 'border-green-islam/20 text-gray-600 hover:border-green-islam/40'
                  }`}
                >
                  Reset to Default
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
