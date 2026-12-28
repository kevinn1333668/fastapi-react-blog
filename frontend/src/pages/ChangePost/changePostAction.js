import { redirect } from "react-router-dom";
import { updatePost } from "@/features/posts/api/posts.js";
import { uploadImages } from "@/features/posts/api/uploads.js";
import { ensureAdminAccess, authRedirect } from "@/features/auth/model/guards.js";
import { publicErrorMessage } from "@/shared/utils/publicError.js";

export default async function changePostAction({ request }) {
  await ensureAdminAccess();

  const formData = await request.formData();
  const postId = formData.get("post_id");

  if (!postId) {
    return redirect("/settings");
  }

  const content = (formData.get("content") || "").toString().trim();

  let keptUrls = [];
  try {
    keptUrls = JSON.parse(formData.get("image_urls") || "[]");
  } catch {
    keptUrls = [];
  }

  if (!Array.isArray(keptUrls)) {
    keptUrls = [];
  }

  const files = formData
    .getAll("images")
    .filter((f) => f instanceof Blob && f.size > 0);

  if (!content && keptUrls.length === 0 && files.length === 0) {
    return { error: "Добавьте текст или хотя бы одно фото" };
  }

  try {
    const newUrls = await uploadImages(files);
    await updatePost(postId, {
      content: content || null,
      imageUrls: [...keptUrls, ...newUrls],
    });

    return redirect("/settings");
  } catch (err) {
    const target = authRedirect(err);
    if (target) return redirect(target);
    return {
      error: publicErrorMessage(err, "Ошибка при сохранении поста"),
    };
  }
}
