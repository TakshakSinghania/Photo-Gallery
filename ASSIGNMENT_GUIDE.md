# Assignment Guide — Photo Gallery

Plain-English notes on how this app works, written against the actual code, plus a timed script for the 5-minute recording.

Start the app:

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

---

## A. Project overview

**What it does:** loads 30 photos from the Picsum API, shows them in a responsive grid, filters them by author name as you type, and lets you mark favourites with a heart. Favourites survive a page refresh.

**Technologies:** React 19 (function components and hooks only), Vite 8, Tailwind CSS 4, the Picsum Photos API, and browser `localStorage`. There are no other UI or state libraries.

Tailwind 4 is set up through its Vite plugin (`@tailwindcss/vite` in `vite.config.js`) and one line in `src/index.css`: `@import "tailwindcss";`. Version 4 does not need a `tailwind.config.js` or a PostCSS config, so the project has neither.

**Files:**

| File | Purpose |
|---|---|
| `index.html` | Page shell. Loads `src/main.jsx`. |
| `package.json` | Scripts (`dev`, `build`, `lint`, `preview`) and dependencies. |
| `vite.config.js` | Turns on the React and Tailwind plugins. |
| `.oxlintrc.json` | Lint rules, including `rules-of-hooks` and `exhaustive-deps` (checks hook dependency arrays). |
| `src/main.jsx` | Mounts `<App />` inside React `<StrictMode>`. |
| `src/index.css` | Imports Tailwind. |
| `src/App.jsx` | Page layout: header ("Photo Gallery" and a subtitle) and `<Gallery />`. |
| `src/components/Gallery.jsx` | Main component. Uses `useFetchPhotos`, holds the search text and the favourites reducer, and decides whether to show loading, error, "no results" or the grid. |
| `src/components/SearchBar.jsx` | The labelled search input. |
| `src/components/PhotoCard.jsx` | One card: the image, the author name and the heart button. |
| `src/hooks/useFetchPhotos.js` | Custom hook. All the fetching, loading and error logic. |
| `src/reducers/favouritesReducer.js` | The favourites reducer, the storage key and `loadFavourites`. |

---

## B. The custom hook: `useFetchPhotos`

**What it returns:** `{ photos, loading, error, retry }`

- `photos`: the array from the API (each item has `id`, `author`, `download_url` and more). It starts as `[]`.
- `loading`: `true` while the request is in progress. It starts as `true`, because the request begins as soon as the gallery mounts.
- `error`: `null`, or a message string if the request failed.
- `retry`: the one extra value. The error screen has a "Try again" button, and the button needs some way to restart the request. That is the only reason `retry` is returned.

**How the request works:**

1. A `useEffect` runs when the component mounts. Its dependency array is `[attempt]`.
2. It creates an `AbortController` and calls `fetch(PHOTOS_URL, { signal: controller.signal })`.
3. `fetch` does **not** throw for a 404 or 500 response. It only throws for network failures. So the code checks `response.ok` and throws its own error otherwise: `Request failed with status 503`.
4. It also checks that the response really is an array before saving it.
5. On success it calls `setPhotos(data)`. On failure it calls `setError(err.message)`. In both cases `setLoading(false)` runs afterwards.
6. The cleanup function `return () => controller.abort()` cancels the request if the component unmounts before the request finishes.

**What happens if the API fails:** the `catch` block stores the message in `error`. `Gallery` then shows a red box with "Could not load photos.", the reason, and a **Try again** button.

**How retry works:** `retry()` clears the error, sets `loading` back to `true`, and adds 1 to `attempt`. Because `attempt` is in the effect's dependency array, React runs the effect again and sends a new request. No new API or library is involved.

**Why the fetch is separated from `Gallery`:** `Gallery` only reads three values and never calls `fetch` itself. The data logic can be read, changed or reused without touching the UI, which is what the assignment means by "separate data logic from UI".

---

## C. The favourites reducer

**What `useReducer` does:** it holds a piece of state, but instead of setting the state directly you `dispatch` an action, such as `{ type: 'TOGGLE_FAVOURITE', photoId: '10' }`. React passes the current state and the action to your reducer function, and whatever the reducer returns becomes the new state.

**What the state represents:** an array of favourite photo IDs, for example `['0', '10']`. Picsum IDs are strings. Only the IDs are stored: the photo details already come from the API, so saving them again would duplicate data.

**The action:** there is one action, `TOGGLE_FAVOURITE`, and it covers both adding and removing (the assignment allows this).

