import { redirect } from "react-router-dom";
import { deletePost } from "@/features/posts/api/posts.js";
import { ensureAdminAccess, authRedirect } from "@/features/auth/model/guards.js";

export default async function deletePostAction({ request }) {
  await ensureAdminAccess();

  const formData = await request.formData();
  const postId = formData.get("post_id");

  try {
    await deletePost(postId);
    return redirect("/settings");
  } catch (err) {
    const target = authRedirect(err);
    if (target) return redirect(target);
    return { error: "Ошибка при удалении поста" };
  }
}
