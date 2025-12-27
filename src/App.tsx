import { useState, useEffect, useRef } from "react";
import { Settings, Mic, StopCircle, Copy, AlertCircle } from "lucide-react";
import { useVoiceToText } from "./hooks/useVoiceToText";


function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem("deepgram_key") || import.meta.env.VITE_DEEPGRAM_API_KEY || "");
  const [showSettings, setShowSettings] = useState(false);
  const settingsInputRef = useRef<HTMLInputElement>(null);

  const { isRecording, transcript, startRecording, stopRecording, error } = useVoiceToText(apiKey);

  // Save key
  useEffect(() => {
    if (apiKey) localStorage.setItem("deepgram_key", apiKey);
  }, [apiKey]);

  // Focus input when settings open
  useEffect(() => {
    if (showSettings && settingsInputRef.current) {
      settingsInputRef.current.focus();
    }
  }, [showSettings]);

  const handleToggleRecord = () => {
    if (isRecording) {
      stopRecording();
    } else {
      if (!apiKey) {
        setShowSettings(true);
        return;
      }
      startRecording();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript);
  };

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-transparent text-slate-200 font-sans p-4 select-none relative overflow-hidden" data-tauri-drag-region>
      {/* Background with blur (simulating glass if transparent window enabled, else just dark UI) */}
      <div className="absolute inset-0 bg-neutral-900/95 backdrop-blur-xl -z-10" />

      {/* Header */}
      <div className="w-full max-w-md flex justify-between items-center mb-6 z-10 transition-opacity duration-300">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 select-none">
          Wispr Flow Clone
        </h1>
        <button
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          title="Settings"
          onClick={() => setShowSettings(!showSettings)}
        >
          <Settings size={20} className="text-neutral-400 hover:text-white" />
        </button>
      </div>

      {/* Settings Panel (Overlay) */}
      {showSettings && (
        <div className="absolute inset-0 z-20 bg-neutral-900/98 flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="w-full max-w-sm">
            <h2 className="text-lg font-semibold mb-4 text-center">Settings</h2>
            <label className="block text-sm text-neutral-400 mb-2">Deepgram API Key</label>
            <input
              ref={settingsInputRef}
              type="password"
              placeholder="Enter Deepgram API Key"
              className="w-full px-4 py-2 rounded-lg bg-neutral-800 border border-neutral-700 focus:outline-none focus:border-blue-500 mb-6 text-white"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
            />
            <button
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg w-full font-medium transition-colors"
              onClick={() => setShowSettings(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-900/20 px-4 py-2 rounded-lg mb-4 text-sm border border-red-900/50 animate-in slide-in-from-top-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Transcription Area */}
      <div className="w-full max-w-md h-64 bg-black/40 rounded-xl border border-white/10 p-4 mb-6 overflow-y-auto shadow-inner font-mono text-sm leading-relaxed relative group transition-all duration-300 hover:border-white/20">
        {transcript ? (
          <p className="whitespace-pre-wrap">{transcript}</p>
        ) : (
          <span className="text-neutral-600 italic select-none">Ready to transcribe...</span>
        )}

        {transcript && (
          <button
            onClick={copyToClipboard}
            className="absolute top-2 right-2 p-1.5 bg-neutral-800/80 rounded hover:bg-neutral-700 opacity-0 group-hover:opacity-100 transition-opacity text-xs flex items-center gap-1"
            title="Copy to clipboard"
          >
            <Copy size={12} />
            <span>Copy</span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 z-10">
        <button
          onClick={handleToggleRecord}
          className={`
              relative group flex items-center justify-center w-20 h-20 rounded-full transition-all duration-300
              ${isRecording ? 'bg-red-500 hover:bg-red-600 shadow-[0_0_30px_rgba(239,68,68,0.6)] scale-110' : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.4)]'}
            `}
        >
          {isRecording ? <StopCircle size={36} className="text-white" /> : <Mic size={36} className="text-white" />}

          {/* Ripple effect rings */}
          {isRecording && (
            <>
              <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-20 animate-ping"></span>
            </>
          )}
        </button>
      </div>

      {/* Status Bar */}
      <div className="mt-8 flex items-center gap-2 text-xs text-neutral-500 font-medium tracking-wide uppercase">
        <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-neutral-600'}`} />
        {isRecording ? "Listening..." : "Ready"}
      </div>
    </div>
  );
}

export default App;
