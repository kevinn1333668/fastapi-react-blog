import { useMemo, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import { ChevronRight, MessageCircle, UserRound } from "lucide-react";
import { postAuthor, postTime } from "../utils/postMeta.js";
import { useServerUser } from "@/features/auth/hooks/useServerUser.js";
import { API_BASE } from "@/shared/config/api.js";
import ActionsMenu from "@/shared/ui/ActionsMenu.jsx";
import CommentsPanel from "@/features/comments/components/CommentsPanel.jsx";
import HighlightedText from "./HighlightedText.jsx";

export default function PostCard({
  post,
  priority = false,
  isAdmin = false,
  onDelete,
  onEdit,
  highlightQuery = "",
}) {
  const { id: postId, images = [], created_at: date } = post;
  const content = post.content || "Описание отсутствует";
  const PREVIEW_LIMIT = 4;
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comments_count);

  const sortedImages = useMemo(
    () => [...images].sort((a, b) => a.sort_order - b.sort_order),
    [images]
  );
  const hasImages = sortedImages.length > 0;
  const currentUser = useServerUser();
  const { name, initials } = postAuthor(post, currentUser);
  const time = postTime(date);

  const previewImages = useMemo(
    () => sortedImages.slice(0, PREVIEW_LIMIT),
    [sortedImages]
  );
  const previewCount = previewImages.length;

  const gridClassName = useMemo(() => {
    if (previewCount <= 1) return "grid-cols-1";
    if (previewCount === 2) return "grid-cols-2";
    return "grid-cols-2 grid-rows-2";
  }, [previewCount]);

  const slides = useMemo(
    () =>
      sortedImages.map((img) => ({
        src: `${API_BASE}${img.file_url}`,
      })),
    [sortedImages]
  );

  const openLightboxAt = (index) => {
    if (!hasImages) return;
    const clampedIndex = Math.max(0, Math.min(index, sortedImages.length - 1));
    setLightboxIndex(clampedIndex);
    setIsLightboxOpen(true);
  };

  return (
    <div className="mx-auto my-4 w-[calc(100%-1.5rem)] max-w-2xl sm:my-6 sm:w-[calc(100%-3rem)]">
      <div className="relative">
        {isAdmin && <ActionsMenu onEdit={onEdit} onDelete={onDelete} />}
        <article className="post-card surface overflow-hidden">
          <header className={`flex items-center gap-2.5 px-4 pt-4 ${isAdmin ? "pr-16" : ""}`}>
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-semibold text-blue-800">
              {initials || <UserRound size={18} />}
            </span>
            <span className="truncate text-sm font-semibold text-blue-950 sm:text-base" title={name}>{name}</span>
            {time && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <time dateTime={date} className="shrink-0 text-xs text-slate-600 sm:text-sm">{time}</time>
              </>
            )}
          </header>
          {hasImages && (
            <div className="px-4 pt-4">
              <div
                className={`grid ${gridClassName} gap-1 overflow-hidden bg-gray-100 rounded-lg`}
              >
                {previewImages.map((image, idx) => {
                  const isLastPreview =
                    idx === PREVIEW_LIMIT - 1 &&
                    sortedImages.length > PREVIEW_LIMIT;
                  const remainingCount = sortedImages.length - PREVIEW_LIMIT;
                  const key = image.id ?? image.file_url ?? idx;
                  const src = `${API_BASE}${image.file_url}`;
                  const isSingle = previewCount === 1;
                  const isThreeFirst = previewCount === 3 && idx === 0;
                  const tileClassName = isSingle
                    ? "aspect-video"
                    : isThreeFirst
                    ? "row-span-2 h-full"
                    : "aspect-square";
                  const imageClassName = isSingle
                    ? "object-contain"
                    : "object-cover";

                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => openLightboxAt(idx)}
                      className={`relative overflow-hidden bg-gray-200 ${tileClassName}`}
                      aria-label={`Открыть фото ${idx + 1} из ${
                        sortedImages.length
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${content} - фото ${idx + 1}`}
                        className={`${imageClassName} w-full h-full`}
                        loading={priority && idx === 0 ? "eager" : "lazy"}
                        fetchPriority={priority && idx === 0 ? "high" : "auto"}
                        decoding="async"
                      />

                      {isLastPreview && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/55">
                          <span className="text-3xl font-semibold text-white">
                            +{remainingCount}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="whitespace-pre-wrap p-4 leading-relaxed text-gray-700">
            <HighlightedText text={content} query={highlightQuery} />
          </p>
          {postId != null && (
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="flex min-h-12 w-full items-center gap-2 border-t border-slate-100 px-4 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-50 focus-visible:outline-offset-[-3px]"
            >
              <MessageCircle aria-hidden="true" size={17} />
              Комментарии
              {Number.isSafeInteger(commentCount) && commentCount >= 0 && (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs">{commentCount}</span>
              )}
              <ChevronRight aria-hidden="true" className="ml-auto" size={17} />
            </button>
          )}
        </article>
      </div>

      {commentsOpen && postId != null && (
        <CommentsPanel
          postId={postId}
          open={commentsOpen}
          onClose={(count) => {
            if (count !== undefined) setCommentCount(count);
            setCommentsOpen(false);
          }}
        />
      )}

      {isLightboxOpen && hasImages && (
        <Lightbox
          open={isLightboxOpen}
          close={() => setIsLightboxOpen(false)}
          slides={slides}
          index={lightboxIndex}
          on={{
            view: ({ index }) => setLightboxIndex(index),
          }}
        />
      )}
    </div>
  );
}
