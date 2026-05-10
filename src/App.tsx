/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Twitter, 
  Copy, 
  CheckCircle2, 
  RefreshCcw,
  Send,
  Loader2,
  Type,
  AlertCircle
} from 'lucide-react';
import { generateSocialPost, GenerationParams, PostContent } from './services/gemini';

type Platform = 'Instagram' | 'Facebook' | 'LinkedIn' | 'X (Twitter)';

const PLATFORMS: { id: Platform; icon: any; color: string }[] = [
  { id: 'Instagram', icon: Instagram, color: 'text-pink-500' },
  { id: 'Facebook', icon: Facebook, color: 'text-blue-600' },
  { id: 'LinkedIn', icon: Linkedin, color: 'text-blue-700' },
  { id: 'X (Twitter)', icon: Twitter, color: 'text-slate-900' },
];

const TONES = [
  '專業專業', '幽默風趣', '溫暖感性', '熱血勵志', '高冷奢華', '生活化', '直接明瞭'
];

export default function App() {
  const [params, setParams] = useState<GenerationParams>({
    brandDescription: '',
    tone: '專業專業',
    platform: 'Instagram',
    topic: '',
    language: '繁體中文',
  });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PostContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!params.brandDescription || !params.topic) {
      setError('請填寫品牌描述與主題');
      return;
    }
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const data = await generateSocialPost(params);
      setResult(data);
      // Wait for animation to finish then scroll
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError('生成失敗，請稍後再試。');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const text = `${result.headline ? result.headline + '\n\n' : ''}${result.body}\n\n${result.hashtags.map(h => `#${h}`).join(' ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#0A0A0A] font-sans antialiased selection:bg-black selection:text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#0A0A0A]/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">BrandPulse</h1>
          </div>
          <p className="text-xs font-medium tracking-widest uppercase opacity-40 hidden sm:block">AI Copywriting Assistant</p>
        </div>
      </header>

      <main className="pt-24 pb-20 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Input Pane */}
        <section className="space-y-8 bg-white p-8 rounded-[32px] border border-[#0A0A0A]/5 shadow-sm">
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-widest opacity-40">01. 品牌身份</label>
            <textarea
              placeholder="例如：一家提供手排咖啡與極簡空間的社區咖啡店，強調安靜與職人精神..."
              className="w-full min-h-[120px] p-4 bg-[#F5F5F4] rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all resize-none"
              value={params.brandDescription}
              onChange={(e) => setParams({ ...params, brandDescription: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <label className="text-[11px] font-semibold uppercase tracking-widest opacity-40">02. 目標平台</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setParams({ ...params, platform: p.id })}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${
                    params.platform === p.id 
                    ? 'bg-black text-white border-black shadow-lg scale-105' 
                    : 'bg-white border-[#F5F5F4] hover:bg-[#F5F5F4] text-[#0A0A0A]'
                  }`}
                >
                  <p.icon className={`w-6 h-6 ${params.platform === p.id ? 'text-white' : p.color}`} />
                  <span className="text-[10px] font-bold">{p.id}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[11px] font-semibold uppercase tracking-widest opacity-40">03. 文案口吻</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  onClick={() => setParams({ ...params, tone: t })}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                    params.tone === t 
                    ? 'bg-black text-white' 
                    : 'bg-[#F5F5F4] text-[#0A0A0A] hover:bg-black/5'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-widest opacity-40">04. 文案主題</label>
            <input
              type="text"
              placeholder="例如：慶祝開業三週年，全品項買二送一..."
              className="w-full p-4 bg-[#F5F5F4] rounded-2xl border-none focus:ring-2 focus:ring-black outline-none transition-all"
              value={params.topic}
              onChange={(e) => setParams({ ...params, topic: e.target.value })}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm animate-pulse">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-5 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-xl shadow-black/10"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                正在醞釀文案...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                立即生成品牌貼文
              </>
            )}
          </button>
        </section>

        {/* Output Pane */}
        <section ref={resultRef} className="space-y-8 sticky top-24">
          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full min-h-[400px] border-2 border-dashed border-[#0A0A0A]/10 rounded-[32px] flex flex-col items-center justify-center text-center p-8 space-y-4"
              >
                <div className="w-20 h-20 bg-white shadow-inner rounded-[24px] flex items-center justify-center">
                  <Type className="w-10 h-10 opacity-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-lg">準備好靈感了嗎？</h3>
                  <p className="text-sm opacity-40 max-w-[280px]">填寫左側資訊，AI 將為您的品牌打造專屬的社群文案。</p>
                </div>
              </motion.div>
            )}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-[400px] flex flex-col items-center justify-center space-y-4"
              >
                <div className="relative">
                  <Loader2 className="w-12 h-12 animate-spin text-black" />
                  <Sparkles className="w-4 h-4 text-black absolute -top-2 -right-2 animate-bounce" />
                </div>
                <p className="text-sm font-medium tracking-widest uppercase opacity-40">Crafting Magic...</p>
              </motion.div>
            )}

            {result && !loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Main Content Card */}
                <div className="bg-white p-8 rounded-[32px] border border-[#0A0A0A]/5 shadow-xl space-y-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="bg-[#F5F5F4] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-black/40">
                      {params.platform} Optimal
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
                    {result.headline && (
                      <h2 className="text-2xl font-bold leading-tight">{result.headline}</h2>
                    )}
                    <div className="text-lg leading-relaxed whitespace-pre-wrap text-[#0A0A0A]/80">
                      {result.body}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags.map((h, i) => (
                        <span key={i} className="text-blue-600 font-medium hover:underline cursor-pointer">#{h}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-6 border-t border-[#F5F5F4]">
                    <button 
                      onClick={copyToClipboard}
                      className="flex-1 bg-black text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black/90 active:scale-95 transition-all overflow-hidden relative"
                    >
                      <AnimatePresence mode="wait">
                        {copied ? (
                          <motion.div
                            key="copied"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                            已複製到剪貼簿
                          </motion.div>
                        ) : (
                          <motion.div
                            key="copy"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <Copy className="w-5 h-5" />
                            複製全文案
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                    <button 
                      onClick={handleGenerate}
                      className="w-16 h-16 bg-[#F5F5F4] text-black rounded-2xl flex items-center justify-center hover:bg-[#EBEBEB] active:scale-95 transition-all"
                      title="重新生成"
                    >
                      <RefreshCcw className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Tips & Vision Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-black text-white p-6 rounded-[32px] space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3 h-3 text-white/60" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">專家策略建議</span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/90 italic">
                      「{result.tips}」
                    </p>
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white border border-[#0A0A0A]/5 p-6 rounded-[32px] space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-black/20" />
                      <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">視覺素材建議</span>
                    </div>
                    <p className="text-xs leading-relaxed opacity-60">
                      {result.imageSuggestion}
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Footer Details */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-[#0A0A0A]/5 opacity-30">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold tracking-tight">BrandPulse v1.0</span>
          </div>
          <p className="text-[10px] uppercase font-semibold tracking-[0.2em]">Crafted with Gemini AI Intelligence</p>
        </div>
      </footer>
    </div>
  );
}
