import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Loader2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface ChatbotProps {
  onTabChange: (tab: string) => void;
  onStationSelect: (stationId: string) => void;
  stationDb: Record<string, string>;
  language?: string | null;
}

export function Chatbot({ onTabChange, onStationSelect, stationDb, language }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isEnglish = language === 'en';
  
  const initialMessage = isEnglish 
    ? 'Hello! I am your Barcelona Metro assistant. How can I help you?' 
    : '¡Hola! Soy tu asistente del Metro de Barcelona. ¿En qué te puedo ayudar?';
    
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: initialMessage }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Store the conversation history for generateContent
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const changeTabTool = {
    name: "changeTab",
    description: "Change the current view tab of the application",
    parameters: {
      type: Type.OBJECT,
      properties: {
        tab: { type: Type.STRING, description: "The tab to navigate to: 'home', 'trips', 'realtime', or 'profile'" }
      },
      required: ["tab"]
    }
  };

  const selectStationTool = {
    name: "selectStation",
    description: "Select a Metro station to view its real-time arrivals based on a search query",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "The name of the station, e.g., 'Sants' or 'Diagonal'" }
      },
      required: ["query"]
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    
    const newHistory = [...history, { role: 'user', parts: [{ text: userText }] }];
    setHistory(newHistory);
    setIsLoading(true);

    try {
      let currentHistory = [...newHistory];
      let isDone = false;

      const systemLang = isEnglish ? "English" : "Spanish";
      
      while (!isDone) {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview", 
          contents: currentHistory,
          config: {
            systemInstruction: `You are the Barcelona Metro smart assistant. You speak ${systemLang} by default. Use tools to navigate the app or find stations. When a tool is used, let the user know what you just did briefly.`,
            tools: [{ functionDeclarations: [changeTabTool as any, selectStationTool as any] }],
            toolConfig: { includeServerSideToolInvocations: true }
          }
        });

        // Add model's response to history
        currentHistory.push(response.candidates?.[0]?.content);

        const functionCalls = response.functionCalls;
        
        if (functionCalls && functionCalls.length > 0) {
          const functionResponsesParts: any[] = [];
          
          for (const call of functionCalls) {
            if (call.name === 'changeTab') {
              const tab = (call.args as any).tab;
              if (['home', 'trips', 'realtime', 'profile'].includes(tab)) {
                onTabChange(tab);
                functionResponsesParts.push({ functionResponse: { name: call.name, response: { success: true } } });
              } else {
                functionResponsesParts.push({ functionResponse: { name: call.name, response: { success: false, error: 'Invalid tab' } } });
              }
            } else if (call.name === 'selectStation') {
              const query = ((call.args as any).query || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
              const found = Object.entries(stationDb).find(([name]) => 
                  name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(query)
              );
              if (found) {
                  onStationSelect(found[1]);
                  onTabChange('realtime');
                  functionResponsesParts.push({ functionResponse: { name: call.name, response: { success: true, station: found[0] } } });
              } else {
                  functionResponsesParts.push({ functionResponse: { name: call.name, response: { success: false, error: 'Station not found' } } });
              }
            }
          }

          if (functionResponsesParts.length > 0) {
            currentHistory.push({ role: 'user', parts: functionResponsesParts });
          } else {
            isDone = true;
          }
        } else {
          isDone = true;
          if (response.text) {
            setMessages(prev => [...prev, { role: 'model', text: response.text || '' }]);
          }
        }
      }

      setHistory(currentHistory);

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: 'Lo siento, hubo un error al procesar tu solicitud.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-[90px] right-6 p-4 rounded-full shadow-2xl flex items-center justify-center transition-all z-50 bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95"
      >
        {isOpen ? <X className="text-white" size={28} /> : <MessageSquare className="text-white" size={28} />}
      </button>

      {isOpen && (
        <div className="fixed sm:bottom-[90px] sm:right-[90px] bottom-0 right-0 w-full h-[500px] sm:w-[350px] sm:rounded-2xl rounded-t-3xl bg-[#1c1c1e] border border-[#333] shadow-2xl flex flex-col z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-[#2c2c2e] p-4 flex items-center justify-between border-b border-[#444]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">
                <Bot size={24} />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg leading-tight">Asistente TMB</h3>
                <p className="text-blue-400 text-[11px] uppercase tracking-wider font-bold">Bot Inteligente</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white sm:hidden">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-[#2c2c2e] text-gray-100 rounded-bl-sm border border-[#3c3c3e]'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[#2c2c2e] text-gray-400 rounded-2xl rounded-bl-sm p-3 border border-[#3c3c3e] flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Escribiendo...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-[#2c2c2e] border-t border-[#444] pb-safe sm:pb-3">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Escribe un mensaje..."
                className="w-full bg-[#1c1c1e] text-white border border-[#444] rounded-full py-3 px-4 pr-12 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-gray-500 transition-all font-sans"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2 rounded-full text-blue-500 hover:bg-[#333] disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                title="Send"
              >
                <Send size={20} className={isLoading ? "opacity-50" : ""} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
