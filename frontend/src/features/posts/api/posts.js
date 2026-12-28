import { request } from "@/shared/api/client.js";

export function fetchPostsPage({ limit = 10, offset = 0, signal } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  return request(`/posts?${params}`, { signal });
}

export function createPost(content, isPublished = true, imageUrls = []) {
  return request("/admin/posts", {
    method: "POST",
    json: {
      content,
      image_urls: imageUrls,
      is_published: isPublished,
    },
  });
}

export function fetchPostById(postId) {
  return request(`/posts/${postId}`);
}

export function updatePost(
  postId,
  { content, isPublished, imageUrls },
) {
  return request(`/admin/posts/${postId}`, {
    method: "PATCH",
    json: {
      content,
      is_published: isPublished,
      image_urls: imageUrls,
    },
  });
}

export function deletePost(postId) {
  return request(`/admin/posts/${postId}`, {
    method: "DELETE",
  });
}
