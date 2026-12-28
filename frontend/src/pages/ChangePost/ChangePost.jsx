import ImageUploader from "@/features/posts/components/ImageUploader.jsx";
import { useMemo, useState } from "react";
import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
} from "react-router-dom";
import { X } from "lucide-react";
import { API_BASE } from "@/shared/config/api.js";

export default function ChangePost() {
  const post = useLoaderData();
  return <PostEditor key={post.id} post={post} />;
}

function PostEditor({ post }) {
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  const isSubmitting = navigation.state === "submitting";

  const sortedInitialImages = useMemo(
    () => [...(post.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [post.images],
  );

  const [keptUrls, setKeptUrls] = useState(() =>
    sortedInitialImages.map((img) => img.file_url),
  );
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [clientError, setClientError] = useState("");

  const removeKeptUrl = (url) => {
    setKeptUrls((prev) => prev.filter((u) => u !== url));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const content = (form.content.value || "").trim();

    if (!content && keptUrls.length === 0 && selectedFiles.length === 0) {
      setClientError("Добавьте текст или хотя бы одно фото");
      return;
    }

    setClientError("");
    const fd = new FormData();
    fd.set("post_id", String(post.id));
    fd.set("content", form.content.value);
    fd.set("image_urls", JSON.stringify(keptUrls));
    selectedFiles.forEach((file) => fd.append("images", file));
    submit(fd, { method: "post", encType: "multipart/form-data" });
  };

  const displayError = clientError || actionData?.error;

  return (
    <div className="mx-auto w-[calc(100%-2rem)] max-w-2xl pb-10">
      <div className="flex flex-col-reverse items-start justify-between mb-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold">Редактировать пост</h1>
        <Link
          to="/settings"
          className="inline-flex min-h-11 items-center text-sm font-medium text-blue-700 hover:underline"
        >
          ← Назад к постам
        </Link>
      </div>

      <Form method="post" className="editor" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="post-content" className="mb-2 block text-sm font-medium">Содержание</label>
          <textarea
            id="post-content"
            name="content"
            rows={6}
            defaultValue={post.content ?? ""}
            className="field"
            placeholder="Введите текст поста..."
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Текущие фото</p>
          {keptUrls.length === 0 ? (
            <p className="text-sm text-gray-500">Нет сохранённых фото</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {keptUrls.map((url) => (
                <div
                  key={url}
                  className="relative overflow-hidden bg-gray-100 rounded-lg aspect-square"
                >
                  <img
                    src={`${API_BASE}${url}`}
                    alt="Фото поста"
                    className="object-cover w-full h-full"
                  />
                  <button
                    type="button"
                    onClick={() => removeKeptUrl(url)}
                    disabled={isSubmitting}
                    aria-label="Убрать фото из поста"
                    className="absolute top-1.5 right-1.5 flex items-center justify-center size-11 text-white bg-black/50 rounded-full hover:bg-black/70 disabled:opacity-50"
                  >
                    <X size={18} strokeWidth={2.5} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Добавить фото</p>
          <ImageUploader
            files={selectedFiles}
            onChange={setSelectedFiles}
            onError={setClientError}
            disabled={isSubmitting}
          />
        </div>

        {displayError && <p className="text-red-700">{displayError}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="primary-action"
          >
            {isSubmitting ? "Сохранение..." : "Сохранить"}
          </button>
          <Link
            to="/settings"
            className="inline-flex items-center rounded-xl px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Отмена
          </Link>
        </div>
      </Form>
    </div>
  );
}
