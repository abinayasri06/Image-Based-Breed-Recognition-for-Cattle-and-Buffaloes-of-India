import { useState, useCallback } from "react";
import HomePage from "./pages/HomePage";
import ResultPage from "./pages/ResultPage";
import AboutPage from "./pages/AboutPage";
import type { PredictionResult } from "./breeds";

type Page = "home" | "result" | "about";

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [result, setResult] = useState<PredictionResult | null>(null);

  const navigate = useCallback((p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handlePredict = useCallback((r: PredictionResult) => {
    setResult(r);
    setPage("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {page === "home" && <HomePage onPredict={handlePredict} onNavigate={navigate} />}
      {page === "result" && result && (
        <ResultPage result={result} onNavigate={navigate} />
      )}
      {page === "about" && <AboutPage onNavigate={navigate} />}
    </div>
  );
}
