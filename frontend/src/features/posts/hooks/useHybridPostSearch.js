import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchPostsPage } from "@/features/posts/api/posts.js";
import { filterPostsByQuery, scanPosts } from "@/features/posts/utils/postSearch.js";

const initial = { items: [], offset: 0, exhausted: false, error: "", loading: false };

export function useHybridPostSearch(loadedItems, { debounceMs = 400 } = {}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [remote, setRemote] = useState(initial);
  const controller = useRef(null);
  const isActive = Boolean(debouncedQuery);
  const localMatches = useMemo(
    () => filterPostsByQuery(loadedItems, debouncedQuery),
    [loadedItems, debouncedQuery],
  );

  const load = useCallback(async (term, previous) => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setRemote({ ...previous, loading: true, error: "" });
    try {
      const result = await scanPosts(fetchPostsPage, {
        query: term,
        offset: previous.offset,
        excluded: [...loadedItems, ...previous.items].map((post) => post.id),
        signal: request.signal,
      });
      if (request.signal.aborted) return;
      setRemote({
        ...initial,
        items: [...previous.items, ...result.found],
        exhausted: result.exhausted,
        offset: result.offset,
      });
    } catch {
      if (!request.signal.aborted) {
        setRemote({ ...previous, error: "Не удалось выполнить поиск. Попробуйте ещё раз." });
      }
    }
  }, [loadedItems]);

  useEffect(() => {
    const term = query.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(term);
      if (term) load(term, initial);
      else setRemote(initial);
    }, term ? debounceMs : 0);
    return () => {
      clearTimeout(timer);
      controller.current?.abort();
    };
  }, [query, debounceMs, load]);

  return {
    query,
    setQuery,
    clearQuery: () => setQuery(""),
    debouncedQuery,
    isActive,
    localMatches,
    remoteMatches: remote.items,
    remoteLoading: remote.loading && !remote.offset,
    remoteLoadingMore: remote.loading && Boolean(remote.offset),
    remoteError: remote.error,
    hasMoreRemote: !remote.exhausted,
    loadMoreRemote: () => {
      if (!remote.loading && !remote.exhausted && query.trim() === debouncedQuery) {
        load(debouncedQuery, remote);
      }
    },
  };
}
