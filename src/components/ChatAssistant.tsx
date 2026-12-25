import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Trash2,
  Sparkles,
  Zap,
  HelpCircle,
  AlertCircle,
  RefreshCw,
  MessageSquare,
  ChevronRight,
  ShieldAlert,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { AppConfig } from '../types';
import { ChatMarkdown } from './ChatMarkdown';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

interface ChatAssistantProps {
  config: AppConfig;
  initialPrompt?: string;
}

const SUGGESTED_ISSUES = [
  'Why does WeWeb show a blank white screen on initial load?',
  'How do I fix "Android Studio Gradle sync failed" or AGP version errors?',
  'Why does clicking `<input type="file">` not open the photo picker?',
  'How do I handle Google / Apple OAuth login popups inside the WebView?',
  'Back button closes the app instead of navigating previous WeWeb pages',
  'Android phone displays "App not installed" or Play Protect warning for APK',
  'How to fix status bar or notch camera punch overlapping WeWeb navbar?',
];

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ config, initialPrompt }) => {
  // Load initial history from localStorage if available
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('sitefocus_chat_history');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Could not parse saved chat history:', e);
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `👋 Hello! I am your **Android & WebView Specialist AI Assistant**.\n\nI can help you troubleshoot and resolve any issue with wrapping **${config.appName}** (${config.webUrl}) into Android Studio, including:\n- **Gradle build & sync failures** (JDK 17, AGP, Gradle wrapper)\n- **WebView runtime bugs** (white screens, auth cookies, localStorage persistence)\n- **Hardware back button & navigation**\n- **File / camera upload permissions**\n- **Direct APK sideloading & Google Play Store release**\n\nHow can I help you today? You can choose a common issue below or describe what's happening.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'gemini-3.5-flash',
      },
    ];
  });

  const [input, setInput] = useState<string>(initialPrompt || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<'gemini-3.5-flash' | 'gemini-3.1-flash-lite'>('gemini-3.5-flash');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Save messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sitefocus_chat_history', JSON.stringify(messages));
    } catch (e) {
      console.warn('Could not save chat history to localStorage:', e);
    }
  }, [messages]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Include current app configuration context so Gemini knows the target app details
      const contextualMessages = [
        {
          role: 'user',
          content: `[Context: App Name="${config.appName}", Target URL="${config.webUrl}", Package Name="${config.packageName}", PullToRefresh=${config.enablePullToRefresh}, FileUpload=${config.enableFileUpload}, OfflineScreen=${config.enableOfflineScreen}]`,
        },
        ...newMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: contextualMessages,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      const botReply = data.reply || 'No response received from the assistant.';

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: botReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(err.message || 'Failed to connect to the AI assistant. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    const defaultWelcome: ChatMessage = {
      id: 'welcome-' + Date.now(),
      role: 'assistant',
      content: `Chat history cleared. What Android Studio or WebView issue can I help you troubleshoot?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: selectedModel,
    };
    setMessages([defaultWelcome]);
    localStorage.removeItem('sitefocus_chat_history');
    setErrorMessage(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[760px] overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-900">
                Android & WebView Troubleshooting Assistant
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Role: Diagnostic engineer for WeWeb, Android Studio & WebView wrapper issues
            </p>
          </div>
        </div>

        {/* Model Switcher & Clear Actions */}
        <div className="flex items-center gap-2">
          {/* Model Selector */}
          <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedModel('gemini-3.5-flash')}
              className={`px-2 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
                selectedModel === 'gemini-3.5-flash'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Recommended for detailed Android troubleshooting & code solutions"
            >
              <Sparkles className="w-3 h-3" />
              Gemini 3.5 Flash
            </button>
            <button
              type="button"
              onClick={() => setSelectedModel('gemini-3.1-flash-lite')}
              className={`px-2 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
                selectedModel === 'gemini-3.1-flash-lite'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Fastest response time"
            >
              <Zap className="w-3 h-3" />
              Flash Lite (Fast)
            </button>
          </div>

          {/* Clear history */}
          <button
            type="button"
            onClick={handleClearHistory}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
            title="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Chat Messages Thread */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40 scrollbar-thin">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-white ${
                  isUser ? 'bg-slate-800' : 'bg-indigo-600 shadow-xs'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[82%] rounded-2xl p-4 text-xs transition-all shadow-xs ${
                  isUser
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
                }`}
              >
                {/* Meta details */}
                <div
                  className={`flex items-center justify-between gap-3 text-[10px] mb-1.5 ${
                    isUser ? 'text-slate-400' : 'text-slate-400'
                  }`}
                >
                  <span className="font-semibold">
                    {isUser ? 'You' : 'Troubleshooting Assistant'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!isUser && message.modelUsed && (
                      <span className="font-mono text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                        {message.modelUsed}
                      </span>
                    )}
                    <span>{message.timestamp}</span>
                  </div>
                </div>

                {/* Content */}
                {isUser ? (
                  <p className="whitespace-pre-wrap leading-relaxed text-slate-100">{message.content}</p>
                ) : (
                  <ChatMarkdown content={message.content} />
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Spinner / Thinking State */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-4 text-xs shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-slate-600">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span className="font-medium">Analyzing issue with {selectedModel}...</span>
              </div>
              <div className="flex space-x-1.5 pt-1">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block">Failed to get response</span>
              <p className="text-[11px] mt-0.5 text-rose-600">{errorMessage}</p>
              <button
                type="button"
                onClick={() => handleSendMessage(messages[messages.length - 1]?.content)}
                className="mt-2 text-xs font-semibold text-rose-800 underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Retry last question
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Trouble Topics */}
      <div className="px-5 py-2.5 bg-white border-t border-slate-100 overflow-x-auto scrollbar-thin">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-[11px] text-slate-400 font-medium shrink-0 flex items-center gap-1 mr-1">
            <HelpCircle className="w-3 h-3 text-indigo-500" />
            Quick topics:
          </span>
          {SUGGESTED_ISSUES.map((issue, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => handleSendMessage(issue)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200/80 transition-colors shrink-0 disabled:opacity-50"
            >
              {issue}
            </button>
          ))}
        </div>
      </div>

      {/* Input Composer */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-end gap-2"
        >
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your Android Studio error, WeWeb issue, or WebView question... (Press Enter to send)"
              disabled={isLoading}
              className="w-full text-xs p-3 pr-10 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 hover:bg-white focus:bg-white resize-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
            style={{ backgroundColor: config.themeColor }}
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
          <span>Powered by Gemini AI • Context-aware of {config.appName} ({config.webUrl})</span>
          <span>Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
};
