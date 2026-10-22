import { useEffect, useState } from 'react'

const PHOTOS_URL = 'https://picsum.photos/v2/list?limit=30'

export default function useFetchPhotos() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // Bumping this number re-runs the effect below, which is how retry works.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadPhotos() {
      try {
        const response = await fetch(PHOTOS_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        const data = await response.json()
        if (!Array.isArray(data)) {
          throw new Error('Unexpected response from the photo API')
        }
        setPhotos(data)
      } catch (err) {
        // An abort means the component unmounted, not that the request failed.
        if (err.name === 'AbortError') return
        setError(err.message)
      }
      setLoading(false)
    }

    loadPhotos()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setError(null)
    setLoading(true)
    setAttempt((count) => count + 1)
  }

  return { photos, loading, error, retry }
}
