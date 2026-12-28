import { Fragment, memo, useEffect, useState } from "react";
import { dayLabel, postDate } from "../utils/postMeta.js";

export default memo(function PostList({ items, renderPost, query = "", prioritizeFirst = false }) {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    const timer = setTimeout(() => setToday(new Date()), midnight.getTime() - Date.now());
    return () => clearTimeout(timer);
  }, [today]);

  return items.map((post, index) => {
    const date = postDate(post.created_at);
    const previous = postDate(items[index - 1]?.created_at);
    return (
      <Fragment key={post.id}>
        {date && date.toDateString() !== previous?.toDateString() && (
          <h2 className="my-4 text-center text-xs font-medium text-slate-600">
            <span className="inline-block rounded-full bg-white/75 px-3 py-1">
              {dayLabel(date, today)}
            </span>
          </h2>
        )}
        {renderPost(post, query, prioritizeFirst && index === 0)}
      </Fragment>
    );
  });
});
