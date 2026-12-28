import PostCard from "@/features/posts/components/PostCard.jsx";
import PostSearchBar from "@/features/posts/components/PostSearchBar.jsx";
import PostSearchResults from "@/features/posts/components/PostSearchResults.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import PostList from "@/features/posts/components/PostList.jsx";
import { useLoaderData } from "react-router-dom";
import { fetchPostsPage } from "@/features/posts/api/posts.js";
import { useHybridPostSearch } from "@/features/posts/hooks/useHybridPostSearch.js";

const renderPost = (post, highlightQuery, priority = false) => (
  <PostCard
    key={post.id}
    post={post}
    priority={priority}
    highlightQuery={highlightQuery}
  />
);

function Home() {
  const initial = useLoaderData();
  const initialItems = initial?.items ?? [];
  const initialTotal = initial?.total ?? initialItems.length;
  const pageLimit = initial?.limit ?? 10;

  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(null);

  const search = useHybridPostSearch(items);

  const hasMore = items.length < total;
  const sentinelRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (search.isActive) return;
    if (isLoadingMore) return;
    if (!hasMore) return;

    setIsLoadingMore(true);
    setLoadMoreError(null);
    try {
      const data = await fetchPostsPage({
        limit: pageLimit,
        offset: items.length,
      });
      const nextItems = data?.items ?? [];
      setItems((prev) => [...prev, ...nextItems]);
      setTotal(nextItems.length ? (data?.total ?? total) : items.length);
    } catch {
      setLoadMoreError("Не удалось загрузить посты");
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, items.length, pageLimit, search.isActive, total]);

  useEffect(() => {
    if (search.isActive || loadMoreError) return;
    if (!sentinelRef.current) return;

    const el = sentinelRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) {
          loadMore();
        }
      },
      { root: null, rootMargin: "400px 0px", threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, search.isActive, loadMoreError]);

  return (
    <div>
      <PostSearchBar search={search} />

      {search.isActive ? (
        <PostSearchResults search={search} renderPost={renderPost} />
      ) : (
        <>
          <PostList items={items} renderPost={renderPost} prioritizeFirst />

          <div className="flex flex-col gap-2 items-center py-6">
            {isLoadingMore && <p className="text-gray-500">Загрузка...</p>}
            {loadMoreError && (
              <button type="button" className="text-red-700 underline" onClick={loadMore}>
                {loadMoreError}. Повторить
              </button>
            )}
            {!hasMore && items.length > 0 && (
              <p className="text-gray-400">Больше постов нет</p>
            )}
            <div ref={sentinelRef} className="w-full h-1" />
          </div>
        </>
      )}
    </div>
  );
}

export default Home;
