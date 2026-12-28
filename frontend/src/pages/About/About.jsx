// Здесь будет рассказ преподавателей о себе и о том, как появился EngBlog.
const biography = "";

export default function About() {
  return (
    <div className="mx-auto max-w-2xl px-4 pb-10">
      <p className="surface whitespace-pre-line p-5 leading-relaxed text-slate-700 sm:p-6">
        {biography.trim() || "Здесь преподаватели расскажут о себе и о том, как появился EngBlog."}
      </p>
    </div>
  );
}
