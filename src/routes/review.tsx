import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { Button } from "../components/ui/button";
import { ResultCard } from "../components/review/ResultCard";
import { LoadingState } from "../components/review/LoadingState";

export const Route = createFileRoute("/review")({ component: ReviewStep });

function ReviewStep() {
  const { images, analysisResults, setAnalysisResults } = useApp();
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<{ claude?: string; gemini?: string }>({});

  useEffect(() => {
    // If no images, redirect to upload
    if (images.length === 0) {
      navigate({ to: "/" });
      return;
    }

    // If we don't have analysis results yet, trigger analysis
    if (!analysisResults.claude && !analysisResults.gemini && !isAnalyzing) {
      analyzeImages();
    }
  }, [images, analysisResults, isAnalyzing]);

  const analyzeImages = async () => {
    setIsAnalyzing(true);
    setError({});

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: images.map((img) => ({
            data: img.data.split(",")[1], // Remove data:image/xxx;base64, prefix
            mimeType: img.mimeType,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const data = await response.json();

      setAnalysisResults({
        claude: data.claude?.success ? data.claude.data : null,
        gemini: data.gemini?.success ? data.gemini.data : null,
      });

      setError({
        claude: !data.claude?.success ? data.claude?.error : undefined,
        gemini: !data.gemini?.success ? data.gemini?.error : undefined,
      });
    } catch (err) {
      setError({
        claude: "Analysis failed. Please try again.",
        gemini: "Analysis failed. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBack = () => {
    navigate({ to: "/" });
  };

  const handleRetry = () => {
    analyzeImages();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Upload
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Claude Side */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                C
              </div>
              <h2 className="text-xl font-bold text-white">Claude Analysis</h2>
            </div>

            {isAnalyzing && !analysisResults.claude && (
              <LoadingState service="Claude" />
            )}

            {error.claude && !analysisResults.claude && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8">
                <div className="text-center">
                  <p className="text-red-400 mb-4">{error.claude}</p>
                  <Button onClick={handleRetry} variant="outline">
                    Retry
                  </Button>
                </div>
              </div>
            )}

            {analysisResults.claude && (
              <ResultCard
                result={analysisResults.claude}
                service="claude"
                images={images}
              />
            )}
          </div>

          {/* Gemini Side */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                G
              </div>
              <h2 className="text-xl font-bold text-white">Gemini Analysis</h2>
            </div>

            {isAnalyzing && !analysisResults.gemini && (
              <LoadingState service="Gemini" />
            )}

            {error.gemini && !analysisResults.gemini && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8">
                <div className="text-center">
                  <p className="text-red-400 mb-4">{error.gemini}</p>
                  <Button onClick={handleRetry} variant="outline">
                    Retry
                  </Button>
                </div>
              </div>
            )}

            {analysisResults.gemini && (
              <ResultCard
                result={analysisResults.gemini}
                service="gemini"
                images={images}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
