export default function SearchBar({ value, onChange }) {
  return (
    <div className="mb-8">
      <label htmlFor="author-search" className="mb-2 block text-sm font-medium text-stone-700">
        Search by author
      </label>
      <input
        id="author-search"
        type="search"
        value={value}
        onChange={onChange}
        placeholder="e.g. Alejandro"
        autoComplete="off"
        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-stone-900 placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 focus:outline-none sm:max-w-sm"
      />
    </div>
  )
}
