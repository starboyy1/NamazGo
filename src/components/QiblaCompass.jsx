import { motion } from 'framer-motion'

export default function QiblaCompass({ direction, loading, isDark }) {
  return (
    <section className="px-4 mb-6">
      <div className="max-w-2xl mx-auto">
        <div
          className={`glass-card p-6 text-center ${
            isDark ? 'glass-card-dark' : 'glass-card-light'
          }`}
        >
          <h3 className={`font-amiri text-xl mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Qibla Direction
          </h3>

          <div className="relative w-48 h-48 mx-auto mb-4">
            <div
              className={`absolute inset-0 rounded-full border-2 ${
                isDark ? 'border-gold/20' : 'border-green-islam/20'
              }`}
            />
            <div className="absolute inset-2 rounded-full border border-gold/10" />
            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-xs text-gold font-mono">N</span>
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs text-gray-500 font-mono">S</span>
            <span className="absolute left-1 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-mono">W</span>
            <span className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-mono">E</span>

            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ rotate: direction ?? 0 }}
                transition={{ type: 'spring', stiffness: 60, damping: 15 }}
              >
                <div className="relative w-full h-full flex items-center justify-center">
                  <div
                    className="w-1 h-20 bg-gradient-to-t from-gold-dark via-gold to-gold-light rounded-full origin-bottom"
                    style={{ transform: 'translateY(-40px)' }}
                  />
                  <div className="absolute w-4 h-4 bg-gold rounded-full shadow-lg shadow-gold/30" />
                  <span className="absolute -top-2 text-lg">🕋</span>
                </div>
              </motion.div>
            )}
          </div>

          <p className="font-mono text-2xl font-bold gold-gradient-text">
            {loading ? '...' : `Qibla: ${direction ?? '--'}°`}
          </p>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Direction toward Mecca
          </p>
        </div>
      </div>
    </section>
  )
}
