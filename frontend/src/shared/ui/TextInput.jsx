import { LockKeyhole, UserRound } from "lucide-react";

export default function TextInput({ label, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <span className="relative mt-1.5 block">
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
          {props.type === "password" ? <LockKeyhole size={18} /> : <UserRound size={18} />}
        </span>
        <input className="field pl-10 text-base font-normal" {...props} />
      </span>
    </label>
  );
}