- If the ID is already in the array, it returns a **new** array without it (`filter`). That is the remove.
- If not, it returns a **new** array with it added (`[...favouriteIds, action.photoId]`). That is the add.
- Any other action type throws `Unknown action`, so a typo fails loudly instead of being silently ignored.

The reducer never changes the old array (`push` and `splice` are not used). It always returns a new one. React compares the old and new state by reference, so a mutated array would not trigger a re-render.

**Why `useReducer` here:** the assignment requires it. It also suits this state: every change to favourites goes through one named action, handled by one pure function. That function can be tested without React, and you can read exactly how favourites can change in one place.

**How `localStorage` works here:**

- **Loading:** `useReducer(favouritesReducer, [], loadFavourites)`. The third argument is an *init function*. React calls `loadFavourites([])` once, on the first render. It reads `celebrare-favourites`, runs `JSON.parse`, and returns the saved array. If nothing is saved, if the JSON is broken, or if the value is not an array, it returns the default `[]` (and logs a warning when parsing fails).
- **Saving:** in `Gallery`, `useEffect(() => localStorage.setItem(...), [favouriteIds])` writes the list every time the reducer returns a new array.

**Why the reducer does not touch `localStorage`:** a reducer must be *pure*. Given the same state and action it must return the same result, with no side effects. React can call reducers more than once (StrictMode does this on purpose in development), and a pure reducer is easy to test. Reading or writing storage is a side effect, so it lives in the init function and in an effect.

---

## D. `useCallback` and `useMemo` (in `Gallery.jsx`)

```js
const handleSearchChange = useCallback((event) => {
  setSearchQuery(event.target.value)
}, [])

const filteredPhotos = useMemo(() => {
  const query = searchQuery.trim().toLowerCase()
  return photos.filter((photo) => photo.author.toLowerCase().includes(query))
}, [photos, searchQuery])
```

**The search handler:** `handleSearchChange` runs on every keystroke and saves the input's text in `searchQuery`. It is passed to `<SearchBar onChange={...} />`.

**What `useCallback` memoizes:** the handler function itself. Without it, a brand-new function would be created on every render of `Gallery`. With it, React returns the *same* function every time. The dependency array is `[]` because the function only uses `setSearchQuery`, which React guarantees never changes.

**What `useMemo` computes:** the filtered list. It lowercases both the query and each author name (which makes the search case-insensitive) and keeps the photos whose author contains the query. Dependencies: `[photos, searchQuery]`. It recalculates only when the photos arrive or the search text changes. Toggling a heart re-renders `Gallery`, but both dependencies are unchanged, so React reuses the previous filtered array instead of filtering again.

**Searching never calls the API:** the fetch effect depends only on `attempt`. Typing changes `searchQuery`, which is not in that array, so it only re-filters the data already in memory.

**What would happen if you removed them** (be honest about this, it is the point of the question):

- **Remove `useMemo`:** the app works exactly the same. The filter would run on every render, including every heart toggle, instead of only when `photos` or `searchQuery` change. With 30 photos that cost is tiny. With thousands of items, or a slower calculation, the saved work would start to matter.
- **Remove `useCallback`:** the app works exactly the same. `SearchBar` would receive a new function on every render. `SearchBar` is not wrapped in `React.memo`, so it re-renders with `Gallery` either way. Today the hook demonstrates *stable function identity*. That identity becomes useful when the function goes to a memoized child (`React.memo`) or into another hook's dependency array.

Neither hook is needed for the search to work. They are memoization tools that avoid repeated work and keep references stable.

---

## E. Five-minute recording script

Before recording: run `npm run dev`, open http://localhost:5173, and have the editor open with the files below in tabs. Optionally clear favourites first: DevTools → Application → Local Storage → delete `celebrare-favourites`.

**0:00–1:00: the app working**
- Refresh the page. Point out the spinner and "Loading photos…" (it may be brief), then the grid of 30 photos.
- Resize the window, or use DevTools device mode: 4 columns on desktop, 2 on tablet, 1 on mobile.
- Type `alej` in the search box. Only Alejandro Escamilla's photos remain. Type `ALEJ` to show it is case-insensitive.
- Open DevTools → Network, type more letters, and show that no new request appears.
- Type `zzz` to show "No photos match "zzz"". Press Escape, or click the ✕ in the input, to clear it. The ✕ is the browser's built-in clear button for `type="search"` inputs; Chrome and Safari show it, Firefox does not.

