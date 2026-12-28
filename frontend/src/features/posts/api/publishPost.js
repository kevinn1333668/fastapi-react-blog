import { createPost } from "./posts.js";
import { uploadImages } from "./uploads.js";

export async function publishNewPost({ content, files = [] }) {
  const imageUrls = await uploadImages(files);
  return createPost(content || null, true, imageUrls);
}
