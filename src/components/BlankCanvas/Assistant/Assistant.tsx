import { useState, useEffect } from "react";
import { Drawer } from "@mui/material";
import AssistantHeader from "./AssistantHeader";
import MessagesList from "./MessagesList";
import InputFooter from "./InputFooter";
import VoiceAssistant from "./VoiceAssistant";
import AgenticAI from "./AgenticAI";
import { useUser } from "../../../context/UserContext";
import { aiService, AIResponse } from "../../../lib/aiService";
import { structuredAIService, StructuredAIResponse } from "../../../lib/structuredAIService";

interface AssistantProps {
  open: boolean;
  onClose: () => void;
  isLibraryOpen: boolean;
  selectedElement?: any;
  canvasState?: any;
  onAgenticAction?: (action: string, context: any) => void;
  initialPrompt?: string;
}

interface Message {
  id: string;
  sender: "user" | "ai";
  message: string;
  timestamp: string;
  model?: string;
  structuredResponse?: StructuredAIResponse['structuredResponse'];
  thinkingSteps?: Array<{
    id: string;
    title: string;
    content: string;
    status: 'pending' | 'thinking' | 'completed';
    estimatedTime?: string;
    actualTime?: string;
    startTime?: number;
  }>;
}

const Assistant = ({
  open,
  onClose,
  isLibraryOpen,
  selectedElement,
  canvasState,
  onAgenticAction,
  initialPrompt
}: AssistantProps) => {
  const { isVoiceChatOpen, isChatFullScreen, aiContext } = useUser();
  const [model, setModel] = useState("gpt-4");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleModelChange = (value: string) => {
    setModel(value);
  };

  // Auto-send initial prompt when Assistant opens
  useEffect(() => {
    if (open && initialPrompt && initialPrompt.trim() && messages.length === 0) {
      console.log('Assistant: Auto-sending initial prompt:', initialPrompt);
      handleSendMessage(initialPrompt.trim(), model);
    }
  }, [open, initialPrompt, messages.length, model]);

  const handleSendMessage = async (message: string, selectedModel: string, useStructured?: boolean) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      message: message.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Check if this is a complex request that should use structured responses
      const isComplexRequest = useStructured || shouldUseStructuredResponse(message.trim());

      let aiResponse: AIResponse | StructuredAIResponse;

      if (isComplexRequest) {
        aiResponse = await structuredAIService.generateStructuredResponse(
          message.trim(),
          selectedModel,
          {
            selectedElement,
            canvasState,
            mode: aiContext.mode,
            prompt: message.trim()
          }
        );
      } else {
        aiResponse = await aiService.getAIResponse(
          message.trim(),
          selectedModel,
          {
            selectedElement,
            canvasState,
            mode: aiContext.mode,
            prompt: message.trim()
          }
        );
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        message: aiResponse.content,
        timestamp: aiResponse.timestamp,
        model: aiResponse.model,
        structuredResponse: 'structuredResponse' in aiResponse ? aiResponse.structuredResponse : undefined,
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI response error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        message: "Sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date().toISOString(),
        model: selectedModel,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const shouldUseStructuredResponse = (message: string): boolean => {
    const complexKeywords = [
      'generate', 'create', 'design', 'build', 'develop', 'make', 'construct',
      'ui', 'interface', 'app', 'website', 'dashboard', 'layout', 'mockup',
      'prototype', 'wireframe', 'user experience', 'user interface',
      'food delivery', 'e-commerce', 'social media', 'dashboard', 'admin panel'
    ];

    const lowerMessage = message.toLowerCase();
    return complexKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  const handleAgenticAction = (action: string, context: any) => {
    if (onAgenticAction) {
      onAgenticAction(action, context);
    }
  };

  // Clear messages when assistant is closed and reopened
  useEffect(() => {
    if (!open) {
      setMessages([]);
    }
  }, [open]);

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open && !isChatFullScreen}
      sx={{
        mr: open ? 5 : 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: "415px",
          boxSizing: "border-box",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          boxShadow: "2px 0px 5px rgba(148, 98, 98, 0.1)",
          overflowy: "hidden",
          display: "flex",
          flexDirection: "column",
          // Position the drawer below the header
          top: "70px", // Adjust this value based on your header height
          height: "calc(100vh - 85px)", // Subtract header height from full viewport height
          left: isLibraryOpen ? "400px" : "20px",
          position: "fixed", // Make sure it's positioned relative to viewport
        },
      }}
    >
      <AssistantHeader onClose={onClose} />
      {isVoiceChatOpen ? (
        <VoiceAssistant />
      ) : (
        <>
          {/* Main Content Area */}
          {aiContext.mode === 'agentic' ? (
            <AgenticAI
              onAction={handleAgenticAction}
              selectedElement={selectedElement}
              canvasState={canvasState}
            />
          ) : (
            <MessagesList
              messages={messages.map(msg => ({
                ...msg,
                thinkingSteps: msg.thinkingSteps?.filter(step => step.status === 'thinking' || step.status === 'completed').map(step => ({
                  ...step,
                  status: step.status as 'thinking' | 'completed'
                })) || []
              }))}
              isLoading={isLoading}
              showThinkingProcess={true}
              isWriting={false}
              useAgenticMode={true}
            />
          )}

          {/* Input Footer - Always visible for mode switching */}
          <InputFooter
            model={model}
            onModelChange={handleModelChange}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </>
      )}
    </Drawer>
  );
};

export default Assistant;
