import { useCallback, useEffect, useState } from "react";
import { fetchComments, createComment } from "@/features/comments/api/comments.js";

function getErrorMessage(err) {
  if (err?.status === 404) return "Пост не найден";
  if (err?.status === 403) return "Нет прав для этого действия";
  return "Не удалось выполнить действие. Попробуйте ещё раз.";
}

export function useComments(postId, open) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchComments(postId);
      setComments(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (!open || !postId) return;
    loadComments();
    setNewComment("");
    setActionError(null);
  }, [open, postId, loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);
    try {
      await createComment(postId, trimmed);
      setNewComment("");
      await loadComments();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentError = (err) => {
    setActionError(getErrorMessage(err));
  };

  const handleUpdated = (updated) => {
    setComments((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c)),
    );
    setActionError(null);
  };

  const handleDeleted = (commentId) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setActionError(null);
  };

  return {
    comments, loading, error, actionError, newComment, setNewComment, isSubmitting,
    loadComments, handleSubmit, handleCommentError, handleUpdated, handleDeleted,
  };
}
