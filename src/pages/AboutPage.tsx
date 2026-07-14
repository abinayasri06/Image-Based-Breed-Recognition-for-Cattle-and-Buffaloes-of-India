import { BookOpen, Cpu, Brain, Image, Server, Layout, List, Workflow, UploadCloud, Sliders, Tag, Monitor, PawPrint, Droplets, CircleDot } from "lucide-react";
import { CATTLE_BREEDS, BUFFALO_BREEDS } from "../breeds";

interface AboutPageProps {
  onNavigate: (p: "home" | "result" | "about") => void;
}

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const techStack = [
    { icon: Brain, name: "TensorFlow / Keras", desc: "Deep learning framework for model building and training" },
    { icon: Image, name: "OpenCV", desc: "Image processing and noise removal" },
    { icon: Server, name: "Flask", desc: "Python web framework for the backend API" },
    { icon: Layout, name: "Bootstrap 5 / React", desc: "Responsive frontend UI framework" },
  ];

  const workflow = [
    { icon: UploadCloud, label: "User Uploads Image" },
    { icon: Sliders, label: "Image Preprocessing" },
    { icon: Brain, label: "Deep Learning Model" },
    { icon: Tag, label: "Breed Prediction" },
    { icon: Monitor, label: "Display Results" },
  ];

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
              <button onClick={() => onNavigate("about")} className="px-3 py-2 text-white font-medium transition-colors">
                About
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* About Hero */}
      <section className="bg-gradient-to-br from-teal-800 to-teal-600 text-white py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-cyan-600 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-3">
            Final Year B.E. / B.Tech Project
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">About This Project</h1>
          <p className="text-white/90 font-light">
            An end-to-end deep learning application that identifies the breed of Indian cattle and buffaloes from images using MobileNetV2 transfer learning.
          </p>
        </div>
      </section>

      {/* Project Overview */}
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-teal-600" />
            Project Overview
          </h3>
          <p className="text-slate-600 mb-3">
            India has a rich diversity of indigenous cattle and buffalo breeds, each with unique characteristics suited to different climatic regions. Identifying the breed of an animal is important for breeding management, veterinary care, insurance, and livestock trading.
          </p>
          <p className="text-slate-600">
            This project builds a <strong>deep learning-based image classification system</strong> that can automatically identify the breed of an Indian cattle or buffalo from a photograph. The system uses <strong>MobileNetV2</strong>, a lightweight convolutional neural network pretrained on ImageNet, fine-tuned via transfer learning on a custom dataset of 15 Indian breeds.
          </p>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-12 px-4 bg-slate-100">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-xl font-semibold text-slate-800 mb-8 text-center flex items-center justify-center gap-2">
            <Cpu className="w-5 h-5 text-teal-600" />
            Technology Stack
          </h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((tech, i) => (
              <div key={i} className="bg-white rounded-xl p-6 text-center border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all">
                <tech.icon className="w-12 h-12 text-teal-500 mx-auto mb-3" />
                <h6 className="font-semibold text-slate-800 mb-1">{tech.name}</h6>
                <p className="text-sm text-slate-500">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Breeds */}
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-xl font-semibold text-slate-800 mb-8 text-center flex items-center justify-center gap-2">
            <List className="w-5 h-5 text-teal-600" />
            Supported Breeds (15)
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Cattle */}
            <div className="bg-white rounded-xl overflow-hidden border border-slate-200">
              <div className="bg-teal-50 text-teal-700 px-6 py-4 font-semibold flex items-center gap-2">
                <PawPrint className="w-5 h-5" />
                Cattle Breeds (8)
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-3">
                  {CATTLE_BREEDS.map((b) => (
                    <div key={b.name} className="flex items-center text-slate-700 font-medium text-sm">
                      <CircleDot className="w-4 h-4 mr-2 text-teal-500" />
                      {b.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Buffalo */}
            <div className="bg-white rounded-xl overflow-hidden border border-slate-200">
              <div className="bg-green-50 text-green-700 px-6 py-4 font-semibold flex items-center gap-2">
                <Droplets className="w-5 h-5" />
                Buffalo Breeds (7)
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-3">
                  {BUFFALO_BREEDS.map((b) => (
                    <div key={b.name} className="flex items-center text-slate-700 font-medium text-sm">
                      <CircleDot className="w-4 h-4 mr-2 text-green-500" />
                      {b.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="py-12 px-4 bg-slate-100">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-xl font-semibold text-slate-800 mb-8 text-center flex items-center justify-center gap-2">
            <Workflow className="w-5 h-5 text-teal-600" />
            Application Workflow
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {workflow.map((step, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="bg-white rounded-xl px-5 py-6 text-center border border-slate-200 min-w-[150px] hover:shadow-md hover:-translate-y-1 transition-all">
                  <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-500 flex items-center justify-center mx-auto mb-2">
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span className="font-medium text-sm text-slate-700">{step.label}</span>
                </div>
                {i < workflow.length - 1 && (
                  <span className="text-slate-400 text-2xl">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 text-center px-4">
        <button
          onClick={() => onNavigate("home")}
          className="bg-gradient-to-r from-teal-600 to-teal-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all hover:from-teal-700 hover:to-teal-600 hover:-translate-y-0.5 hover:shadow-lg inline-flex items-center gap-2"
        >
          <UploadCloud className="w-5 h-5" />
          Try It Now
        </button>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8 text-center">
        <p className="mb-1">&copy; 2024 Image-Based Breed Recognition for Cattle and Buffaloes of India</p>
        <p className="text-sm text-slate-400">B.E. / B.Tech Final Year Project · Built with TensorFlow, React &amp; Tailwind</p>
      </footer>
    </div>
  );
}
