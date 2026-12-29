import { useState, useEffect } from "react";
  import "./App.css";
  import Navbar from "./components/Navbar";
  import CodeEditor from "./components/CodeEditor";
  import EmptyState from "./components/EmptyState";
  import AnalysisHeader from "./components/AnalysisHeader";
  import CriticalBox from "./components/CriticalBox";
  import Warning from "./components/Warning";
  import PerformanceProfile from "./components/PerformanceProfile";
  import SecurityAudit from "./components/SecurityAudit";
  import ComplianceStandards from "./components/ComplianceStandards";
  import ProTip from "./components/ProTip";
  import ExplanationPanel from "./components/ExplanationPanel";
  import FixSummary from "./components/FixSummary";

  import { analyzeCode, explainCode, fixCode } from "./api";

  import { toast, ToastContainer } from "react-toastify";
  import { FaExclamationTriangle } from "react-icons/fa";
  import { MdOutlineDangerous } from "react-icons/md";
  import ActionBar from "./components/ActionBar";

  const languages = [
    { label: "Java", value: "java" },
    { label: "Python", value: "python" },
    { label: "C", value: "c" },
    { label: "C++", value: "cpp" },
    { label: "JavaScript", value: "javascript" },
    { label: "HTML", value: "html" },
    { label: "CSS", value: "css" },
    { label: "TypeScript", value: "typescript" },
    { label: "C#", value: "csharp" },
    { label: "Go", value: "go" },
    { label: "Rust", value: "rust" },
    { label: "PHP", value: "php" },
    { label: "Ruby", value: "ruby" },
    { label: "Kotlin", value: "kotlin" },
    { label: "Swift", value: "swift" },
    { label: "Dart", value: "dart" },
    { label: "SQL", value: "sql" },
    { label: "R", value: "r" },
  ];

  const App = () => {
    const [language, setLanguage] = useState("java");
    const [code, setCode] = useState("");
    const [screen, setScreen] = useState("empty");
    const [data, setData] = useState(null);
    const [explainData, setExplainData] = useState("");
    const [fixData, setFixData] = useState(null);
    const [analyzeLoading, setAnalyzeLoading] = useState(false);
    const [explainLoading, setExplainLoading] = useState(false);
    const [fixLoading, setFixLoading] = useState(false);

    const [isDarkMode, setIsDarkMode] = useState(() => {
      const savedTheme = localStorage.getItem("sagescan-theme");

      if (savedTheme) {
        return savedTheme === "dark";
      }

      return true;
    });

    useEffect(() => {
      localStorage.setItem("sagescan-theme", isDarkMode ? "dark" : "light");
    }, [isDarkMode]);

    /* =======================================================
      ANALYZE
    ======================================================= */

    const handleAnalyze = async () => {
      if (!code.trim()) {
        toast.error("Enter the code to analyze");
        return;
      }

      try {
        setAnalyzeLoading(true);

        const response = await analyzeCode(code, language);

        const result =
          typeof response === "string" ? JSON.parse(response) : response;
        if (!result || typeof result !== "object" || !Number.isFinite(Number(result.overallScore))) throw new Error("The analysis response was incomplete");
        result.critical = Array.isArray(result.critical) ? result.critical : [];
        result.warnings = Array.isArray(result.warnings) ? result.warnings : [];

        setData(result);

        setScreen("analyze");

        toast.success("Analysis Completed!!!");
      } catch (error) {
        console.error("Analysis Error:", error);

        toast.error(error.message || "Failed to analyze code");
      } finally {
        setAnalyzeLoading(false);
      }
    };

    /* =======================================================
      EXPLAIN
    ======================================================= */

    const handleExplain = async () => {
      if (!code.trim()) {
        toast.error("Please enter some code to explain");
        return;
      }

      try {
        setExplainLoading(true);

        const response = await explainCode(code, language);

        if (!response || typeof response.explanation !== "string" || !response.explanation.trim()) throw new Error("The explanation response was empty");
        setExplainData(response.explanation);

        setScreen("explain");

        toast.success("Explanation generated!!!");
      } catch (error) {
        console.error("Explanation Error:", error);

        toast.error(error.message || "Failed to explain code");
      } finally {
        setExplainLoading(false);
      }
    };

    /* =======================================================
      AUTO FIX
    ======================================================= */

    const handleFix = async () => {
      if (!code.trim()) {
        toast.error("Please enter some code to fix");
        return;
      }

      try {
        setFixLoading(true);

        const response = await fixCode(code, language);

        const fixedCode = typeof response === "string" ? response : response?.fixedCode;
        if (typeof fixedCode !== "string" || !fixedCode.trim()) throw new Error("The fix response did not contain code");
        setCode(fixedCode);
        setFixData({
          changes: Array.isArray(response?.changes) ? response.changes : [],
          limitations: Array.isArray(response?.limitations) ? response.limitations : [],
          verification: response?.verification && typeof response.verification === "object"
            ? response.verification
            : { performed: false, details: "Code was not compiled or executed." },
        });
        setScreen("fix");

        toast.success("Code fixed!!!");
      } catch (error) {
        console.error("Auto Fix Error:", error);

        toast.error(error.message || "Failed to fix code");
      } finally {
        setFixLoading(false);
      }
    };

    /* =======================================================
      COPY REPORT
    ======================================================= */

    const handleCopyReport = async () => {
      if (!data) {
        toast.error("Analyze the code first");
        return;
      }

      const report = `
  SAGESCAN CODE REVIEW
  ====================

  Overall Score: ${data.overallScore}/100

  SUMMARY
  ${data.summary || "N/A"}

  CRITICAL ISSUES
  ${
    data.critical
      ?.map(
        (item, index) =>
          `${index + 1}. ${item.title}
  ${item.description}`,
      )
      .join("\n\n") || "None"
  }

  WARNINGS
  ${
    data.warnings
      ?.map((item, index) => `${index + 1}. ${item.title}`)
      .join("\n") || "None"
  }

  PERFORMANCE

  Time Complexity:
  ${data.performanceProfile?.timeComplexity || "N/A"}

  Space Complexity:
  ${data.performanceProfile?.spaceComplexity || "N/A"}

  Bottleneck:
  ${data.performanceProfile?.bottleneck || "N/A"}

  SECURITY AUDIT
  ${data.securityAudit?.metrics?.map((item) => `${item.name}: ${item.value}`).join("\n") || "N/A"}

  COMPLIANCE STANDARDS
  ${data.complianceStandards?.map((item) => `${item.name}: ${item.check}`).join("\n") || "N/A"}

  PRO TIP
  ${data.proTip || "N/A"}
  `.trim();

      try {
        await navigator.clipboard.writeText(report);

        toast.success("Report copied");
      } catch {
        toast.error("Unable to copy report");
      }
    };

    /* =======================================================
      DOWNLOAD CODE
    ======================================================= */

    const handleDownloadCode = () => {
      if (!code.trim()) {
        toast.error("There is no code to download");
        return;
      }

      const extensions = {
        java: "java",
        python: "py",
        c: "c",
        cpp: "cpp",
        javascript: "js",
        html: "html",
        css: "css",
        typescript: "ts",
        csharp: "cs",
        go: "go",
        rust: "rs",
        php: "php",
        ruby: "rb",
        kotlin: "kt",
        swift: "swift",
        dart: "dart",
        sql: "sql",
        r: "r",
      };

      const extension = extensions[language] || "txt";

      const blob = new Blob([code], {
        type: "text/plain;charset=utf-8",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `sagescan-code.${extension}`;

      document.body.appendChild(link);

      link.click();

      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const handleDownloadReport = () => {
      if (!data) { toast.error("Analyze the code first"); return; }
      const report = `SAGESCAN CODE REVIEW\n====================\n\nOverall Score: ${data.overallScore}/100\n\nSUMMARY\n${data.summary || "N/A"}\n\nCRITICAL ISSUES\n${data.critical?.map((item, i) => `${i + 1}. ${item.title || "Issue"}\n${item.description || ""}`).join("\n\n") || "None"}\n\nWARNINGS\n${data.warnings?.map((item, i) => `${i + 1}. ${item.title || "Warning"}${item.line ? ` (line ${item.line})` : ""}`).join("\n") || "None"}\n\nPERFORMANCE\nTime Complexity: ${data.performanceProfile?.timeComplexity || "N/A"}\nSpace Complexity: ${data.performanceProfile?.spaceComplexity || "N/A"}\nBottleneck: ${data.performanceProfile?.bottleneck || "N/A"}\n\nSECURITY AUDIT\n${data.securityAudit?.metrics?.map(m => `${m.name}: ${m.value}`).join("\n") || "N/A"}\n\nCOMPLIANCE STANDARDS\n${data.complianceStandards?.map(s => `${s.name}: ${s.check}`).join("\n") || "N/A"}\n\nPRO TIP\n${data.proTip || "N/A"}`;
      const url = URL.createObjectURL(new Blob([report], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = "sagescan-report.txt"; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    /* =======================================================
      RENDER
    ======================================================= */

    return (
      <div
        className={`
          sagescan-app
          ${isDarkMode ? "theme-dark" : "theme-light"}
          h-screen
          w-screen
          overflow-hidden
          flex
          flex-col
        `}
      >
        <Navbar
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        />

        <main className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* =================================================
              LEFT SIDE
          ================================================= */}

          <div
            className="
              w-full lg:w-[49%]
              min-w-0
              flex flex-col
              border-r border-[#252c36]
              bg-[#10151b]
            "
          >
            <CodeEditor
              code={code}
              setCode={setCode}
              language={language}
              setLanguage={setLanguage}
              languages={languages}
              onAnalyze={handleAnalyze}
              onFix={handleFix}
              onExplain={handleExplain}
              analyzeLoading={analyzeLoading}
              fixLoading={fixLoading}
              explainLoading={explainLoading}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* =================================================
              RIGHT SIDE
          ================================================= */}

          <div
            className="
              w-full lg:w-[51%]
              min-w-0
              flex-1
              flex
              flex-col
              overflow-y-auto
              bg-[#0d1117]
            "
          >
            <div className="p-2.5 min-h-full">
              {/* =============================================
                  EMPTY
              ============================================= */}

              {screen === "empty" && <EmptyState />}

              {/* =============================================
                  ANALYSIS
              ============================================= */}

              {screen === "analyze" && data && (
                <div className="space-y-2.5">
                  <AnalysisHeader data={data} onCopy={handleCopyReport} />

                  {/* -----------------------------------------
                      CRITICAL
                  ------------------------------------------ */}

                  {data.critical?.length > 0 && (
                    <section>
                      <div className="flex items-center gap-2 mb-2">
                        <MdOutlineDangerous
                          className="text-[#ef5350]"
                          size={14}
                        />

                        <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-slate-400">
                          Critical Issues
                        </span>

                        <span className="text-[10px] text-slate-500">
                          ({data.critical.length})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                        {data.critical.map((item, index) => (
                          <CriticalBox key={index} data={item} />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* -----------------------------------------
                      WARNINGS
                  ------------------------------------------ */}

                  {data.warnings?.length > 0 && (
                    <section>
                      <div className="flex items-center gap-2 mb-2">
                        <FaExclamationTriangle
                          className="text-[#f2c94c]"
                          size={12}
                        />

                        <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-slate-400">
                          Warnings
                        </span>

                        <span className="text-[10px] text-slate-500">
                          ({data.warnings.length})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                        {data.warnings.map((item, index) => (
                          <Warning key={index} data={item} />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* -----------------------------------------
                      PERFORMANCE
                  ------------------------------------------ */}

                  {data.performanceProfile && (
                    <PerformanceProfile
                      timeComplexity={data.performanceProfile.timeComplexity}
                      spaceComplexity={data.performanceProfile.spaceComplexity}
                      bottleneck={data.performanceProfile.bottleneck}
                      bottleneckScore={data.performanceProfile.bottleneckScore}
                    />
                  )}

                  {/* -----------------------------------------
                      SECURITY
                  ------------------------------------------ */}

                  {data.securityAudit?.metrics?.length > 0 && (
                    <SecurityAudit metrics={data.securityAudit.metrics} findings={data.securityAudit.findings || []} />
                  )}
                  {!data.securityAudit?.metrics?.length && data.securityAudit?.findings?.length > 0 && (
                    <SecurityAudit findings={data.securityAudit.findings} />
                  )}

                  {/* -----------------------------------------
                      COMPLIANCE
                  ------------------------------------------ */}

                  {data.complianceStandards?.length > 0 && (
                    <ComplianceStandards standards={data.complianceStandards} />
                  )}

                  {/* -----------------------------------------
                      PRO TIP
                  ------------------------------------------ */}

                  {data.proTip && <ProTip text={data.proTip} />}

                  {(data.recommendations?.length > 0 || data.suggestedTests?.length > 0) && (
                    <section className="rounded-md border border-[#29313d] bg-[#151a21] p-3 space-y-3">
                      {data.recommendations?.length > 0 && <div>
                        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Recommendations</h3>
                        <ul className="mt-2 space-y-2">{data.recommendations.map((item, index) => <li key={`${item.title}-${index}`} className="text-[12px] text-slate-400">
                          <span className="font-medium text-slate-300">{item.title}</span>{item.category ? <span className="ml-2 text-[10px] uppercase text-slate-500">{item.category}</span> : null}
                          <p className="mt-0.5">{item.description}</p>
                        </li>)}</ul>
                      </div>}
                      {data.suggestedTests?.length > 0 && <div>
                        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Suggested Tests and Edge Cases</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] text-slate-400">{data.suggestedTests.map((item, index) => <li key={`${item.case}-${index}`}><span className="text-slate-300">{item.case}</span> — {item.reason}</li>)}</ul>
                      </div>}
                    </section>
                  )}

                  <ActionBar
                    onAnalyze={handleAnalyze}
                    onDownload={handleDownloadCode}
                    onCopy={handleCopyReport}
                    onDownloadReport={handleDownloadReport}
                    loading={analyzeLoading}
                  />
                </div>
              )}

              {/* =============================================
                  EXPLANATION
              ============================================= */}

              {screen === "explain" && <ExplanationPanel content={explainData} />}
              {screen === "fix" && fixData && <FixSummary data={fixData} />}
              <ToastContainer />
            </div>
          </div>
        </main>
      </div>
    );
  };

  export default App;
