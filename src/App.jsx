import Gallery from './components/Gallery'

export default function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Photo Gallery</h1>
          <p className="mt-2 text-stone-500">
            Browse photos from Picsum, search by author and save your favourites.
          </p>
        </header>
        <main>
          <Gallery />
        </main>
      </div>
    </div>
  )
}