**1:00–1:45: favourites and persistence**
- Click two hearts. They fill red. Click one again to remove it.
- Show DevTools → Application → Local Storage → `celebrare-favourites` containing the IDs.
- Refresh. The same hearts are still filled.

**1:45–2:40: `src/hooks/useFetchPhotos.js`**
- "It returns `photos`, `loading`, `error`, plus `retry` for the Try again button."
- Walk through the effect: `AbortController`, `fetch`, the `response.ok` check, `setPhotos` / `setError`, `setLoading(false)`, and the cleanup that aborts.
- "If the API fails, the catch stores the message, and Gallery shows the error box with a Try again button. Retry bumps `attempt`, which is in the dependency array, so the effect runs again."
- "Gallery never calls fetch itself. It only reads these values."

**2:40–3:35: `src/reducers/favouritesReducer.js`, then the `useReducer` line in `Gallery.jsx`**
- "State is an array of photo IDs. One action, `TOGGLE_FAVOURITE`: remove the ID if it's there, otherwise add it. Always a new array, never mutated."
- "I used `useReducer` because the assignment requires it, and because every change to favourites goes through one named action in one pure function I can test on its own."
- "`loadFavourites` is the init function. It runs once and safely falls back to an empty list if storage is empty or corrupted. The `useEffect` in Gallery saves on every change. The reducer itself stays pure, with no storage calls."

**3:35–4:25: `useCallback` and `useMemo` in `Gallery.jsx`**
- "`useCallback` keeps the same search handler function across renders. Its dependency array is empty because `setSearchQuery` never changes."
- "`useMemo` computes the filtered list and only recalculates when `photos` or `searchQuery` change, so toggling a heart doesn't re-run the filter."
- "If I removed them, the app would still work. These hooks avoid repeated work and keep function identity stable. For 30 photos the difference is small, but it matters with large lists or memoized children."

**4:25–5:00: one difficult thing (this is what actually happened in this build)**
- "While testing, I noticed the Network tab showed **two** requests to `/v2/list` on every page load, even though the effect should run once."
- "The cause is React StrictMode, which `main.jsx` turns on. In development it mounts, unmounts and remounts each component to catch missing cleanups. My cleanup calls `controller.abort()`, so the first request is cancelled within a couple of milliseconds, and the second one succeeds."
- "The cancelled request still rejects with an `AbortError`. I tested removing the line `if (err.name === 'AbortError') return`. The page then showed 'Could not load photos. signal is aborted without reason', even though the second request succeeded. So that one line is what keeps a cancelled request from being treated as a real failure. StrictMode only double-runs effects in development. I checked the production build (`npm run build`, then `npm run preview`), and it makes exactly one request."

---

## Likely interviewer questions

**Why does `fetch` need a `response.ok` check?**
`fetch` only rejects on network errors. A 404 or 500 still resolves, so without the check the code would try to use an error page as photo data.

**Why is `searchQuery` `useState` but favourites `useReducer`?**
The search is one string replaced on every keystroke, so `useState` fits. Favourites change through a named action with add/remove logic, and the assignment requires a reducer for them.

**Why store only IDs?**
The photo details come from the API on every load. Storing only IDs keeps `localStorage` small and avoids two copies of the same data.

**What is the third argument to `useReducer`?**
An init function. React calls it once with the second argument to build the starting state, so `localStorage` is read only on the first render, not on every render.

**Why is `loadFavourites` called twice in development?**
StrictMode calls init functions (and reducers) twice in development to expose impure code. Because it is pure apart from a read, calling it twice is harmless.

**How is the grid responsive?**
`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`. Tailwind's `md` starts at 768px (tablet) and `lg` at 1024px (desktop). Below 768px it is one column.

**Why `loading="lazy"` on the images?**
`download_url` points to the full-size photo (about 400–500 KB each when I measured). Lazy loading makes the browser fetch images only as they approach the screen.

**Why `key={photo.id}`?**
It gives React a stable identity for each card, so filtering removes and keeps the right cards instead of re-using them in the wrong place.

**Is the heart accessible?**
It is a real `<button>` with an `aria-label` ("Add photo by … to favourites" or "Remove …") and `aria-pressed`. It has a visible focus outline, and the SVG is `aria-hidden`.

**Hardest part (one line for the Google Form):**
Understanding why StrictMode sent two API requests on load, and making sure the aborted one wasn't shown as an error.
