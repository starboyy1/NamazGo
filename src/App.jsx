import { useState, useEffect, useCallback, useRef } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import CountdownCard from './components/CountdownCard'
import PrayerGrid from './components/PrayerGrid'
import QiblaCompass from './components/QiblaCompass'
import RamadanBanner from './components/RamadanBanner'
import FavoriteCities, { loadFavorites, saveFavorites } from './components/FavoriteCities'
import SearchModal from './components/SearchModal'
import SettingsDrawer from './components/SettingsDrawer'
import { useDarkMode } from './hooks/useDarkMode'
import { useLocation } from './hooks/useLocation'
import { usePrayerTimes } from './hooks/usePrayerTimes'
import { useQibla } from './hooks/useQibla'
import { useDeviceHeading } from './hooks/useDeviceHeading'
import { getNextPrayer, parseTimeToDate } from './utils/timeUtils'
import { isRamadan } from './utils/ramadanUtils'
import { loadSettings, saveSettings } from './utils/api'
import { PRAYER_KEYS } from './data/prayers'

function App() {
  const { isDark, toggle: toggleTheme } = useDarkMode()
  const [settings, setSettings] = useState(loadSettings)
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [favorites, setFavorites] = useState(loadFavorites)
  const notifiedRef = useRef(new Set())

  const { location, loading: locLoading, detectLocation, setLocation } = useLocation()
  const {
    prayerData,
    loading: prayerLoading,
    error,
    locationInfo,
    fetchByCoords,
    fetchByCity,
  } = usePrayerTimes(settings)

  const lat = prayerData?.location?.lat ?? location?.lat
  const lng = prayerData?.location?.lng ?? location?.lng
  const { direction: qiblaDirection, loading: qiblaLoading } = useQibla(lat, lng)
  const {
    heading: deviceHeading,
    permissionState,
    requestPermission,
    isLive: compassLive,
  } = useDeviceHeading()

  const use24Hour = settings.timeFormat === '24'
  const nextPrayer = prayerData?.timings ? getNextPrayer(prayerData.timings) : null
  const showRamadan = prayerData?.hijri && isRamadan(prayerData.hijri.month?.number)

  useEffect(() => {
    if (location && !locationInfo) {
      fetchByCoords(location.lat, location.lng, location)
    }
  }, [location, locationInfo, fetchByCoords])

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    if (locationInfo?.lat && locationInfo?.lng) {
      fetchByCoords(locationInfo.lat, locationInfo.lng, locationInfo)
    } else if (locationInfo?.city) {
      fetchByCity(locationInfo.city, locationInfo.country, locationInfo.countryCode)
    }
  }, [settings.method, settings.school])

  useEffect(() => {
    if (!prayerData?.timings || settings.notificationMinutes === 0) return
    if (!('Notification' in window)) return

    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }

    const checkNotifications = () => {
      if (Notification.permission !== 'granted') return

      const now = new Date()
      for (const key of PRAYER_KEYS) {
        const prayerTime = parseTimeToDate(prayerData.timings[key])
        const diff = prayerTime - now
        const minutesBefore = settings.notificationMinutes * 60 * 1000
        const notifyKey = `${key}-${prayerTime.toDateString()}`

        if (diff > 0 && diff <= minutesBefore + 60000 && diff >= minutesBefore - 60000) {
          if (!notifiedRef.current.has(notifyKey)) {
            notifiedRef.current.add(notifyKey)
            new Notification(`NamazGo — ${key} Prayer`, {
              body: `${key} prayer is in ${settings.notificationMinutes} minutes`,
              icon: '/icon-192.png',
            })
          }
        }
      }
    }

    const interval = setInterval(checkNotifications, 30000)
    return () => clearInterval(interval)
  }, [prayerData, settings.notificationMinutes])

  const handleSettingsUpdate = useCallback((newSettings) => {
    setSettings(newSettings)
  }, [])

  const handleSelectCity = useCallback(
    async (city, country, countryCode) => {
      await fetchByCity(city, country, countryCode)
    },
    [fetchByCity]
  )

  const handleSelectCoords = useCallback(
    async (lat, lng, info) => {
      setLocation(info)
      await fetchByCoords(lat, lng, info)
    },
    [fetchByCoords, setLocation]
  )

  const handleDetectLocation = useCallback(async () => {
    const loc = await detectLocation()
    if (loc) {
      await fetchByCoords(loc.lat, loc.lng, loc)
    }
  }, [detectLocation, fetchByCoords])

  const handleAddFavorite = useCallback(() => {
    if (!locationInfo) return
    const entry = {
      city: locationInfo.city,
      country: locationInfo.country || locationInfo.countryCode,
      countryCode: locationInfo.countryCode || '',
      display: `${locationInfo.city}${locationInfo.country ? `, ${locationInfo.country}` : ''}`,
    }
    const updated = [...favorites.filter((f) => f.city !== entry.city), entry]
    setFavorites(updated)
    saveFavorites(updated)
  }, [locationInfo, favorites])

  const handleRemoveFavorite = useCallback(
    (fav) => {
      const updated = favorites.filter((f) => f.city !== fav.city)
      setFavorites(updated)
      saveFavorites(updated)
    },
    [favorites]
  )

  const handleSelectFavorite = useCallback(
    async (fav) => {
      if (fav.lat && fav.lng) {
        await handleSelectCoords(fav.lat, fav.lng, fav)
      } else {
        await handleSelectCity(fav.city, fav.country, fav.countryCode)
      }
    },
    [handleSelectCity, handleSelectCoords]
  )

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-dark-bg text-gray-100' : 'bg-light-bg text-gray-900'
      }`}
    >
      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main>
        <HeroSection
          locationInfo={locationInfo || location}
          hijri={prayerData?.hijri}
          gregorian={prayerData?.gregorian}
          onOpenSearch={() => setSearchOpen(true)}
          onDetectLocation={handleDetectLocation}
          use24Hour={use24Hour}
          isDark={isDark}
          loading={locLoading || prayerLoading}
        />

        {error && (
          <div className="px-4 mb-4">
            <div className="max-w-2xl mx-auto p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {error}
              <button onClick={handleDetectLocation} className="ml-2 underline">
                Retry
              </button>
            </div>
          </div>
        )}

        <CountdownCard nextPrayer={nextPrayer} isDark={isDark} />

        <PrayerGrid timings={prayerData?.timings} use24Hour={use24Hour} isDark={isDark} />

        {showRamadan && (
          <RamadanBanner timings={prayerData.timings} use24Hour={use24Hour} isDark={isDark} />
        )}

        <QiblaCompass
          direction={qiblaDirection}
          heading={deviceHeading}
          loading={qiblaLoading}
          isDark={isDark}
          permissionState={permissionState}
          onRequestPermission={requestPermission}
          isLive={compassLive}
        />

        <FavoriteCities
          favorites={favorites}
          onSelect={handleSelectFavorite}
          onAdd={handleAddFavorite}
          onRemove={handleRemoveFavorite}
          currentLocation={locationInfo}
          isDark={isDark}
        />
      </main>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectCity={handleSelectCity}
        onSelectCoords={handleSelectCoords}
        isDark={isDark}
      />

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdate={handleSettingsUpdate}
        isDark={isDark}
      />
    </div>
  )
}

export default App
