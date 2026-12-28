import ImageUploader from "./ImageUploader.jsx";
import { useModalEffects } from "@/shared/hooks/useModalEffects.js";
import { useCallback, useState } from "react";
import { useNavigate, useRevalidator } from "react-router-dom";
import { Paperclip, Send, X } from "lucide-react";
import { publishNewPost } from "@/features/posts/api/publishPost.js";
import { authRedirect } from "@/features/auth/model/guards.js";
import { publicErrorMessage } from "@/shared/utils/publicError.js";

const COMPOSER_BAR_CLASS = "w-[min(100%,36rem)]";
const COMPOSER_SHEET_CLASS = "w-[min(100%,40rem)]";

export default function PostComposer() {
  const navigate = useNavigate();
  const revalidator = useRevalidator();

  const [barText, setBarText] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetText, setSheetText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setSheetText("");
    setSelectedFiles([]);
    setError("");
  }, []);

  useModalEffects(sheetOpen, closeSheet);

  const openSheet = () => {
    setSheetText(barText);
    setSheetOpen(true);
    setError("");
  };

  const submitPost = async ({ content, files }) => {
    setIsSubmitting(true);
    setError("");
    try {
      await publishNewPost({ content: content.trim(), files });
      setBarText("");
      closeSheet();
      revalidator.revalidate();
    } catch (err) {
      const target = authRedirect(err);
      if (target) navigate(target, { replace: true });
      else {
        setError(publicErrorMessage(err, "Не удалось опубликовать пост"));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSend = () => {
    const text = barText.trim();
    if (!text || isSubmitting) return;
    submitPost({ content: text, files: [] });
  };

  const handleBarKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleQuickSend();
    }
  };

  const handleSheetPublish = () => {
    const text = sheetText.trim();
    if (!text && selectedFiles.length === 0) {
      setError("Добавьте текст или хотя бы одно фото");
      return;
    }
    submitPost({ content: text, files: selectedFiles });
  };

  const canQuickSend = barText.trim().length > 0 && !isSubmitting;

  return (
    <>
      {sheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-blue-950/35"
          role="presentation"
          onClick={closeSheet}
        />
      )}

      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="composer-sheet-title"
          className={`fixed bottom-0 left-1/2 z-50 flex flex-col max-h-[min(94dvh,640px)] -translate-x-1/2 ${COMPOSER_SHEET_CLASS} bg-white rounded-t-3xl shadow-xl sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-2xl`}
        >
          <div className="flex shrink-0 items-center justify-between px-4 py-2 sm:px-6 border-b border-slate-100">
            <h3 id="composer-sheet-title" className="text-lg font-semibold">Новый пост</h3>
            <button type="button" aria-label="Закрыть редактор" onClick={closeSheet} className="grid size-11 place-items-center">
              <X size={20} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">

            <textarea
              value={sheetText}
              onChange={(e) => setSheetText(e.target.value)}
              rows={5}
              disabled={isSubmitting}
              aria-label="Текст поста"
              placeholder="Текст поста..."
              className="field resize-y"
            />

            <ImageUploader
              compact
              files={selectedFiles}
              onChange={setSelectedFiles}
              onError={setError}
              disabled={isSubmitting}
            />

            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          </div>

          <div className="safe-bottom shrink-0 p-4 sm:px-6 border-t border-gray-100">
            <button
              type="button"
              onClick={handleSheetPublish}
              disabled={isSubmitting}
              className="primary-action w-full"
            >
              {isSubmitting ? "Публикация…" : "Опубликовать"}
            </button>
          </div>
        </div>
      )}

      <div className="post-composer safe-bottom fixed inset-x-0 bottom-0 z-30 flex justify-center px-2 pb-3 sm:px-4 pointer-events-none">
        <div
          className={`pointer-events-auto flex items-center gap-2 ${COMPOSER_BAR_CLASS} px-3 py-2 bg-white border border-gray-200 rounded-2xl shadow-lg shadow-blue-950/10 focus-within:ring-2 focus-within:ring-blue-300`}
        >
          <button
            type="button"
            onClick={openSheet}
            disabled={isSubmitting}
            aria-label="Добавить фото"
            className="flex shrink-0 justify-center items-center size-11 text-blue-800 rounded-full transition hover:bg-blue-50 disabled:opacity-50"
          >
            <Paperclip size={20} />
          </button>

          <input
            type="text"
            value={barText}
            onChange={(e) => setBarText(e.target.value)}
            onKeyDown={handleBarKeyDown}
            disabled={isSubmitting}
            aria-label="Текст быстрой публикации"
            placeholder="Написать пост..."
            className="flex-1 min-w-0 px-2 py-2 text-gray-800 bg-transparent focus:outline-none"
          />

          <button
            type="button"
            onClick={handleQuickSend}
            disabled={!canQuickSend}
            aria-label="Опубликовать"
            className="flex shrink-0 justify-center items-center size-11 text-white bg-blue-700 rounded-full transition hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {error && !sheetOpen && (
        <p className="fixed bottom-[4.5rem] left-1/2 z-30 px-3 py-1 text-sm text-red-600 bg-white rounded-lg shadow -translate-x-1/2">
          {error}
        </p>
      )}
    </>
  );
}
