const FixSummary = ({ data }) => (
  <section className="rounded-md border border-[#29313d] bg-[#151a21] p-3 text-slate-300">
    <h2 className="text-[13px] font-semibold">Auto Fix Summary</h2>
    {data.changes.length > 0 ? <div className="mt-3 space-y-3">
      {data.changes.map((change, index) => <article key={`${change.title || "change"}-${index}`} className="border-t border-[#29313d] pt-2 text-[12px]">
        <h3 className="font-medium">{change.title || `Change ${index + 1}`}{change.location ? ` · ${change.location}` : ""}</h3>
        {change.problem && <p className="mt-1 text-slate-400"><strong>Problem:</strong> {change.problem}</p>}
        {change.correction && <p className="mt-1 text-slate-400"><strong>Correction:</strong> {change.correction}</p>}
        {change.reason && <p className="mt-1 text-slate-400"><strong>Why:</strong> {change.reason}</p>}
      </article>)}
    </div> : <p className="mt-2 text-[12px] text-slate-400">No code changes were needed.</p>}
    {data.limitations.length > 0 && <div className="mt-3 border-t border-[#29313d] pt-2">
      <h3 className="text-[11px] font-semibold uppercase text-slate-500">Limitations</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-[11px] text-slate-400">{data.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </div>}
    <p className="mt-3 border-t border-[#29313d] pt-2 text-[10px] text-slate-500">
      {data.verification.details || (data.verification.performed ? "Verification performed." : "Code was not compiled or executed.")}
    </p>
  </section>
);

export default FixSummary;
