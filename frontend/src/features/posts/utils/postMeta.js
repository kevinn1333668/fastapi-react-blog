const clock = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const calendar = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

export function postDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function postTime(value) {
  const date = postDate(value);
  return date ? clock.format(date) : "";
}

export function dayLabel(date, today) {
  if (!date) return "";
  if (date.toDateString() === today.toDateString()) return "Сегодня";
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Вчера";
  const year = date.getFullYear();
  return calendar.format(date) + (year === today.getFullYear() ? "" : ` ${year}`);
}

export function postAuthor(post, currentUser) {
  const authorId = post.author?.id ?? post.author_id ?? post.user?.id ?? post.user_id;
  const ownPost = currentUser?.id != null && authorId != null &&
    String(authorId).trim() !== "" && String(authorId) === String(currentUser.id);
  const name = [
    post.author?.username, post.author_username, post.author,
    post.user?.username, post.username,
    ownPost ? currentUser.username : null,
  ]
    .find(value => typeof value === "string" && value.trim())?.trim();
  const initials = name?.split(/\s+/).slice(0, 2)
    .map(word => Array.from(word)[0]).join("").toUpperCase();
  return { name: name || "Преподаватель", initials };
}
