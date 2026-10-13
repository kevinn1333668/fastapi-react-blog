import { redirect } from "react-router-dom";
import {
  fetchPostsPage,
  fetchPostById,
} from "../../api/posts";
import {
  requireAdminOrRedirect,
  requireAuthOrRedirect,
  requireUserFeedOrRedirect,
  withApiGuard,
} from "./helpers";

export async function homePostsLoader() {
  requireUserFeedOrRedirect();
  return withApiGuard(() => fetchPostsPage({ limit: 10, offset: 0 }));
}

export async function adminPostsLoader() {
  requireAdminOrRedirect();
  return withApiGuard(async () => {
    const data = await fetchPostsPage({ limit: 50, offset: 0 });
    return data.items ?? [];
  });
}

export async function changePostLoader({ request }) {
  requireAdminOrRedirect();
  const url = new URL(request.url);
  const postId = url.searchParams.get("postId");

  if (!postId) {
    throw redirect("/settings");
  }

  return withApiGuard(async () => {
    try {
      return await fetchPostById(postId);
    } catch (err) {
      if (err.status === 404) {
        throw redirect("/settings");
      }
      throw err;
    }
  });
}

/** @deprecated use adminPostsLoader for /settings */
export const postsLoader = adminPostsLoader;
