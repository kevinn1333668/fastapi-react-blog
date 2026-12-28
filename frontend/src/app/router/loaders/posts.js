import { redirect } from "react-router-dom";
import { fetchPostsPage, fetchPostById } from "@/features/posts/api/posts.js";
import { ensureAdminAccess } from "@/features/auth/model/guards.js";
import { protectedLoader, requireUserFeedOrRedirect } from "./helpers.js";

export const homePostsLoader = protectedLoader(requireUserFeedOrRedirect, ({ request }) =>
  fetchPostsPage({ limit: 10, offset: 0, signal: request.signal }),
);

export const adminPostsLoader = protectedLoader(ensureAdminAccess, async ({ request }) => {
  const limit = 20;
  const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page * limit) || !Number.isInteger(page) || page < 1) {
    throw redirect("/settings");
  }
  const data = await fetchPostsPage({ limit, offset: (page - 1) * limit, signal: request.signal });
  const pages = Math.max(1, Math.ceil(data.total / limit));
  if (page > pages) throw redirect(`/settings?page=${pages}`);
  return { posts: data.items, page, pages };
});

export const changePostLoader = protectedLoader(ensureAdminAccess, ({ request }) => {
  const postId = new URL(request.url).searchParams.get("postId");
  if (!postId) throw redirect("/settings");
  return fetchPostById(postId);
}, "/settings");
