
const PerformanceProfile = ({
  timeComplexity,
  spaceComplexity,
  bottleneck,
  bottleneckScore = 0,
  complexityReasoning = "",
  bottlenecks = [],
}) => {
  return (
    <div
      className="
        border border-[#29313d]
        bg-[#151a21]
        rounded-md
        p-3
      "
    >
      <h3 className="text-[12px] uppercase tracking-[0.08em] text-slate-400 mb-3">
        Performance Profile
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-[22px] font-semibold text-[#55c98a]">
            {timeComplexity}
          </div>

          <div className="text-[11px] text-slate-500">Time Complexity</div>
        </div>

        <div>
          <div className="text-[22px] font-semibold text-[#55c98a]">
            {spaceComplexity}
          </div>

          <div className="text-[11px] text-slate-500">Space Complexity</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-[11px] mb-1.5">
          <span className="text-slate-400">Bottleneck</span>

          <span className="text-slate-500">{bottleneckScore}%</span>
        </div>

        <div className="h-[4px] bg-[#29313d] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#72cbb4] rounded-full"
            style={{
              width: `${bottleneckScore}%`,
            }}
          />
        </div>

        <p className="text-[11px] text-slate-500 mt-2 truncate">{bottleneck}</p>
      </div>
      {complexityReasoning && <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{complexityReasoning}</p>}
      {bottlenecks.length > 0 && <div className="mt-3 space-y-2">
        {bottlenecks.map((item, index) => <div key={`${item.location || "bottleneck"}-${index}`} className="border-t border-[#242c36] pt-2 text-[11px]">
          <p className="text-slate-300">{item.location || "Bottleneck"}: {item.description}</p>
          {item.reason && <p className="mt-1 text-slate-500">{item.reason}</p>}
          {item.impact && <p className="mt-1 text-slate-500">Impact: {item.impact}</p>}
          {item.recommendation && <p className="mt-1 text-slate-400">Recommendation: {item.recommendation}</p>}
        </div>)}
      </div>}
    </div>
  );
};

export default PerformanceProfile;
