export default function SubmitButton({
  pending, pendingText, children, className = "",
}) {
  return (
    <button type="submit" disabled={pending} className={`primary-action w-full ${className}`}>
      {pending ? pendingText : children}
    </button>
  );
}
