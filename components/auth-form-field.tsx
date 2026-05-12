export function AuthFormField({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
      >
        {label}
        {required ? (
          <span className="ml-1 text-indigo-600 dark:text-indigo-400">*</span>
        ) : null}
      </label>
      {hint ? (
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{hint}</p>
      ) : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

