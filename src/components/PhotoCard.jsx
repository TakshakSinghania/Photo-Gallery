export default function PhotoCard({ photo, isFavourite, onToggleFavourite }) {
  const label = isFavourite
    ? `Remove photo by ${photo.author} from favourites`
    : `Add photo by ${photo.author} to favourites`

  return (
    <li className="overflow-hidden rounded-xl border border-stone-200 bg-white transition-shadow hover:shadow-md">
      <img
        src={photo.download_url}
        alt={`Photo by ${photo.author}`}
        loading="lazy"
        className="aspect-[4/3] w-full bg-stone-100 object-cover"
      />
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="min-w-0 truncate text-sm font-medium text-stone-800">{photo.author}</p>
        <button
          type="button"
          onClick={onToggleFavourite}
          aria-label={label}
          aria-pressed={isFavourite}
          className="shrink-0 rounded-full p-2 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          <svg
            viewBox="0 0 24 24"
            strokeWidth="2"
            aria-hidden="true"
            className={`h-5 w-5 stroke-current ${isFavourite ? 'fill-current text-rose-500' : 'fill-none text-stone-400'}`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
        </button>
      </div>
    </li>
  )
}
