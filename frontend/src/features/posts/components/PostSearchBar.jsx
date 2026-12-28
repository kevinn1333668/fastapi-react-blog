import { Search, X } from "lucide-react";

export default function PostSearchBar({ search }) {
  const { query: value, setQuery, clearQuery } = search;
  return (
    <div className="post-search sticky top-0 z-20 mb-3 sm:mb-6 bg-gradient-to-b from-stone-200 via-stone-200 via-80% to-transparent px-2 py-3">
      <div className="relative w-full max-w-xl mx-auto">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
          aria-hidden
        />
        <input
          type="search"
          value={value}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по тексту постов…"
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-gray-800 shadow-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          aria-label="Поиск постов"
        />
        {value ? (
          <button
            type="button"
            onClick={clearQuery}
            className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Очистить поиск"
          >
            <X size={18} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
