import { request } from "@/shared/api/client.js";

export function fetchComments(postId) {
  return request(`/posts/${postId}/comments`);
}

export function createComment(postId, content) {
  return request(`/posts/${postId}/comments`, {
    method: "POST",
    json: { content },
  });
}

export function updateComment(commentId, content) {
  return request(`/comments/${commentId}`, {
    method: "PATCH",
    json: { content },
  });
}

export function deleteComment(commentId) {
  return request(`/comments/${commentId}`, {
    method: "DELETE",
  });
}
