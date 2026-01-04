
import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Image as ImageIcon, LayoutGrid, Upload, Share2, Loader2, Wand2, Globe, Heart, Trash2, CheckCircle2 } from 'lucide-react';
import { generateImageWithGemini } from './services/geminiService';
import { GeneratedImage, AspectRatio } from './types';

// Components defined outside for better performance
const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-4">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl btn-gradient flex items-center justify-center">
          <Sparkles className="text-white w-6 h-6" />
        </div>
        <span className="text-2xl font-heading font-bold tracking-tight text-white">
          Patra<span className="text-indigo-400">.ai</span>
        </span>
      </div>
      <div className="hidden md:flex items-center gap-8">
        <a href="#generate" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Generate</a>
        <a href="#gallery" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Gallery</a>
        <a href="#about" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">How it works</a>
      </div>
      <div className="flex items-center gap-4">
        <button className="px-5 py-2 rounded-full glass text-sm font-semibold hover:bg-white/10 transition-all">
          Sign In
        </button>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="mt-32 pb-12 border-t border-white/5 pt-12 px-6">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
      <div className="flex items-center gap-2">
        <Sparkles className="text-indigo-400 w-5 h-5" />
        <span className="font-heading font-bold text-white">Patra AI</span>
      </div>
      <p className="text-slate-500 text-sm">© 2024 Patra AI. All images belong to their creators. Powered by Gemini.</p>
      <div className="flex items-center gap-6">
        <a href="#" className="text-slate-400 hover:text-white transition-colors text-xs uppercase tracking-widest font-semibold">Privacy</a>
        <a href="#" className="text-slate-400 hover:text-white transition-colors text-xs uppercase tracking-widest font-semibold">Terms</a>
        <a href="https://patra.ai.com" className="text-indigo-400 hover:text-indigo-300 transition-colors text-xs uppercase tracking-widest font-semibold">Patra.ai.com</a>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentResult, setCurrentResult] = useState<GeneratedImage | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [publishedGallery, setPublishedGallery] = useState<GeneratedImage[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'gallery'>('generate');
  const [showCopyStatus, setShowCopyStatus] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('patra_gallery');
    if (saved) {
      setPublishedGallery(JSON.parse(saved));
    }
  }, []);

  // Save to local storage when gallery updates
  useEffect(() => {
    localStorage.setItem('patra_gallery', JSON.stringify(publishedGallery));
  }, [publishedGallery]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const imageUrl = await generateImageWithGemini(prompt, aspectRatio);
      const newImage: GeneratedImage = {
        id: crypto.randomUUID(),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
        author: 'Creator',
        aspectRatio,
        isPublished: false
      };
      setCurrentResult(newImage);
    } catch (error) {
      alert('Failed to generate image. Please check your API key or try a different prompt.');
    } finally {
      setIsGenerating(false);
    }
  };

  const publishToPatra = () => {
    if (!currentResult) return;
    
    const imageToPublish = { ...currentResult, isPublished: true };
    setPublishedGallery(prev => [imageToPublish, ...prev]);
    setCurrentResult(null);
    setPrompt('');
    setActiveTab('gallery');
    
    // Smooth scroll to gallery
    const galleryEl = document.getElementById('gallery');
    if (galleryEl) galleryEl.scrollIntoView({ behavior: 'smooth' });
  };

  const deleteFromGallery = (id: string) => {
    setPublishedGallery(prev => prev.filter(img => img.id !== id));
  };

  const copyPublishLink = (id: string) => {
    const link = `https://patra.ai.com/v/${id}`;
    navigator.clipboard.writeText(link);
    setShowCopyStatus(true);
    setTimeout(() => setShowCopyStatus(false), 2000);
  };

  return (
    <div className="min-h-screen selection:bg-indigo-500/30">
      <Navbar />

      <main className="pt-32 px-6 max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest animate-pulse">
            <Sparkles className="w-3 h-3" />
            AI Image Studio
          </div>
          <h1 className="text-5xl md:text-7xl font-heading font-extrabold tracking-tight">
            Turn Your <span className="gradient-text">Script</span> Into <br /> Visual Reality
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
            Create high-fidelity images using advanced AI. Describe your scene, choose your format, and publish your masterpiece to the world.
          </p>
        </section>

        {/* Interface Switcher */}
        <div className="flex justify-center mb-12">
          <div className="glass p-1 rounded-2xl flex gap-1">
            <button 
              onClick={() => setActiveTab('generate')}
              className={`px-8 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'generate' ? 'btn-gradient text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <Wand2 className="w-4 h-4" />
              Creator
            </button>
            <button 
              onClick={() => setActiveTab('gallery')}
              className={`px-8 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'gallery' ? 'btn-gradient text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              <LayoutGrid className="w-4 h-4" />
              Gallery
            </button>
          </div>
        </div>

        {activeTab === 'generate' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Input Panel */}
            <div className="lg:col-span-5 space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="glass p-8 rounded-3xl space-y-6 border-indigo-500/10 shadow-2xl shadow-indigo-500/5">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Your Script</label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="E.g. A futuristic glass library floating in a nebula, cinematic lighting, 8k resolution, ethereal atmosphere..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 min-h-[160px] text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Aspect Ratio</label>
                  <div className="grid grid-cols-5 gap-3">
                    {(['1:1', '16:9', '9:16', '4:3', '3:4'] as AspectRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`py-3 rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center gap-1.5 ${aspectRatio === ratio ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' : 'border-white/10 hover:border-white/20 text-slate-500 hover:text-slate-300'}`}
                      >
                        <div className={`border-2 rounded-sm ${ratio === '1:1' ? 'w-4 h-4' : ratio === '16:9' ? 'w-6 h-3' : ratio === '9:16' ? 'w-3 h-6' : ratio === '4:3' ? 'w-5 h-4' : 'w-4 h-5'} ${aspectRatio === ratio ? 'border-indigo-500' : 'border-slate-600'}`}></div>
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full btn-gradient py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Visualizing...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Generate Vision
                    </>
                  )}
                </button>
              </div>

              <div className="glass p-6 rounded-2xl border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent">
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  Publishing to Patra.ai
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Published images are automatically showcased on our global feed at <span className="text-indigo-400 font-mono">https://patra.ai.com</span> for the community to discover.
                </p>
              </div>
            </div>

            {/* Preview Panel */}
            <div className="lg:col-span-7 h-full min-h-[500px] animate-in fade-in slide-in-from-right duration-700">
              <div className="glass rounded-[2.5rem] p-4 h-full flex flex-col items-center justify-center border-white/5 relative overflow-hidden group">
                {!currentResult && !isGenerating ? (
                  <div className="text-center space-y-4 p-12">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-white/10 transition-colors">
                      <ImageIcon className="w-8 h-8 text-slate-600" />
                    </div>
                    <p className="text-slate-500 font-medium">Your creation will appear here</p>
                    <p className="text-slate-600 text-sm max-w-[280px] mx-auto italic">"Every great dream begins with a dreamer. Every great image begins with a script."</p>
                  </div>
                ) : isGenerating ? (
                  <div className="flex flex-col items-center gap-6 p-12">
                    <div className="relative">
                      <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                      <Sparkles className="w-8 h-8 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                    <div className="text-center space-y-2">
                      <h3 className="text-xl font-bold font-heading text-white">Painting the cosmos...</h3>
                      <p className="text-slate-500 text-sm animate-pulse">Our AI is processing your script into millions of pixels</p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col space-y-6 animate-in zoom-in-95 duration-500">
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl flex-grow flex items-center justify-center bg-black/40">
                      <img 
                        src={currentResult?.url} 
                        alt="Generated" 
                        className="max-w-full max-h-[600px] object-contain shadow-2xl hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                        <div className="glass p-4 rounded-2xl w-full max-w-sm">
                           <p className="text-xs text-indigo-300 font-bold uppercase mb-1 tracking-tighter">Preview Prompt</p>
                           <p className="text-sm text-white line-clamp-2 italic">"{currentResult?.prompt}"</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4 px-2">
                      <button 
                        onClick={publishToPatra}
                        className="flex-1 btn-gradient py-4 rounded-2xl font-bold flex items-center justify-center gap-2 text-white"
                      >
                        <Upload className="w-5 h-5" />
                        Publish to Patra.ai
                      </button>
                      <button 
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = currentResult?.url || '';
                          link.download = `patra-ai-${Date.now()}.png`;
                          link.click();
                        }}
                        className="px-8 glass py-4 rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                      >
                        Save Local
                      </button>
                    </div>
                  </div>
                )}

                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
              </div>
            </div>
          </div>
        ) : (
          /* Gallery View */
          <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500" id="gallery">
            {publishedGallery.length === 0 ? (
              <div className="text-center py-20 glass rounded-3xl">
                <LayoutGrid className="w-16 h-16 text-slate-700 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-slate-300 mb-2">No masterworks yet</h3>
                <p className="text-slate-500 mb-8 max-w-sm mx-auto">Start generating to build your collection and share it with the Patra community.</p>
                <button 
                  onClick={() => setActiveTab('generate')}
                  className="px-8 py-3 btn-gradient rounded-xl font-bold"
                >
                  Create First Image
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {publishedGallery.map((img) => (
                  <div key={img.id} className="group relative glass rounded-[2rem] overflow-hidden border-white/5 hover:border-indigo-500/30 transition-all duration-500 hover:-translate-y-2">
                    <div className="aspect-square relative overflow-hidden bg-white/5">
                      <img 
                        src={img.url} 
                        alt={img.prompt} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                        <div className="flex gap-2 mb-4">
                          <button 
                            onClick={() => copyPublishLink(img.id)}
                            className="p-3 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-all text-white flex-grow flex items-center justify-center gap-2 text-sm font-semibold"
                          >
                            <Share2 className="w-4 h-4" />
                            Copy URL
                          </button>
                          <button 
                            onClick={() => deleteFromGallery(img.id)}
                            className="p-3 bg-red-500/20 backdrop-blur-md rounded-xl hover:bg-red-500/40 transition-all text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <ImageIcon className="w-3 h-3 text-indigo-400" />
                          {img.aspectRatio} Format
                        </span>
                        <span>{new Date(img.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-slate-300 line-clamp-2 font-medium leading-relaxed italic">
                        "{img.prompt}"
                      </p>
                      <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full btn-gradient flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-xs font-semibold text-slate-400">Patra AI Global</span>
                        </div>
                        <div className="flex items-center gap-1 text-slate-500 hover:text-pink-400 transition-colors cursor-pointer group/heart">
                          <Heart className="w-4 h-4 group-hover/heart:fill-pink-400" />
                          <span className="text-xs font-bold">24</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Copy Toast */}
      {showCopyStatus && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 glass border-green-500/30 px-6 py-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300 z-[100]">
          <CheckCircle2 className="text-green-400 w-5 h-5" />
          <span className="text-sm font-bold text-white">Publish link copied to clipboard!</span>
        </div>
      )}

      <Footer />
    </div>
  );
}
