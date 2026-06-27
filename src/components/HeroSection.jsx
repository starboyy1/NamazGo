import { useState, useEffect } from 'react'
import { HiMagnifyingGlass, HiMapPin } from 'react-icons/hi2'
import { formatHijriDate, formatGregorianDate } from '../utils/hijriUtils'
import { formatLiveClock } from '../utils/timeUtils'

export default function HeroSection({
  locationInfo,
  hijri,
  gregorian,
  onOpenSearch,
  onDetectLocation,
  use24Hour,
  isDark,
  loading,
}) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const cityName = locationInfo?.city || 'Detecting location...'
  const countryName = locationInfo?.country || ''

  return (
    <section className="relative px-4 pt-8 pb-4">
      <div className="absolute inset-0 islamic-pattern opacity-[0.05] pointer-events-none" />

      <div className="relative max-w-2xl mx-auto text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <HiMapPin className={`text-sm ${isDark ? 'text-gold' : 'text-green-islam'}`} />
          <h1 className={`text-3xl font-semibold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            {loading ? 'Loading...' : cityName}
          </h1>
        </div>
        {countryName && (
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {countryName}
          </p>
        )}

        {hijri && (
          <p className="font-amiri text-xl text-gold mb-1">{formatHijriDate(hijri)}</p>
        )}
        {gregorian && (
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {formatGregorianDate(gregorian)}
          </p>
        )}

        <p className="font-mono text-2xl font-semibold gold-gradient-text mb-6">
          {formatLiveClock(now, use24Hour)}
        </p>

        <div className="flex gap-2 max-w-md mx-auto">
          <button
            onClick={onOpenSearch}
            className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
              isDark
                ? 'bg-dark-surface/60 border-dark-border text-gray-400 hover:border-gold/30'
                : 'bg-white/60 border-green-islam/20 text-gray-500 hover:border-green-islam/40'
            }`}
          >
            <HiMagnifyingGlass className="text-lg" />
            <span className="text-sm">Search city...</span>
          </button>
          <button
            onClick={onDetectLocation}
            className="px-4 py-3 rounded-xl bg-gold/10 border border-gold/30 text-gold hover:bg-gold/20 transition-all"
            title="Use my location"
          >
            <HiMapPin className="text-lg" />
          </button>
        </div>
      </div>
    </section>
  )
}
