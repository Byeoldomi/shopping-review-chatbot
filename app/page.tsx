"use client"

import { useState } from 'react';

import {
  Download,
  Share2,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Plus,
  SendHorizontal,
  MoreVertical,
  Search,
  ChevronDown,
  Database,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ReviewCard } from "@/components/review-card"

interface Message {
  role: 'user' | 'ai';
  content: string;
  sources?: any[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: '반갑습니다! 이 상품의 1,240개 리뷰를 분석하여 궁금하신 점에 답변해 드릴 수 있습니다. 무엇을 도와드릴까요?',
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'ai', content: data.answer, sources: data.sources }]);
      } else {
        alert('에러 발생: ' + data.details);
      }
    } catch (error) {
      console.error(error);
      alert('답변을 가져오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">프리미엄 무선 이어버즈 프로</h1>
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100 gap-1 rounded-md px-2 py-0.5">
                4.5 <StarIcon className="w-3 h-3 fill-blue-700" />
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
              <CheckCircleIcon className="w-3 h-3 text-gray-400" />
              <span>1,240개의 검증된 리뷰를 기반으로 한 분석</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <IndexButton />
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600">
            <Download className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-gray-600">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1 p-0">
        <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-8">

          {/* Timestamp */}
          <div className="flex justify-center">
            <span className="bg-gray-100 text-gray-500 text-xs px-3 py-1 rounded-full">
              오늘, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {messages.map((message, idx) => (
            <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'gap-4 items-start animate-in fade-in slide-in-from-bottom-4 duration-500'}`}>
              {message.role === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-1 shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={`flex flex-col gap-4 ${message.role === 'ai' ? 'max-w-[90%]' : 'max-w-[80%]'}`}>
                <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-[15px] leading-relaxed ${message.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-white border border-gray-100 rounded-tl-sm p-6'
                  }`}>
                  <div className="prose prose-sm max-w-none text-current space-y-4 whitespace-pre-wrap">
                    {message.content}
                  </div>

                  {message.role === 'ai' && message.sources && message.sources.length > 0 && (
                    <>
                      <Separator className="my-5" />
                      <div className="mb-4">
                        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <FolderIcon className="w-3.5 h-3.5" /> 분석에 활용된 가장 관련성 높은 리뷰
                        </div>
                        <ReviewCard
                          name={message.sources[0].author}
                          avatarColor="bg-orange-100 text-orange-600"
                          rating={message.sources[0].rating}
                          date={message.sources[0].date}
                          isVerified={true}
                          relevance={message.sources[0].relevance}
                          content={message.sources[0].content}
                          highlight=""
                        />
                      </div>
                    </>
                  )}

                  {message.role === 'ai' && (
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-4">
                        <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors">
                          <ThumbsUp className="w-3.5 h-3.5" /> 도움됨
                        </button>
                        <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors">
                          <ThumbsDown className="w-3.5 h-3.5" /> 관련 없음
                        </button>
                      </div>
                      <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors">
                        <Copy className="w-3.5 h-3.5" /> 복사
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 items-start">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-1 shadow-md">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm p-4 px-6 shadow-sm flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm text-gray-500 font-medium">리뷰 분석 및 답변 생성 중...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-100 bg-white p-6 pb-8">
        <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex flex-col gap-4">
          {/* Suggestion Chips */}
          <div className="flex gap-2 justify-center pb-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => { setInput('통화 품질은 어떤가요?'); }}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm whitespace-nowrap"
            >
              <PhoneIcon /> 통화 품질은 어떤가요?
            </button>
            <button
              type="button"
              onClick={() => { setInput('운동할 때 사용하기 좋나요?'); }}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm whitespace-nowrap"
            >
              <RunIcon /> 운동할 때 사용하기 좋나요?
            </button>
            <button
              type="button"
              onClick={() => { setInput('배터리 지속 시간에 대해 알려줘'); }}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm whitespace-nowrap"
            >
              <AlertIcon /> 배터리 요약
            </button>
          </div>

          {/* Input Field */}
          <div className="relative group">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="이 리뷰들에 대해 궁금한 점을 물어보세요..."
              className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 focus:bg-white transition-all text-sm placeholder:text-gray-400 shadow-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input.trim()}
                className="h-8 w-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100"
              >
                <SendHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <p className="text-center text-[10px] text-gray-400">
            AI 분석은 정확하지 않을 수 있습니다. 중요한 내용은 원본 리뷰를 통해 다시 한 번 확인해 주세요.
          </p>
        </form>
      </div>
    </div>
  )
}

// Helper Components for Icons to keep the main component clean
function StarIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
    </svg>
  )
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

function FolderIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}

function RunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
      <path d="M10 2v2" /><path d="M14 2v2" /><path d="M12 2a10 8 0 0 1 0 16" /><path d="M12 18v4" /><path d="M8 22h8" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

function IndexButton() {
  const [loading, setLoading] = useState(false);

  const handleIndexData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/index-data', {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        alert(`성공적으로 인덱싱되었습니다! (${data.count}개)`);
      } else {
        alert('인덱싱 실패: ' + data.details);
      }
    } catch (error) {
      console.error(error);
      alert('오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="text-gray-600 hover:text-blue-600 border-gray-200"
      onClick={handleIndexData}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Database className="w-4 h-4 mr-2" />
      )}
      {loading ? '인덱싱 중...' : '샘플 데이터 인덱싱'}
    </Button>
  );
}
