import { ArrowLeft } from "lucide-react";
import { useModalEffects } from "@/shared/hooks/useModalEffects.js";
import { useComments } from "@/features/comments/hooks/useComments.js";
import CommentItem from "./CommentItem.jsx";

export default function CommentsPanel({ postId, open, onClose }) {
  const {
    comments, loading, error, actionError, newComment, setNewComment, isSubmitting,
    loadComments, handleSubmit, handleCommentError, handleUpdated, handleDeleted,
  } = useComments(postId, open);
  const close = () => onClose(loading || error ? undefined : comments.length);
  useModalEffects(open, close);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-blue-950/35">
      <div
        className="absolute inset-0"
        onClick={close}
        aria-hidden="true"
      />

      <div role="dialog" aria-modal="true" aria-label="Комментарии" className="relative mx-auto flex h-full w-full flex-col bg-white shadow-xl md:my-auto md:h-[min(90dvh,48rem)] md:max-w-xl md:rounded-2xl">
        <header className="flex items-center gap-3 px-4 py-2 border-b border-blue-100 bg-blue-50 md:rounded-t-2xl shrink-0">
          <button
            type="button"
            onClick={close}
            aria-label="Закрыть комментарии"
            className="grid size-11 place-items-center text-gray-600 rounded-full hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-lg font-semibold text-gray-900">Комментарии</h2>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {loading && (
            <p className="px-4 py-8 text-sm text-center text-gray-500">
              Загрузка...
            </p>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center gap-3 px-4 py-8">
              <p className="text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={loadComments}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Повторить
              </button>
            </div>
          )}

          {!loading && !error && comments.length === 0 && (
            <p className="px-4 py-8 text-sm text-center text-slate-600">
              Пока нет комментариев
            </p>
          )}

          {!loading &&
            !error &&
            comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
                onError={handleCommentError}
              />
            ))}
        </div>

        {!error && (
          <footer className="safe-bottom px-3 py-3 border-t border-gray-200 shrink-0">
            {actionError && (
              <p className="mb-2 text-sm text-red-600">{actionError}</p>
            )}
            <form onSubmit={handleSubmit} className="flex gap-2">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Написать комментарий..."
                maxLength={2000}
                rows={2}
                className="field flex-1 resize-none text-sm"
              />
              <button
                type="submit"
                disabled={isSubmitting || !newComment.trim()}
                className="primary-action self-end px-2 sm:px-4"
              >
                {isSubmitting ? "..." : "Отправить"}
              </button>
            </form>
          </footer>
        )}
      </div>
    </div>
  );
}
