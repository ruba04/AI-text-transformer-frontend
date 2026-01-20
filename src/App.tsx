import { useState, useEffect } from 'react';
import { Copy, Check, Loader2, Sparkles, Moon, Sun, Trash2 } from 'lucide-react';

type Task =
  | 'summarize'
  | 'paraphrase'
  | 'grammar'
  | 'tone_formal'
  | 'tone_casual'
  | 'tone_professional'
  | 'translate'
  | 'translate_tamil'
  | 'bullet'
  | 'resume'
  | 'email';

const taskLabels: Record<Task, string> = {
  summarize: 'Summarize',
  paraphrase: 'Paraphrase',
  grammar: 'Fix Grammar',
  tone_formal: 'Tone: Formal',
  tone_casual: 'Tone: Casual',
  tone_professional: 'Tone: Professional',
  translate: 'Translate',
  translate_tamil: 'Translate to Tamil',
  bullet: 'Bullet Points',
  resume: 'Resume Format',
  email: 'Email Format',
};

function App() {
  const [inputText, setInputText] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task>('summarize');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle streaming transformation
  const handleTransform = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to transform');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      const response = await fetch('http://127.0.0.1:8000/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, task: selectedTask }),
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let resultText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        resultText += decoder.decode(value, { stream: true });
        setResult(resultText.replace(/\[DONE\]$/, '')); // remove end token
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to the API.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  const handleClear = () => {
    setInputText('');
    setResult('');
    setError('');
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      darkMode
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50'
    }`}>
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        {/* Dark Mode Toggle */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition-all duration-200 ${
              darkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-yellow-300'
                : 'bg-white hover:bg-gray-100 text-gray-700 shadow-sm'
            }`}
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Sparkles className={`${darkMode ? 'text-blue-400' : 'text-blue-600'}`} size={32} />
            <h1 className={`text-4xl md:text-5xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              AI Text Transformer
            </h1>
            <Sparkles className={`${darkMode ? 'text-blue-400' : 'text-blue-600'}`} size={32} />
          </div>
          <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Transform your text with AI-powered tools
          </p>
        </div>

        {/* Input Section */}
        <div className={`rounded-2xl shadow-xl p-6 md:p-8 mb-6 transition-colors duration-200 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="space-y-6">
            <div>
              <label htmlFor="input-text" className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                Input Text
              </label>
              <textarea
                id="input-text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter your text here..."
                rows={6}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 resize-y focus:outline-none focus:ring-2 ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/50'
                    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
            </div>

            {/* Task Select & Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="task-select" className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  Transformation Task
                </label>
                <select
                  id="task-select"
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value as Task)}
                  className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 cursor-pointer ${
                    darkMode
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500 focus:ring-blue-500/50'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                >
                  {(Object.keys(taskLabels) as Task[]).map((task) => (
                    <option key={task} value={task}>
                      {taskLabels[task]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={handleTransform}
                  disabled={loading || !inputText.trim()}
                  className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                    darkMode
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/50'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Transforming...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Transform Text
                    </>
                  )}
                </button>

                <button
                  onClick={handleClear}
                  disabled={loading}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                    darkMode
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                  aria-label="Clear input"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className={`rounded-xl p-4 mb-6 border-2 ${darkMode ? 'bg-red-900/20 border-red-800 text-red-300' : 'bg-red-50 border-red-200 text-red-800'}`}>
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Result with blinking cursor */}
        {result && (
          <div className={`rounded-2xl shadow-xl p-6 md:p-8 transition-all duration-300 animate-fade-in ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Result
              </h2>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  copied
                    ? darkMode
                      ? 'bg-green-900/50 text-green-300'
                      : 'bg-green-100 text-green-700'
                    : darkMode
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check size={18} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={18} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <div className={`p-4 rounded-xl whitespace-pre-wrap ${darkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-50 text-gray-900'} relative`}>
              {result}
              {loading && <span className="animate-blink">|</span>}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }

        @keyframes blink {
          0%, 50%, 100% { opacity: 1; }
          25%, 75% { opacity: 0; }
        }
        .animate-blink { animation: blink 1s step-start infinite; }
      `}</style>
    </div>
  );
}

export default App;
