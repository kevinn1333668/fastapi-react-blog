import { API_BASE } from "../config/api";
import { apiFetch } from "./client";

export async function fetchPostsPage({ limit = 10, offset = 0 } = {}) {
  const url = new URL(`${API_BASE}/posts`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  const res = await apiFetch(url.pathname + url.search);
  if (!res.ok) {
    const err = new Error("Failed to fetch posts");
    err.status = res.status;
    throw err;
  }

  return res.json();
}

export async function createPost(content, isPublished = true, imageUrls = []) {
  const res = await apiFetch("/admin/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content,
      image_urls: imageUrls,
      is_published: isPublished,
    }),
  });

  if (!res.ok) {
    const err = new Error("Failed to create post");
    err.status = res.status;
    try {
      const data = await res.json();
      err.detail = data.detail;
    } catch {
      /* ignore */
    }
    throw err;
  }

  return res.json();
}

export async function fetchPostById(postId) {
  const res = await apiFetch(`/posts/${postId}`);
  if (!res.ok) {
    const err = new Error("Failed to fetch post");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function updatePost(
  postId,
  { content, isPublished, imageUrls },
) {
  const res = await apiFetch(`/admin/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content,
      is_published: isPublished,
      image_urls: imageUrls,
    }),
  });

  if (!res.ok) {
    const err = new Error("Failed to update post");
    err.status = res.status;
    try {
      const data = await res.json();
      err.detail = data.detail;
    } catch {
      /* ignore */
    }
    throw err;
  }

  return res.json();
}

export async function deletePost(postId) {
  const response = await apiFetch(`/admin/posts/${postId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = new Error("Failed to delete post");
    error.status = response.status;
    throw error;
  }

  return true;
}
