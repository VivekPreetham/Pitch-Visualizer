"use client";

import { useState } from "react";

const STYLES = [
  "Cinematic Realism",
  "Cyberpunk Neon",
  "Minimalist Corporate Vector",
  "Japanese Anime Style",
  "Dark Fantasy Watercolor",
  "Retro 8-Bit Pixel Art"
];

export default function Home() {
  const defaultPitch = "The arena erupted as the final match concluded, confetti raining down on the main stage. The winning team lifted the championship trophy under the glaring stadium lights. Fans instantly flooded the merchandise booths, proving the event's massive commercial success.";

  const [narrative, setNarrative] = useState(defaultPitch);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [panels, setPanels] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState("");

  const handleGenerate = async () => {
    setIsGenerating(true);
    setPanels([]); 
    
    const sentences = narrative
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.trim().length > 5); 

    setCurrentStatus(`Segmented into ${sentences.length} scenes. Initializing generation...`);

    const newPanels = [];

    for (let i = 0; i < sentences.length; i++) {
      setCurrentStatus(`Generating panel ${i + 1} of ${sentences.length}...`);
      
      try {
        const response = await fetch("http://localhost:8000/api/generate-panel", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // Send both the text AND the selected style
          body: JSON.stringify({ 
            narrative: sentences[i],
            style: selectedStyle 
          }),
        });

        if (!response.ok) throw new Error("Failed to generate panel");

        const data = await response.json();
        newPanels.push(data);
        setPanels([...newPanels]);
      } catch (error) {
        console.error("Error generating panel:", error);
        setCurrentStatus("An error occurred during generation. Check console.");
        setIsGenerating(false);
        return;
      }
    }

    setCurrentStatus("Storyboard generation complete!");
    setIsGenerating(false);
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8 md:p-16 font-sans">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              The Pitch Visualizer
            </h1>
            <span className="px-4 py-1.5 bg-blue-500/10 text-blue-400 rounded-full text-sm font-semibold border border-blue-500/20">
              Pro Edition
            </span>
          </div>
          <p className="text-gray-400 text-lg max-w-2xl">
            Transform your sales narratives into compelling, multi-panel storyboards instantly. Paste your pitch below to begin.
          </p>
        </div>

        {/* Input Section */}
        <div className="space-y-6 bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl">
          <textarea
            className="w-full h-40 bg-gray-950 border border-gray-700 rounded-xl p-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            placeholder="Enter your story here..."
          />
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Style Selector */}
            <div className="w-full md:w-auto flex items-center gap-3">
              <label className="text-sm font-medium text-gray-400 uppercase tracking-wider">Art Style:</label>
              <select 
                className="bg-gray-950 border border-gray-700 text-gray-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-purple-500"
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
              >
                {STYLES.map(style => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-auto flex items-center gap-4">
              <span className="text-sm text-gray-500 italic hidden md:block">{currentStatus}</span>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !narrative.trim()}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-blue-500/25 whitespace-nowrap"
              >
                {isGenerating ? "Generating..." : "Generate Storyboard"}
              </button>
            </div>
          </div>
          {/* Mobile Status */}
          <div className="block md:hidden text-sm text-gray-500 italic text-center">
            {currentStatus}
          </div>
        </div>

        {/* Storyboard Grid */}
        {panels.length > 0 && (
          <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <h2 className="text-2xl font-bold">Your Storyboard</h2>
              <span className="text-sm text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full border border-purple-400/20">
                Style: {selectedStyle}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {panels.map((panel, index) => (
                <div key={index} className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl transition-transform hover:-translate-y-1">
                  <img
                    src={panel.image_base64}
                    alt={`Panel ${index + 1}`}
                    className="w-full h-64 object-cover"
                  />
                  <div className="p-6 space-y-4">
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Scene {index + 1}</span>
                      <p className="text-gray-200 font-medium leading-relaxed">
                        "{panel.original_text}"
                      </p>
                    </div>
                    <div className="bg-gray-950 p-3 rounded-lg border border-gray-800">
                      <span className="text-[10px] text-gray-500 uppercase font-bold mb-1 block">Engineered Prompt</span>
                      <p className="text-xs text-gray-400 italic line-clamp-3">
                        {panel.engineered_prompt}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
      </div>
    </main>
  );
}