'use client';

import { useState } from 'react';
import { Sparkles, Calendar, RotateCcw, CheckCircle, AlertCircle, Save, X, Loader2 } from 'lucide-react';
import { EmotionType } from './analysis';

interface APIAnalysisResponse {
  emotion: EmotionType;
  percentages: Record<EmotionType, number>;
  feedback: string;
}

export default function Home() {
  const [diaryText, setDiaryText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<APIAnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'diary' | 'insights' | 'trends' | 'archive'>('diary');
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [diariesList, setDiariesList] = useState<{ datetime: string; diary: string }[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const fetchDiaries = async () => {
    setIsLoadingList(true);
    try {
      const response = await fetch('/api/list');
      if (!response.ok) {
        throw new Error('Failed to fetch diaries');
      }
      const data = await response.json();
      if (data.status === 'success') {
        if (Array.isArray(data.data)) {
          setDiariesList(data.data);
        } else {
          throw new Error('서버에서 올바른 배열 데이터를 받지 못했습니다. 앱스 스크립트 배포 상태를 확인해주세요.');
        }
      } else {
        throw new Error(data.message || 'Failed to fetch diaries');
      }
    } catch (err) {
      console.error('Fetch list error:', err);
      const msg = err instanceof Error ? err.message : '일기 목록을 불러오는 중 오류가 발생했습니다.';
      alert(msg);
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleOpenList = () => {
    setIsListModalOpen(true);
    fetchDiaries();
  };

  const handleSelectDiary = (item: { datetime: string; diary: string }) => {
    setDiaryText(item.diary);
    setSelectedDate(item.datetime);
    setResult(null);
    setIsListModalOpen(false);
  };

  const handleSave = async () => {
    if (!diaryText.trim()) return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const now = new Date();
      const datetime = now.getFullYear() + '-' + 
        String(now.getMonth() + 1).padStart(2, '0') + '-' + 
        String(now.getDate()).padStart(2, '0') + ' ' + 
        String(now.getHours()).padStart(2, '0') + ':' + 
        String(now.getMinutes()).padStart(2, '0') + ':' + 
        String(now.getSeconds()).padStart(2, '0');

      const response = await fetch('/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ datetime, diary: diaryText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save diary');
      }

      const data = await response.json();
      if (data.status === 'error') {
        throw new Error(data.message || 'Apps Script reported an error');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Save error:', err);
      const msg = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
      alert(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!diaryText.trim()) return;
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: diaryText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze diary');
      }

      const data: APIAnalysisResponse = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Analysis error:', err);
      const msg = err instanceof Error ? err.message : '오류가 발생했습니다. 다시 시도해주세요.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setDiaryText('');
    setResult(null);
    setErrorMessage(null);
    setSaveSuccess(false);
    setSelectedDate(null);
  };

  const emotionList: { type: EmotionType; emoji: string; label: string; color: string; bg: string; border: string }[] = [
    { type: 'joy', emoji: '😊', label: '기쁨', color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200' },
    { type: 'calm', emoji: '😌', label: '평온', color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { type: 'anxious', emoji: '😰', label: '불안', color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' },
    { type: 'sad', emoji: '😢', label: '슬픔', color: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { type: 'angry', emoji: '😡', label: '분노', color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-200' },
  ];

  const getDominantEmotionLabel = (type: EmotionType) => {
    return emotionList.find(e => e.type === type)?.label || '평온';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="flex items-center justify-between px-12 py-4 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-indigo-600 font-serif">SoulScript AI</span>
        </div>
        
        <nav className="flex items-center gap-8">
          <button 
            onClick={() => setActiveTab('diary')}
            className={`text-[15px] font-medium pb-1 relative transition-colors ${activeTab === 'diary' ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            일기
            {activeTab === 'diary' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('insights')}
            className={`text-[15px] font-medium pb-1 relative transition-colors ${activeTab === 'insights' ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            인사이트
            {activeTab === 'insights' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('trends')}
            className={`text-[15px] font-medium pb-1 relative transition-colors ${activeTab === 'trends' ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            트렌드
            {activeTab === 'trends' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('archive')}
            className={`text-[15px] font-medium pb-1 relative transition-colors ${activeTab === 'archive' ? 'text-indigo-600' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            보관함
            {activeTab === 'archive' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-full" />
            )}
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleOpenList}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-full transition-all duration-300"
          >
            <Calendar className="w-3.5 h-3.5" />
            일기 목록
          </button>
          <div className="w-8 h-8 rounded-full bg-teal-200 border border-teal-100 flex items-center justify-center text-sm font-semibold text-teal-800">
            알
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col md:flex-row">
        {/* Left Panel: Diary Writing Area */}
        <section className="flex-1 p-12 flex flex-col justify-between relative border-r border-zinc-100 min-h-[500px]">
          <div className="flex-1 flex flex-col">
            <span className="text-xs text-zinc-400 font-medium mb-1.5">
              {selectedDate ? `${selectedDate}의 기록` : '오늘의 기록'}
            </span>
            <h2 className="text-2xl font-bold text-zinc-800 mb-8">
              {selectedDate ? '불러온 일기를 확인하거나 편집해보세요.' : '알렉스 님, 오늘 기분은 어떠신가요?'}
            </h2>
            
            <textarea
              value={diaryText}
              onChange={(e) => {
                setDiaryText(e.target.value);
                if (saveSuccess) setSaveSuccess(false);
              }}
              placeholder="여기에 당신의 생각을 적어보세요... 판단 없이 흐르는 대로 적어보시면 됩니다."
              className="flex-1 w-full text-base leading-relaxed text-zinc-700 placeholder-zinc-300 resize-none outline-none focus:ring-0 border-none bg-transparent"
              disabled={isAnalyzing}
            />
          </div>

          <div className="flex items-center justify-between mt-6">
            {diaryText && (
              <button 
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                다시 쓰기
              </button>
            )}
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving || isAnalyzing || !diaryText.trim()}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium shadow-lg transition-all duration-300 ${
                  isSaving || isAnalyzing
                    ? 'bg-zinc-300 text-zinc-500 cursor-not-allowed shadow-none'
                    : !diaryText.trim()
                    ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed shadow-none'
                    : saveSuccess
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100'
                    : 'bg-zinc-800 text-white hover:bg-zinc-900 shadow-zinc-100 hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                <Save className="w-4 h-4" />
                {isSaving ? '저장 중...' : saveSuccess ? '저장 완료!' : '저장'}
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !diaryText.trim()}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium text-white shadow-lg transition-all duration-300 ${
                  isAnalyzing 
                    ? 'bg-zinc-400 cursor-not-allowed shadow-none'
                    : !diaryText.trim()
                    ? 'bg-indigo-300 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-100 hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                {isAnalyzing ? '분석 중...' : 'AI 분석'}
              </button>
            </div>
          </div>
        </section>

        {/* Right Panel: AI Sentiment Analysis Result */}
        <section className="w-full md:w-[480px] bg-slate-50/50 p-12 flex flex-col justify-center items-center relative overflow-y-auto">
          {errorMessage && (
            <div className="w-full bg-rose-50 border border-rose-100 p-6 rounded-2xl text-center max-w-sm">
              <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-rose-800 mb-1">분석 실패</h3>
              <p className="text-xs text-rose-600 mb-4">{errorMessage}</p>
              <button 
                onClick={handleAnalyze}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                재시도
              </button>
            </div>
          )}

          {!isAnalyzing && !result && !errorMessage && (
            <div className="w-full flex flex-col items-center justify-center text-center max-w-sm">
              {/* Animated Pen illustration matching mockup */}
              <div className="w-48 h-48 rounded-full bg-white flex items-center justify-center shadow-sm mb-8 border border-slate-100/50 relative overflow-hidden group">
                <div className="absolute inset-0 bg-indigo-50/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full" />
                <svg className="w-24 h-24 text-amber-400 transition-transform duration-700 group-hover:scale-110" viewBox="0 0 100 100" fill="none">
                  <path d="M35 70 C 35 60, 45 55, 55 55 C 65 55, 75 60, 75 70 C 75 75, 65 80, 55 80 C 45 80, 35 75, 35 70 Z" fill="#FFD54F" />
                  <path d="M50 78 C 50 78, 55 81, 62 77 C 68 73, 72 68, 71 63 C 70 58, 62 60, 58 64 C 54 68, 48 74, 50 78 Z" fill="#FFE082" />
                  <rect x="58" y="28" width="8" height="35" rx="3" transform="rotate(35 58 28)" fill="#4F83CC" />
                  <polygon points="76,43 83,38 80,48" fill="#37474F" />
                  <path d="M42 66 C 44 64, 46 64, 48 66 C 50 68, 50 70, 48 72" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>

              <h3 className="text-xl font-bold text-zinc-700 mb-2">
                당신의 성찰을 기다리고 있어요...
              </h3>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-medium mb-6">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse" />
                들을 준비가 되었습니다.
              </div>

              <div className="bg-white/80 backdrop-blur-sm border border-slate-100 p-5 rounded-2xl shadow-sm text-[13.5px] leading-relaxed text-slate-400 font-medium italic">
                &ldquo;글을 작성하시면 SoulScript AI가 감정의 흐름을 분석하기 시작합니다. 분석 버튼을 눌러 당신의 마음을 확인해보세요.&rdquo;
              </div>

              <div className="flex items-center gap-2 mt-8">
                <span className="px-2.5 py-1 bg-slate-100 text-zinc-400 text-xs rounded-md">성찰</span>
                <span className="px-2.5 py-1 bg-slate-100 text-zinc-400 text-xs rounded-md">현재</span>
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="w-full flex flex-col items-center justify-center text-center max-w-sm">
              <div className="w-24 h-24 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin mb-6" />
              <h3 className="text-lg font-bold text-zinc-700 mb-1">
                감정 흐름 분석 중
              </h3>
              <p className="text-sm text-zinc-400">
                gemini-3.1-flash-lite-preview에 연결하여 일기의 감정을 심층 분석하고 있습니다...
              </p>
            </div>
          )}

          {!isAnalyzing && result && !errorMessage && (
            <div className="w-full flex flex-col h-full justify-between">
              {/* Header Title */}
              <div className="mb-6">
                <span className="text-xs text-indigo-600 font-semibold uppercase tracking-wider">Analysis Result</span>
                <h3 className="text-lg font-bold text-zinc-800 mt-0.5">AI 일기 감성 분석 결과</h3>
              </div>

              {/* Sentiment Emoji Area */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm mb-6">
                <span className="text-xs text-zinc-400 font-medium block mb-4">감성 이모지 영역</span>
                <div className="flex justify-between items-center gap-2">
                  {emotionList.map((item) => {
                    const isSelected = result.emotion === item.type;
                    return (
                      <div 
                        key={item.type}
                        className={`flex flex-col items-center transition-all duration-500 ${
                          isSelected 
                            ? 'scale-115 opacity-100' 
                            : 'scale-90 opacity-40 hover:opacity-60'
                        }`}
                      >
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl transition-all duration-500 ${
                          isSelected ? `${item.bg} ${item.border} border-2 shadow-md shadow-indigo-50/50 scale-110` : 'bg-transparent border-none'
                        }`}>
                          {item.emoji}
                        </div>
                        <span className={`text-xs mt-2 font-medium ${
                          isSelected ? 'text-indigo-600 font-bold' : 'text-zinc-400'
                        }`}>
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-50 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-ping" />
                  <p className="text-xs font-semibold text-indigo-950">
                    오늘 알렉스 님의 지배적인 감정은 <span className="underline decoration-indigo-300 underline-offset-4">{getDominantEmotionLabel(result.emotion)}</span>입니다.
                  </p>
                </div>
              </div>

              {/* Percentage breakdown bars */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm mb-6">
                <span className="text-xs text-zinc-400 font-medium block mb-3">감정 구성 비율</span>
                <div className="space-y-2">
                  {emotionList.map((item) => {
                    const pct = result.percentages[item.type] || 0;
                    const isSelected = result.emotion === item.type;
                    return (
                      <div key={item.type} className="flex items-center text-xs">
                        <span className="w-8 text-zinc-500">{item.label}</span>
                        <div className="flex-1 h-2 bg-zinc-100 rounded-full mx-3 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                              isSelected ? 'bg-indigo-600' : 'bg-zinc-300'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className={`w-8 text-right font-medium ${isSelected ? 'text-indigo-600 font-bold' : 'text-zinc-400'}`}>
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Analysis Text Block */}
              <div className="bg-indigo-50/40 border border-indigo-100/50 p-6 rounded-2xl flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-indigo-600 font-semibold text-xs mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    Gemini 3.1 감성 리포트
                  </div>
                  <p className="text-[14px] leading-relaxed text-indigo-950 font-medium">
                    {result.feedback}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-indigo-100/30 flex items-center justify-between text-[11px] text-indigo-400">
                  <span>model: gemini-3.1-flash-lite-preview</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-indigo-500" />
                    분석 완료
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-between px-12 py-4 border-t border-zinc-100 text-[11px] text-zinc-400 bg-white">
        <div>&copy; 2024 SoulScript AI. 더 맑은 내일을 위한 마음 챙김 기록.</div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-zinc-600 transition-colors">개인정보 처리방침</a>
          <a href="#" className="hover:text-zinc-600 transition-colors font-medium">이용약관</a>
          <a href="#" className="hover:text-zinc-600 transition-colors">고객센터</a>
        </div>
      </footer>
      {/* Diary List Modal */}
      {isListModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden border border-zinc-100 shadow-2xl flex flex-col max-h-[80vh] transition-all duration-300">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-zinc-800 text-lg">저장된 일기 목록</h3>
              </div>
              <button 
                onClick={() => setIsListModalOpen(false)}
                className="p-1.5 hover:bg-zinc-100 rounded-full text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {isLoadingList ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-400">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
                  <p className="text-sm">구글 시트에서 일기를 불러오는 중입니다...</p>
                </div>
              ) : diariesList.length === 0 ? (
                <div className="text-center py-12 text-zinc-400">
                  <p className="text-sm">저장된 일기가 없습니다.</p>
                </div>
              ) : (
                diariesList.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectDiary(item)}
                    className="w-full text-left p-4 rounded-xl border border-zinc-100 hover:border-indigo-100 hover:bg-indigo-50/20 transition-all duration-200 group flex flex-col gap-1.5"
                  >
                    <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 group-hover:bg-indigo-100 px-2 py-0.5 rounded-md self-start transition-colors">
                      {item.datetime}
                    </span>
                    <p className="text-sm text-zinc-700 line-clamp-2 leading-relaxed font-medium">
                      {item.diary}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
