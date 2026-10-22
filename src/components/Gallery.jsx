import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import useFetchPhotos from '../hooks/useFetchPhotos'
import {
  FAVOURITES_STORAGE_KEY,
  favouritesReducer,
  loadFavourites,
} from '../reducers/favouritesReducer'
import PhotoCard from './PhotoCard'
import SearchBar from './SearchBar'

export default function Gallery() {
  const { photos, loading, error, retry } = useFetchPhotos()
  const [searchQuery, setSearchQuery] = useState('')
  const [favouriteIds, dispatch] = useReducer(favouritesReducer, [], loadFavourites)

  // Save favourites every time the reducer returns a new list.
  useEffect(() => {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouriteIds))
  }, [favouriteIds])

  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value)
  }, [])

  const filteredPhotos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return photos.filter((photo) => photo.author.toLowerCase().includes(query))
  }, [photos, searchQuery])

  let content
  if (loading) {
    content = (
      <div role="status" className="flex flex-col items-center gap-4 py-20 text-stone-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-stone-700" />
        <p>Loading photos…</p>
      </div>
    )
  } else if (error) {
    content = (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
        <p className="font-medium text-red-800">Could not load photos.</p>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          Try again
        </button>
      </div>
    )
  } else if (filteredPhotos.length === 0) {
    content = (
      <p className="py-20 text-center text-stone-500">No photos match “{searchQuery}”.</p>
    )
  } else {
    content = (
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {filteredPhotos.map((photo) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            isFavourite={favouriteIds.includes(photo.id)}
            onToggleFavourite={() => dispatch({ type: 'TOGGLE_FAVOURITE', photoId: photo.id })}
          />
        ))}
      </ul>
    )
  }

  return (
    <section>
      <SearchBar value={searchQuery} onChange={handleSearchChange} />
      {content}
    </section>
  )
}
