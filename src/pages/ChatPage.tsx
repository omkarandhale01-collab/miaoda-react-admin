import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Mic, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useVoiceSearch } from '@/hooks/use-voice-search';
import { sendChatMessage, getProductRecommendationPrompt } from '@/services/aiService';
import { useToast } from '@/hooks/use-toast';
import type { ChatMessage } from '@/types';

export default function ChatPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m AI Powered Comparison Assistant, your smart shopping assistant for India. How can I help you find the best deals today?',
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isListening, transcript, startListening, stopListening, isSupported } = useVoiceSearch();

  useEffect(() => {
    if (transcript && !isListening) {
      setInputMessage(transcript);
    }
  }, [transcript, isListening]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMessage]);

    try {
      const enhancedPrompt = getProductRecommendationPrompt(inputMessage);
      const conversationHistory = [
        ...messages,
        userMessage,
        { ...assistantMessage, content: enhancedPrompt },
      ];

      await sendChatMessage(conversationHistory, (chunk) => {
        setMessages(prev => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];
          if (lastMessage.role === 'assistant') {
            lastMessage.content += chunk;
          }
          return updated;
        });
      });
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to get AI response. Please try again.',
        variant: 'destructive',
      });
      
      setMessages(prev => {
        const updated = [...prev];
        const lastMessage = updated[updated.length - 1];
        if (lastMessage.role === 'assistant' && !lastMessage.content) {
          lastMessage.content = 'I apologize, but I encountered an error. Please try asking your question again.';
        }
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const quickQuestions = [
    'Find me the best smartphone under $500',
    'Compare laptops for video editing',
    'What are the best noise-canceling headphones?',
    'Show me budget-friendly tablets',
  ];

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold gradient-text">AI Comparison Assistant</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollRef}>
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            {messages.length === 1 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Quick Questions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {quickQuestions.map((question, index) => (
                    <Card
                      key={index}
                      className="cursor-pointer hover:shadow-elegant transition-smooth hover:scale-105 border-2 hover:border-primary"
                      onClick={() => {
                        setInputMessage(question);
                        setTimeout(() => handleSendMessage(), 100);
                      }}
                    >
                      <CardContent className="p-4">
                        <p className="text-sm">{question}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-4 ${
                      message.role === 'user'
                        ? 'gradient-bg text-white'
                        : 'bg-card border-2 border-border'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-primary">AI Assistant</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.role === 'assistant' && !message.content && isLoading && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Thinking...</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>

      <div className="border-t bg-card shadow-lg">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Ask me anything about products, prices, or recommendations..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              disabled={isLoading}
              className="flex-1 h-12 rounded-xl"
            />
            {isSupported && (
              <Button
                size="lg"
                onClick={handleVoiceInput}
                disabled={isLoading}
                className={`h-12 rounded-xl ${
                  isListening ? 'gradient-accent-bg animate-pulse' : ''
                }`}
              >
                <Mic className="w-5 h-5" />
              </Button>
            )}
            <Button
              size="lg"
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="h-12 px-6 rounded-xl gradient-bg"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          {isListening && (
            <p className="mt-2 text-center text-accent font-medium animate-pulse">
              🎤 Listening... Speak now
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
