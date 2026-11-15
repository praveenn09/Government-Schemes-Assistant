export default function Sources({ sources }) {
  if (!sources?.length) return null;

  return (
    <details className="mt-2 text-xs text-slate-600">
      <summary className="cursor-pointer select-none font-medium text-indigo-800">
        Sources ({sources.length})
      </summary>
      <div className="mt-2 space-y-2">
        {sources.map((s) => (
          <div key={s.ref} className="rounded-lg border-l-4 border-indigo-700 bg-white/80 p-2">
            <p className="font-semibold">
              [{s.ref}] {s.source} <span className="font-normal">(page {s.page})</span>
            </p>
            <p className="mt-1 text-slate-500">{s.snippet}...</p>
          </div>
        ))}
      </div>
    </details>
  );
}
