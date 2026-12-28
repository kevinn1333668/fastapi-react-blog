import { request } from "@/shared/api/client.js";

async function uploadImage(file) {
  const body = new FormData();
  body.append("file", file);

  const data = await request("/admin/uploads/image", {
    method: "POST",
    body,
  });
  return data.file_url;
}

export async function uploadImages(files) {
  const urls = [];
  for (const file of files) urls.push(await uploadImage(file));
  return urls;
}
