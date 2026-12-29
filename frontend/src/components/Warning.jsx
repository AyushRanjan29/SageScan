import { FaExclamationTriangle } from "react-icons/fa";

const Warning = ({ data }) => {
  return (
    <div
      className="
        relative
        border border-[#3b3828]
        bg-[#151a21]
        rounded-md
        p-3
        overflow-hidden
      "
    >
      <div
        className="
          absolute
          left-0 top-0 bottom-0
          w-[3px]
          bg-[#f2c94c]
        "
      />

      <div className="flex items-start gap-2 pl-1">
        <FaExclamationTriangle
          className="text-[#f2c94c] mt-0.5 shrink-0"
          size={13}
        />

        <div className="min-w-0">
          <h4 className="text-[14px] font-semibold text-slate-200">
            {data.title}
          </h4>

          {data.line && (
            <span className="text-[11px] text-slate-500">Line {data.line}</span>
          )}
          {data.severity && <span className="ml-2 text-[10px] uppercase text-slate-500">{data.severity}</span>}
          {data.description && <p className="mt-1.5 text-[12px] leading-relaxed text-slate-400">{data.description}</p>}
          {data.rootCause && <p className="mt-1 text-[11px] text-slate-500"><strong>Cause:</strong> {data.rootCause}</p>}
          {data.impact && <p className="mt-1 text-[11px] text-slate-500"><strong>Impact:</strong> {data.impact}</p>}
          {data.recommendation && <p className="mt-1 text-[11px] text-slate-400"><strong>Suggested fix:</strong> {data.recommendation}</p>}
          {data.confidence === "context-dependent" && <p className="mt-1 text-[10px] text-slate-500">Requires additional context</p>}
        </div>
      </div>
    </div>
  );
};

export default Warning;
