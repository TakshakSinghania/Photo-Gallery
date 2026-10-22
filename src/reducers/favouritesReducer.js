export const FAVOURITES_STORAGE_KEY = 'celebrare-favourites'

// State is an array of favourite photo IDs, e.g. ['0', '12'].
export function favouritesReducer(favouriteIds, action) {
  switch (action.type) {
    case 'TOGGLE_FAVOURITE':
      if (favouriteIds.includes(action.photoId)) {
        return favouriteIds.filter((id) => id !== action.photoId)
      }
      return [...favouriteIds, action.photoId]
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

// useReducer calls this once, on the first render, to build the starting state.
export function loadFavourites(defaultFavourites) {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVOURITES_STORAGE_KEY))
    return Array.isArray(saved) ? saved : defaultFavourites
  } catch (err) {
    console.warn('Ignoring invalid saved favourites:', err)
    return defaultFavourites
  }
}
