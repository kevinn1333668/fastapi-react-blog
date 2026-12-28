import PostCard from "@/features/posts/components/PostCard.jsx";
import PostList from "@/features/posts/components/PostList.jsx";
import PostComposer from "@/features/posts/components/PostComposer.jsx";
import PostSearchBar from "@/features/posts/components/PostSearchBar.jsx";
import PostSearchResults from "@/features/posts/components/PostSearchResults.jsx";
import { useMemo } from "react";
import { useLoaderData, Link, useSubmit, useNavigate } from "react-router-dom";
import { useHybridPostSearch } from "@/features/posts/hooks/useHybridPostSearch.js";

function AdminPosts() {
  const { posts, page, pages } = useLoaderData();
  const navigate = useNavigate();
  const submit = useSubmit();
  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => b.id - a.id),
    [posts],
  );

  const search = useHybridPostSearch(sortedPosts);

  const renderPost = (post, highlightQuery) => (
    <PostCard
      key={post.id}
      post={post}
      isAdmin={true}
      highlightQuery={highlightQuery}
      onDelete={() => submit({ post_id: String(post.id) }, { method: "post" })}
      onEdit={() => navigate(`/settings/change?postId=${post.id}`)}
    />
  );

  return (
    <>
      <PostSearchBar search={search} />

      <div>
        {search.isActive ? (
          <PostSearchResults search={search} renderPost={renderPost} />
        ) : (
          <>
            <PostList items={sortedPosts} renderPost={renderPost} />
            {pages > 1 && (
              <nav aria-label="Страницы постов" className="flex flex-wrap items-center justify-center gap-x-4 px-2 py-4 text-sm sm:text-base">
                {page > 1 && <Link className="text-blue-800 underline" to={`?page=${page - 1}`}>Назад</Link>}
                <span>Страница {page} из {pages}</span>
                {page < pages && <Link className="text-blue-800 underline" to={`?page=${page + 1}`}>Далее</Link>}
              </nav>
            )}
          </>
        )}
      </div>

      <PostComposer />
    </>
  );
}

export default AdminPosts;
