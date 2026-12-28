import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const types = ["image/jpeg", "image/png", "image/webp"];

function Preview({ file, index, compact, disabled, onRemove }) {
  const image = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="relative aspect-square overflow-hidden bg-gray-100 rounded-lg">
      <img ref={image} alt={compact ? "" : `Новое фото ${index + 1}`} className="object-cover w-full h-full" />
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label="Убрать фото"
        className={`absolute flex items-center justify-center size-11 text-white rounded-full bg-black/50 ${compact
          ? "top-1 right-1" : "top-1.5 right-1.5 hover:bg-black/70 disabled:opacity-50"}`}
      >
        <X size={18} strokeWidth={compact ? 2 : 2.5} />
      </button>
    </div>
  );
}

export default function ImageUploader({ files, onChange, onError, disabled, compact = false }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);

  function add(incoming) {
    const list = Array.from(incoming);
    if (disabled || !list.length) return;
    if (list.some((file) => !types.includes(file.type))) {
      onError("Допустимы только JPEG, PNG и WebP");
      return;
    }
    onError("");
    onChange([...files, ...list]);
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={types.join(",")}
        multiple
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          add(event.target.files);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center w-full gap-2 px-4 transition border border-dashed rounded-xl disabled:opacity-50
          ${compact ? "mt-4 py-6" : "py-6 hover:bg-blue-50 disabled:cursor-not-allowed"}
          ${dragging ? "border-blue-600 bg-blue-100" : "border-blue-300 bg-blue-50/60 hover:border-blue-500"}`}
      >
        <ImagePlus size={24} className="text-blue-700" aria-hidden="true" />
        {compact ? <span className="text-sm text-blue-800">Добавить фото</span> : (
          <>
            <span className="text-sm font-medium text-blue-800">Нажмите или перетащите фото сюда</span>
            <span className="text-xs text-slate-600">JPEG, PNG, WebP</span>
          </>
        )}
      </button>
      {files.length > 0 && (
        <div className={compact ? "grid grid-cols-3 gap-2 mt-3" : "grid grid-cols-2 gap-3 mt-3 sm:grid-cols-3"}>
          {files.map((file, index) => (
            <Preview
              key={`${file.name}-${index}`}
              file={file}
              index={index}
              compact={compact}
              disabled={disabled}
              onRemove={() => onChange(files.filter((_, i) => i !== index))}
            />
          ))}
        </div>
      )}
    </>
  );
}
