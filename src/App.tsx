import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [swActive, setSwActive] = useState(false)
  const [notifEnabled, setNotifEnabled] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => setSwActive(true))
    }

    // Check notification permission
    if ('Notification' in window && Notification.permission === 'granted') {
      setNotifEnabled(true)
    }

    // Online/offline detection
    const goOnline = () => setIsOnline(true)
    const goOffline = () => setIsOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  const enableNotifications = async () => {
    const perm = await Notification.requestPermission()
    if (perm === 'granted') {
      setNotifEnabled(true)
    }
  }

  const sendPushNotification = async () => {
    const reg = await navigator.serviceWorker.ready
    reg.active?.postMessage({
      type: 'PUSH_NOTIFICATION',
      title: 'PWA Demo',
      body: 'Hello from Push Notification! 🚀',
    })
  }

  return (
    <div className="app">
      <header>
        <h1>PWA Demo</h1>
        <p className="subtitle">Progressive Web App Basics</p>
      </header>

      <div className="status-bar">
        <span className={`badge ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? '● Online' : '● Offline'}
        </span>
      </div>

      <div className="cards">
        <div className="card">
          <div className="card-icon">⚙️</div>
          <h2>Service Worker</h2>
          <p>Caches files for offline access</p>
          <span className={`tag ${swActive ? 'active' : 'inactive'}`}>
            {swActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="card">
          <div className="card-icon">📲</div>
          <h2>Installable</h2>
          <p>Add to home screen via manifest</p>
          <span className="tag active">Configured</span>
        </div>

        <div className="card">
          <div className="card-icon">🔔</div>
          <h2>Push Notifications</h2>
          <p>Triggered via Service Worker</p>
          {notifEnabled ? (
            <>
              <span className="tag active">Enabled</span>
              <button className="btn" onClick={sendPushNotification}>
                Test Push Notification
              </button>
            </>
          ) : (
            <button className="btn" onClick={enableNotifications}>
              Enable
            </button>
          )}
        </div>
      </div>

      <footer>
        <p>Try going offline or installing this app!</p>
      </footer>
    </div>
  )
}

export default App

