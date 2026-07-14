import { Upload, Info, Brain, Zap, ShieldCheck, ImagePlus, X, SearchCheck } from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { predictBreed } from "../breeds";
import type { PredictionResult } from "../breeds";

interface HomePageProps {
  onPredict: (r: PredictionResult) => void;
  onNavigate: (p: "home" | "result" | "about") => void;
}

export default function HomePage({ onPredict, onNavigate }: HomePageProps) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, BMP, or WEBP).");
      return;
    }
    if (file.size > 16 * 1024 * 1024) {
      setError("Image is too large. Maximum file size is 16 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handlePredictClick = useCallback(async () => {
    if (!preview) return;
    setLoading(true);
    setError(null);
    try {
      const result = await predictBreed(preview);
      onPredict(result);
    } catch {
      setError("Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [preview, onPredict]);

  const resetPreview = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-gradient-to-r from-teal-800 to-teal-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <Brain className="w-5 h-5" />
              <span>Breed Recognition AI</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigate("home")}
                className="px-3 py-2 text-white/90 hover:text-white font-medium transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => onNavigate("about")}
                className="px-3 py-2 text-white/90 hover:text-white font-medium transition-colors"
              >
                About
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-teal-800 via-teal-600 to-teal-500 text-white py-16 px-4 relative overflow-hidden">
        <div className="absolute -bottom-12 -right-12 w-72 h-72 bg-white/5 rounded-full" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <span className="inline-block bg-cyan-600 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            Deep Learning · MobileNetV2 · Transfer Learning
          </span>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            Image-Based Breed Recognition for Cattle and Buffaloes of India
          </h1>
          <p className="text-lg text-white/90 font-light max-w-2xl mx-auto">
            Upload a photo of an Indian cattle or buffalo and our AI model will identify its breed, animal type, and confidence score in seconds.
          </p>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="max-w-3xl mx-auto mt-4 px-4">
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-2">
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <section className="py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mx-auto mb-3">
                <Upload className="w-8 h-8 text-teal-500" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800">Upload Animal Image</h3>
              <p className="text-slate-400 text-sm mt-1">Drag &amp; drop or click below to select a clear photo of the animal.</p>
            </div>

            {!preview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                  dragOver
                    ? "border-teal-400 bg-teal-50 scale-[1.01]"
                    : "border-slate-300 bg-slate-50 hover:border-teal-400 hover:bg-teal-50"
                }`}
              >
                <ImagePlus className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-400 mb-1">Click to browse or drag an image here</p>
                <p className="text-xs text-slate-400">JPG, PNG, BMP, WEBP — max 16 MB</p>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-slate-200">
                <img src={preview} alt="Uploaded preview" className="w-full max-h-80 object-cover" />
                <button
                  onClick={resetPreview}
                  className="absolute top-3 right-3 bg-black/60 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-500 transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />

            <button
              onClick={handlePredictClick}
              disabled={!preview || loading}
              className="w-full mt-6 bg-gradient-to-r from-teal-600 to-teal-500 text-white font-semibold py-3.5 rounded-xl transition-all hover:from-teal-700 hover:to-teal-600 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Predicting...
                </>
              ) : (
                <>
                  <SearchCheck className="w-5 h-5" />
                  Predict Breed
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="max-w-5xl mx-auto mt-10 grid md:grid-cols-3 gap-4 px-4">
          {[
            { icon: Brain, title: "Deep Learning Model", desc: "MobileNetV2 with transfer learning, trained on 15 Indian cattle and buffalo breeds for high accuracy.", bg: "bg-teal-50", color: "text-teal-600" },
            { icon: Zap, title: "Fast Prediction", desc: "Optimized inference pipeline delivers breed predictions with confidence scores in under a second.", bg: "bg-green-50", color: "text-green-600" },
            { icon: ShieldCheck, title: "15 Breeds Supported", desc: "Covers 8 major cattle breeds and 7 buffalo breeds native to India with robust classification.", bg: "bg-amber-50", color: "text-amber-600" },
          ].map((card, i) => (
            <div key={i} className="bg-white rounded-xl p-8 text-center border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className={`w-14 h-14 rounded-full ${card.bg} ${card.color} flex items-center justify-center mx-auto mb-3`}>
                <card.icon className="w-7 h-7" />
              </div>
              <h5 className="font-semibold text-slate-800 mb-1">{card.title}</h5>
              <p className="text-sm text-slate-500">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8 text-center">
        <p className="mb-1">&copy; 2024 Image-Based Breed Recognition for Cattle and Buffaloes of India</p>
        <p className="text-sm text-slate-400">B.E. / B.Tech Final Year Project · Built with TensorFlow, React &amp; Tailwind</p>
      </footer>
    </div>
  );
}
