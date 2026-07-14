import { CheckCircle, PawPrint, Tag, Gauge, Clock, RefreshCw, Info, BarChart3, Check, MapPin } from "lucide-react";
import type { PredictionResult } from "../breeds";

interface ResultPageProps {
  result: PredictionResult;
  onNavigate: (p: "home" | "result" | "about") => void;
}

export default function ResultPage({ result, onNavigate }: ResultPageProps) {
  const { breedInfo } = result;

  const sortedProbs = Object.entries(result.allProbabilities)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-gradient-to-r from-teal-800 to-teal-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <PawPrint className="w-5 h-5" />
              <span>Breed Recognition AI</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onNavigate("home")} className="px-3 py-2 text-white/90 hover:text-white font-medium transition-colors">
                Home
              </button>
              <button onClick={() => onNavigate("about")} className="px-3 py-2 text-white/90 hover:text-white font-medium transition-colors">
                About
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-8 px-4 bg-slate-50 min-h-screen">
        <div className="max-w-5xl mx-auto">
          {/* Success Banner */}
          <div className="bg-gradient-to-r from-green-100 to-green-50 border border-green-200 rounded-2xl p-8 text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-3 animate-pulse">
              <CheckCircle className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Prediction Complete!</h2>
            <p className="text-slate-500 mt-1">The AI model has successfully analyzed your image.</p>
          </div>

          {/* Image + Results */}
          <div className="grid lg:grid-cols-5 gap-6 mb-6">
            {/* Uploaded Image */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-teal-700 to-teal-600 text-white px-5 py-4 font-semibold flex items-center gap-2">
                Uploaded Image
              </div>
              <div className="p-4 text-center">
                <div className="rounded-xl overflow-hidden">
                  <img src={result.uploadedImageUrl} alt="Uploaded animal" className="w-full max-h-96 object-cover" />
                </div>
              </div>
            </div>

            {/* Prediction Details */}
            <div className="lg:col-span-3 bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-teal-700 to-teal-600 text-white px-5 py-4 font-semibold flex items-center gap-2">
                Prediction Results
              </div>
              <div className="p-5">
                {/* Animal Type */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
                    <PawPrint className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Animal Type</p>
                    <p className="text-xl font-semibold text-slate-800">{result.animalType}</p>
                  </div>
                </div>
                <hr className="my-4 border-slate-200" />

                {/* Breed */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Breed</p>
                    <p className="text-xl font-semibold text-slate-800">{result.breed}</p>
                  </div>
                </div>
                <hr className="my-4 border-slate-200" />

                {/* Confidence */}
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-400">Confidence Score</p>
                    <p className="text-xl font-semibold text-slate-800">{result.confidencePct}</p>
                    <div className="w-full h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full transition-all duration-700"
                        style={{ width: `${(result.confidence * 100).toFixed(2)}%` }}
                      />
                    </div>
                  </div>
                </div>
                <hr className="my-4 border-slate-200" />

                {/* Prediction Time */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Prediction Time</p>
                    <p className="text-xl font-semibold text-slate-800">{result.predictionTimeStr}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Breed Info Card */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-teal-700 to-teal-600 text-white px-5 py-4 font-semibold">
              About the {result.breed} Breed
            </div>
            <div className="p-5 flex flex-col md:flex-row gap-5">
              <div className="md:w-1/3">
                <div
                  className="w-full h-40 rounded-xl flex items-center justify-center text-white text-6xl font-bold"
                  style={{ backgroundColor: breedInfo.color }}
                >
                  {result.breed[0]}
                </div>
              </div>
              <div className="md:w-2/3 flex flex-col justify-center">
                <h4 className="text-lg font-semibold text-slate-800 mb-2">{breedInfo.name}</h4>
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{breedInfo.origin}</span>
                </div>
                <p className="text-slate-600 text-sm">{breedInfo.characteristics}</p>
                <span className={`inline-block mt-3 text-xs font-medium px-3 py-1 rounded-full ${
                  breedInfo.animalType === "Cattle" ? "bg-teal-50 text-teal-600" : "bg-green-50 text-green-600"
                }`}>
                  {breedInfo.animalType} Breed
                </span>
              </div>
            </div>
          </div>

          {/* Top 5 Probabilities */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-teal-700 to-teal-600 text-white px-5 py-4 font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Top 5 Breed Probabilities
            </div>
            <div className="p-5">
              {sortedProbs.map(([breed, prob]) => (
                <div key={breed} className="mb-4 last:mb-0">
                  <div className="flex justify-between mb-1">
                    <span className={`font-medium flex items-center ${breed === result.breed ? "text-teal-600" : "text-slate-600"}`}>
                      {breed}
                      {breed === result.breed && <Check className="w-4 h-4 ml-1" />}
                    </span>
                    <span className="text-slate-400">{(prob * 100).toFixed(2)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        breed === result.breed
                          ? "bg-gradient-to-r from-teal-400 to-teal-600"
                          : "bg-slate-400"
                      }`}
                      style={{ width: `${(prob * 100).toFixed(2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="text-center pb-8">
            <button
              onClick={() => onNavigate("home")}
              className="bg-gradient-to-r from-teal-600 to-teal-500 text-white font-semibold px-6 py-3 rounded-xl transition-all hover:from-teal-700 hover:to-teal-600 hover:-translate-y-0.5 hover:shadow-lg mr-2 inline-flex items-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Predict Another
            </button>
            <button
              onClick={() => onNavigate("about")}
              className="border-2 border-teal-500 text-teal-600 font-semibold px-6 py-3 rounded-xl transition-all hover:bg-teal-50 inline-flex items-center gap-2"
            >
              <Info className="w-5 h-5" />
              About Project
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-300 py-8 text-center">
        <p className="mb-1">&copy; 2024 Image-Based Breed Recognition for Cattle and Buffaloes of India</p>
        <p className="text-sm text-slate-400">B.E. / B.Tech Final Year Project · Built with TensorFlow, React &amp; Tailwind</p>
      </footer>
    </div>
  );
}
