import { Box, Typography, CircularProgress } from "@mui/material";
import MessageBubble from "./MessageBubble";
import StructuredMessageBubble from "./StructuredMessageBubble";
import ThinkingProcess, { ThinkingStep } from "./ThinkingProcess";
import AgenticThinkingProcess from "./AgenticThinkingProcess";
import { useUser } from "../../../context/UserContext";
import { AIResponse } from "../../../lib/aiService";
import { StructuredAIResponse } from "../../../lib/structuredAIService";

interface MessagesListProps {
  messages: Array<{
    id: string;
    sender: "user" | "ai";
    message: string;
    timestamp: string;
    model?: string;
    structuredResponse?: StructuredAIResponse['structuredResponse'];
    thinkingSteps?: ThinkingStep[];
    isAgentic?: boolean; // New prop to indicate if this should use agentic processing
  }>;
  isLoading?: boolean;
  showThinkingProcess?: boolean;
  isWriting?: boolean; // New prop to indicate if AI is writing
  useAgenticMode?: boolean; // New prop to enable agentic mode
}

const MessagesList = ({ messages, isLoading = false, showThinkingProcess = true, isWriting = false, useAgenticMode = false }: MessagesListProps) => {
  // Generate thinking content for AI responses
  const generateThinkingContent = (message: string): string => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('food delivery') || lowerMessage.includes('ui design')) {
      return 'The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking. Since they want either an image or HTML/CSS layout, I\'ll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements. This will be more interactive and detailed than a static image.';
    }

    if (lowerMessage.includes('design') || lowerMessage.includes('create') || lowerMessage.includes('build')) {
      return 'Analyzing the user\'s request to understand the scope, requirements, and desired outcome. Gathering relevant information and creating a structured approach to address the request effectively. Implementing the solution with attention to detail and best practices.';
    }

    return 'Analyzing your request and preparing an appropriate response. Understanding the context and determining the best approach to help you effectively.';
  };

  // Determine if a request should use agentic mode
  const shouldUseAgenticMode = (message: string): boolean => {
    const lowerMessage = message.toLowerCase();
    const agenticKeywords = [
      'build', 'create', 'generate', 'develop', 'make', 'construct',
      'setup', 'install', 'configure', 'implement', 'deploy',
      'component', 'app', 'website', 'dashboard', 'system',
      'full-stack', 'backend', 'frontend', 'database', 'api'
    ];

    return agenticKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  // Generate thinking steps for complex AI responses (legacy)
  const generateThinkingSteps = (message: string): ThinkingStep[] => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('food delivery') || lowerMessage.includes('ui design')) {
      return [
        {
          id: 'analyze',
          title: 'Analyzing Request',
          content: 'The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking.',
          status: 'pending',
          estimatedTime: '2 minutes'
        },
        {
          id: 'plan',
          title: 'Planning Approach',
          content: 'Since they want either an image or HTML/CSS layout, I\'ll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'select',
          title: 'Selecting Tools',
          content: 'This will be more interactive and detailed than a static image. I\'ll create responsive components with proper navigation, state management, and modern design patterns that showcase the full user journey.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'generate',
          title: 'Generating Output',
          content: 'Implementing the complete food delivery app UI with all requested features, ensuring mobile responsiveness and modern design principles.',
          status: 'pending',
          estimatedTime: '3 minutes'
        }
      ];
    }

    if (lowerMessage.includes('design') || lowerMessage.includes('create') || lowerMessage.includes('build')) {
      return [
        {
          id: 'understand',
          title: 'Understanding Requirements',
          content: 'Analyzing the user\'s request to understand the scope, requirements, and desired outcome.',
          status: 'pending',
          estimatedTime: '1 minute'
        },
        {
          id: 'research',
          title: 'Research & Planning',
          content: 'Gathering relevant information and creating a structured approach to address the request effectively.',
          status: 'pending',
          estimatedTime: '2 minutes'
        },
        {
          id: 'execute',
          title: 'Executing Solution',
          content: 'Implementing the solution with attention to detail and best practices.',
          status: 'pending',
          estimatedTime: '2 minutes'
        }
      ];
    }

    return [
      {
        id: 'process',
        title: 'Processing Request',
        content: 'Analyzing your request and preparing an appropriate response.',
        status: 'pending',
        estimatedTime: '1 minute'
      }
    ];
  };

  return (
    <Box sx={{
      height: "65%",
      py: 2,
      px: 3,
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: 2
    }}>
      {messages.length === 0 && !isLoading ? (
        <Box sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          color: "#666"
        }}>
          <Typography variant="h6" sx={{
            mb: 2,
            fontWeight: 500,
            fontFamily: "Space Grotesk, sans-serif",
            color: "#2B776E"
          }}>
            How can I help you today?
          </Typography>
          <Typography variant="body2" sx={{
            textAlign: "center",
            maxWidth: 365,
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            color: "#666"
          }}>
            Ask me anything about design thinking, product development, or get help with your canvas workflow.
          </Typography>
        </Box>
      ) : (
        <>
          {messages.map((msg) => (
            <Box key={msg.id} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {/* Show thinking process for AI messages */}
              {msg.sender === 'ai' && showThinkingProcess && !msg.structuredResponse && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  {useAgenticMode && shouldUseAgenticMode(msg.message) ? (
                    <AgenticThinkingProcess
                      userRequest={msg.message}
                      onComplete={(summary) => console.log('Agentic task completed:', summary)}
                      autoStart={true}
                      showProgress={true}
                    />
                  ) : (
                    <ThinkingProcess
                      content={generateThinkingContent(msg.message)}
                      autoStart={true}
                      showProgress={true}
                      autoComplete={true}
                      thinkingState="completed"
                      estimatedTime="2 minutes"
                    />
                  )}
                </Box>
              )}

              {/* Show the actual message */}
              {msg.structuredResponse ? (
                <StructuredMessageBubble
                  sender={msg.sender}
                  message={msg.message}
                  model={msg.model}
                  timestamp={msg.timestamp}
                  structuredResponse={msg.structuredResponse}
                />
              ) : (
                <MessageBubble
                  sender={msg.sender}
                  message={msg.message}
                  model={msg.model}
                  timestamp={msg.timestamp}
                />
              )}
            </Box>
          ))}
          {isLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
              {useAgenticMode && messages.length > 0 && shouldUseAgenticMode(messages[messages.length - 1]?.message || '') ? (
                <AgenticThinkingProcess
                  userRequest={messages[messages.length - 1]?.message || 'Processing request...'}
                  onComplete={(summary) => console.log('Agentic task completed:', summary)}
                  autoStart={true}
                  showProgress={true}
                />
              ) : (
                <ThinkingProcess
                  content="Understanding your request and determining the best approach to help you. Generating a comprehensive response based on your requirements. Preparing the final response with all necessary details."
                  autoStart={true}
                  showProgress={true}
                  autoComplete={false}
                  thinkingState={isWriting ? 'writing' : 'thinking'}
                  estimatedTime="2 minutes"
                />
              )}
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default MessagesList;