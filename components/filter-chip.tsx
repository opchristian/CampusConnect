type FilterChipProps = {
  children: React.ReactNode;
  pressed: boolean;
  onClick: () => void;
};

export function FilterChip({ children, pressed, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "min-h-10 rounded-full bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 ring-1 ring-indigo-600/80 transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          : "min-h-10 rounded-full bg-zinc-900 px-3 py-2 text-center text-sm font-medium text-zinc-200 ring-1 ring-zinc-700 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
      }
    >
      {children}
    </button>
  );
}
