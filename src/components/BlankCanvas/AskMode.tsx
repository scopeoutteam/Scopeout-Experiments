import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  Avatar,
  Chip,
  Paper,
  InputBase,
} from '@mui/material';
import {
  Visibility,
  Fullscreen,
  Close,
  MoreVert,
  Add,
  KeyboardArrowDown,
  Send,
  TrendingUp,
  Download,
  UploadFile,
  Link as LinkIcon,
  Hub,
} from '@mui/icons-material';
import { Handle, Position } from '@xyflow/react';
import OpenAIService from '../../services/OpenAIService';
import { ekoAIService } from '../../services/EkoAIService';

interface AskModeData {
  id: string;
  title: string;
  mode?: 'ask' | 'agentic';
  onDelete: (id: string) => void;
  onTitleChange?: (title: string) => void;
  stepDescription?: string;
  stepIntent?: string;
  originalPrompt?: string;
  designMethod?: string;
  framework?: string;
  previousNodeContext?: string;
  workflowStage?: number;
  totalStages?: number;
  isFirstNode?: boolean;
  isLastNode?: boolean;
  conversationState?: 'initial' | 'questioning' | 'analyzing' | 'concluding';
  keyQuestions?: string[];
  nextStepHints?: string[];
  isProgressiveWorkflow?: boolean;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  source?: string;
  action?: string;
}

interface AskModeProps {
  id: string;
  data: AskModeData;
  selected?: boolean;
  isHovered?: boolean;
  isClicked?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  onFloatingElementMouseEnter?: () => void;
  onFloatingElementMouseLeave?: () => void;
  onGenerateProgressiveWorkflow?: (prompt: string) => void;
  onCreateNextNode?: (nodeType: 'canvas' | 'agentic' | 'tldraw', prompt: string, sourceNodeId?: string, options?: { forceAgenticMode?: boolean }) => void;
}

const AskMode: React.FC<AskModeProps> = ({
  id,
  data,
  selected = false,
  isHovered = false,
  isClicked = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
  onFloatingElementMouseEnter,
  onFloatingElementMouseLeave,
  onGenerateProgressiveWorkflow,
  onCreateNextNode: propOnCreateNextNode,
}) => {
  console.log('AskMode render:', { id, selected, isHovered, isClicked });
  
  // Get onCreateNextNode from props or data
  const onCreateNextNode = propOnCreateNextNode || data.onCreateNextNode;
  
  console.log('AskMode onCreateNextNode check:', {
    propOnCreateNextNode: !!propOnCreateNextNode,
    dataOnCreateNextNode: !!data.onCreateNextNode,
    finalOnCreateNextNode: !!onCreateNextNode,
    dataKeys: Object.keys(data),
    dataOnCreateNextNodeType: typeof data.onCreateNextNode
  });
  const [title, setTitle] = useState(data.title || 'Untitled');
  const [query, setQuery] = useState('');
  const [isChatMode, setIsChatMode] = useState(true); // Start in chat mode
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isCanvasAction, setIsCanvasAction] = useState(false);
  const [conversationState, setConversationState] = useState<'initial' | 'questioning' | 'analyzing' | 'concluding'>('initial');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hasTriggeredExecution, setHasTriggeredExecution] = useState(false);
  const mode = data.mode || 'ask';

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Ensure input field is always focusable
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      // Focus the input field after AI response
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  }, [isLoading, chatHistory]);

  // Focus input when component mounts or when chat mode is enabled
  useEffect(() => {
    if (isChatMode && inputRef.current) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 200);
    }
  }, [isChatMode]);

  // Debug: Log when component mounts
  useEffect(() => {
    console.log('AskMode component mounted, inputRef:', inputRef.current);
    console.log('Chat mode:', isChatMode);
    console.log('Query state:', query);
    console.log('AskMode data:', data);
    console.log('Key questions:', data.keyQuestions);
    console.log('Is progressive workflow:', data.isProgressiveWorkflow);
    
    // Test input field functionality
    if (inputRef.current) {
      console.log('Input field exists, testing focus...');
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          console.log('Input field focused successfully');
        }
      }, 1000);
    } else {
      console.log('Input field ref is null');
    }
  }, []);

  // Test input functionality periodically
  useEffect(() => {
    const testInterval = setInterval(() => {
      if (inputRef.current && !document.activeElement?.isEqualNode(inputRef.current)) {
        console.log('Input field exists but not focused');
      }
    }, 5000);

    return () => clearInterval(testInterval);
  }, []);

  // Auto-initialize the first node with the original prompt
  useEffect(() => {
    if (!hasInitialized && data.originalPrompt && data.title === 'Intent Analysis & Problem Breakdown') {
      setHasInitialized(true);
      handleInitialPrompt(data.originalPrompt);
    }
  }, [hasInitialized, data.originalPrompt, data.title]);

  // Initialize progressive workflow conversation
  useEffect(() => {
    if (!hasInitialized && data.isProgressiveWorkflow) {
      setHasInitialized(true);
      
      // Check if we have enough context to skip questions
      if (!data.keyQuestions || data.keyQuestions.length === 0) {
        // No questions needed - proceed directly to execution
        setConversationState('analyzing');
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          type: 'ai',
          content: `Great! I'll create that for you right away. Let me use AI and canvas tools to build exactly what you need.`,
          timestamp: new Date(),
          source: 'Progressive Workflow',
        };
        setChatHistory(prev => [...prev, aiMessage]);
        console.log('Skipping questions - proceeding directly to execution');
        
        // Immediately trigger the next node creation
        if (onCreateNextNode) {
          setTimeout(() => {
            const executionPrompt = `Create ${data.originalPrompt || data.title}`;
            console.log('Creating blankNode for execution:', executionPrompt);
            onCreateNextNode('blankNode', executionPrompt, id);
          }, 1500); // Reduced wait time for faster execution
        }
      } else {
        // Ask the first question
        setConversationState('questioning');
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          type: 'ai',
          content: `Great! I'm here to help you with ${data.title}. Let me ask you a quick question to ensure I create exactly what you need.\n\n${data.keyQuestions[0]}`,
          timestamp: new Date(),
          source: 'Progressive Workflow',
        };
        
        setChatHistory(prev => [...prev, aiMessage]);
        console.log('Initialized progressive workflow conversation with first question:', data.keyQuestions[0]);
      }
    }
  }, [data.isProgressiveWorkflow, data.keyQuestions, data.title, hasInitialized, onCreateNextNode, id, data.originalPrompt]);

  // Generate progressive questions based on node purpose and context
  const generateProgressiveQuestions = (nodeTitle: string, previousContext?: string): string[] => {
    const questions: { [key: string]: string[] } = {
      'Intent Analysis & Problem Breakdown': [
        "What specific problem are you trying to solve?",
        "Who is your target audience for this solution?",
        "What constraints or limitations should we consider?",
        "What would success look like for this project?"
      ],
      'Market Research & Demographic Analysis': [
        "What market segment are you focusing on?",
        "What are the key demographics of your target users?",
        "What competitive landscape should we analyze?",
        "What market trends are relevant to your solution?"
      ],
      'Customer Journey Mapping': [
        "What is the typical user's entry point to your solution?",
        "What are the main touchpoints in the user journey?",
        "Where do users typically encounter friction?",
        "What emotions do users experience at each stage?"
      ],
      'Persona Validation & Feedback': [
        "What assumptions about your users need validation?",
        "How will you gather user feedback?",
        "What specific behaviors are you looking to validate?",
        "What metrics will indicate successful validation?"
      ]
    };

    return questions[nodeTitle] || [
      "What specific aspect would you like to explore?",
      "What information do you need to move forward?",
      "What challenges are you facing?",
      "How can I help you achieve your goal?"
    ];
  };

  // Detect if the query is requesting canvas actions
  const detectCanvasAction = (query: string): boolean => {
    const canvasActionKeywords = [
      'create', 'add', 'make', 'build', 'draw', 'design', 'upload', 'download',
      'click', 'select', 'move', 'resize', 'connect', 'link', 'group', 'ungroup',
      'copy', 'paste', 'cut', 'delete', 'remove', 'zoom', 'pan', 'navigate',
      'open', 'close', 'save', 'export', 'import', 'generate', 'automate'
    ];
    
    const queryLower = query.toLowerCase();
    return canvasActionKeywords.some(keyword => queryLower.includes(keyword));
  };

  // Handle canvas actions using Eko AI
  const handleCanvasAction = async (query: string) => {
    try {
      setIsCanvasAction(true);
      
      // Initialize Eko AI if not already done
      await ekoAIService.initialize(import.meta.env.VITE_CLAUDE_API_KEY);
      
      // Execute canvas action
      const result = await ekoAIService.performCanvasAutomation(query);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: result.success 
          ? `✅ Canvas Action Completed!\n\n${result.result}\n\nActions taken: ${result.actions?.join(', ') || 'Various canvas interactions'}`
          : `❌ Canvas Action Failed: ${result.error}`,
        timestamp: new Date(),
        source: 'Canvas Assistant',
      };

      setChatHistory(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Canvas action error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'Sorry, I encountered an error while performing the canvas action. Please try again.',
        timestamp: new Date(),
        source: 'Canvas Assistant',
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsCanvasAction(false);
    }
  };

  const handleInitialPrompt = async (prompt: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: prompt,
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Generate progressive questions for this node
      const questions = generateProgressiveQuestions(data.title);
      const firstQuestion = questions[0];
      
      // Enhanced AI response with progressive questioning
      const designContext = data.designMethod && data.framework 
        ? `\n\nDESIGN CONTEXT:
- Design Method: ${data.designMethod}
- Framework: ${data.framework}
- Step Intent: ${data.stepIntent || 'General'}
- Step Description: ${data.stepDescription || 'No specific description'}

Use these design methods and frameworks to guide your response and recommendations.`
        : '';

      const contextPrompt = `You are an expert design thinking facilitator conducting a ${data.title} session. Your role is to:

1. ANALYZE: Break down the user's request and understand the core problem
2. ENGAGE: Ask ONE focused question at a time to gather information progressively
3. BUILD: Use previous answers to inform next questions
4. GUIDE: Provide clear next steps and recommendations

${designContext}

Original user request: "${prompt}"

IMPORTANT: Start with just ONE focused question to begin our conversation. Don't dump all information at once. Be conversational and human-like. Ask: "${firstQuestion}"`;

      const aiResponse = await OpenAIService.generateAIResponse(prompt, contextPrompt);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        source: mode === 'ask' ? 'Thinking Assistant' : 'Data Assistant',
      };

      setChatHistory(prev => [...prev, aiMessage]);
      setConversationState('questioning');
    } catch (error) {
      console.error('Error generating initial AI response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'I\'m ready to help you analyze this problem. Please tell me more about what you\'d like to accomplish.',
        timestamp: new Date(),
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendQuery = async () => {
    if (!query.trim()) {
      console.log('Query is empty, not sending');
      return;
    }
    
    console.log('=== handleSendQuery called ===');
    console.log('Query:', query);
    console.log('Current state:', { isLoading, chatHistory: chatHistory.length, isChatMode });

    // Check if this is a workflow creation request
    const workflowKeywords = [
      'create', 'build', 'design', 'make', 'develop', 'plan', 'generate',
      'persona', 'user research', 'market research', 'analysis', 'strategy',
      'workflow', 'process', 'methodology', 'framework', 'template'
    ];
    const isWorkflowRequest = workflowKeywords.some(keyword => 
      query.toLowerCase().includes(keyword.toLowerCase())
    );

    console.log('Is workflow request:', isWorkflowRequest);
    console.log('Has onGenerateProgressiveWorkflow:', !!onGenerateProgressiveWorkflow);

    // If this is a workflow creation request and we have the handler, use progressive workflow generation
    if (isWorkflowRequest && onGenerateProgressiveWorkflow) {
      console.log('Triggering progressive workflow generation for:', query);
      try {
        await onGenerateProgressiveWorkflow(query);
        
        // Add a message to chat history indicating workflow was created
        const workflowMessage: ChatMessage = {
          id: Date.now().toString(),
          type: 'ai',
          content: `I've started creating a workflow for "${query}". Let me ask you some questions to understand your specific needs better.`,
          timestamp: new Date(),
          source: 'Workflow Generator',
        };
        
        setChatHistory(prev => [...prev, workflowMessage]);
        setQuery('');
        return;
      } catch (error) {
        console.error('Error generating progressive workflow:', error);
        // Fall through to normal chat handling
      }
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    setQuery('');
    setIsLoading(true);

    // Check if this is a canvas action request
    const isCanvasActionRequest = detectCanvasAction(query);
    if (isCanvasActionRequest) {
      await handleCanvasAction(query);
      return;
    }

    try {
      // Enhanced AI response based on mode and design context
      const designContext = data.designMethod && data.framework 
        ? `\n\nDESIGN CONTEXT:
- Design Method: ${data.designMethod}
- Framework: ${data.framework}
- Step Intent: ${data.stepIntent || 'General'}
- Step Description: ${data.stepDescription || 'No specific description'}

Use these design methods and frameworks to guide your response and recommendations.`
        : '';

      // Progressive conversation logic - use actual keyQuestions if available
      const questions = data.keyQuestions && data.keyQuestions.length > 0 
        ? data.keyQuestions 
        : generateProgressiveQuestions(data.title, data.previousNodeContext);
      const nextQuestionIndex = currentQuestionIndex + 1;
      const hasMoreQuestions = nextQuestionIndex < questions.length;
      
      // Limit questions to maximum 2-3
      const maxQuestions = 1; // Limit questions to maximum 1 - be more action-oriented
      const shouldAskMoreQuestions = hasMoreQuestions && currentQuestionIndex < maxQuestions;
      
      console.log('Using questions for conversation:', questions);
      console.log('Current question index:', currentQuestionIndex);
      console.log('Has more questions:', hasMoreQuestions);
      console.log('Should ask more questions:', shouldAskMoreQuestions);
      console.log('Max questions limit:', maxQuestions);
      
      const contextPrompt = mode === 'ask' 
        ? `You are an efficient assistant conducting a ${data.title} session. Your role is to:
          1. GATHER MINIMAL CONTEXT: Ask only essential questions (max 2-3 total)
          2. EXECUTE QUICKLY: Once you have enough context, proceed to action
          3. BE ACTION-ORIENTED: Focus on creating solutions, not endless questioning
          4. USE AI TOOLS: For persona creation, use agentic AI + canvas tools
          
          Current conversation state: ${conversationState}
          Questions answered: ${currentQuestionIndex}/${Math.min(questions.length, 2)}
          Max questions allowed: 2
          Previous context: ${chatHistory.slice(-2).map(m => `${m.type}: ${m.content}`).join('; ')}${designContext}
          
          ${conversationState === 'questioning' && shouldAskMoreQuestions 
            ? `Ask the next question: "${questions[nextQuestionIndex]}"`
            : conversationState === 'questioning' && !shouldAskMoreQuestions
            ? `You have enough context! Now EXECUTE the action. For persona creation: Use agentic AI to create the persona with canvas tools. Be specific about what you're creating and how.`
            : 'Continue the conversation naturally based on the user\'s response.'
          }
          
          IMPORTANT: 
          - Ask maximum 2 questions only
          - After 2 questions, EXECUTE the requested action
          - For persona creation: Create the actual persona using AI tools
          - Be action-oriented, not question-heavy`
        : `You are a data fetching and execution assistant in a workflow. Your role is to:
          1. FETCH DATA: Research information and gather insights
          2. EXECUTE: Perform specific tasks and operations
          3. ANALYZE: Process data and extract key findings
          
          Previous context: ${chatHistory.slice(-2).map(m => `${m.type}: ${m.content}`).join('; ')}${designContext}
          
          Respond with actionable insights and suggest concrete next steps.`;

      console.log('Calling OpenAIService.generateAIResponse...');
      const aiResponse = await OpenAIService.generateAIResponse(query, contextPrompt);
      console.log('AI Response received:', aiResponse);

      // Determine if AI suggests an action or next step
      let suggestedAction = '';
      let nextStep = '';
      
      if (aiResponse.toLowerCase().includes('canvas') || aiResponse.toLowerCase().includes('visualize')) {
        suggestedAction = 'canvas';
        nextStep = 'Ready to execute on canvas';
      } else if (aiResponse.toLowerCase().includes('research') || aiResponse.toLowerCase().includes('data')) {
        suggestedAction = 'research';
        nextStep = 'Gathering data and insights';
      } else if (aiResponse.toLowerCase().includes('plan') || aiResponse.toLowerCase().includes('strategy')) {
        suggestedAction = 'plan';
        nextStep = 'Creating detailed execution plan';
      }

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        source: mode === 'ask' ? 'Thinking Assistant' : 'Data Assistant',
        action: suggestedAction,
      };
      
      setChatHistory(prev => [...prev, aiMessage]);
      
      // Increment question index for progressive workflow
      if (data.isProgressiveWorkflow && conversationState === 'questioning') {
        setCurrentQuestionIndex(prev => prev + 1);
        console.log('Incremented question index to:', currentQuestionIndex + 1);
      }

      // Check if we should automatically create the next node after questions are completed
      // After incrementing, check if we've reached the max questions
      const updatedQuestionIndex = currentQuestionIndex + (data.isProgressiveWorkflow && conversationState === 'questioning' ? 1 : 0);
      const isQuestionsCompleted = data.isProgressiveWorkflow && conversationState === 'questioning' && 
          (!shouldAskMoreQuestions || updatedQuestionIndex >= maxQuestions);
      
      // Fallback: If we have enough conversation history, trigger execution
      const hasEnoughContext = chatHistory.length >= 4; // At least 2 exchanges
      
      console.log('Question completion check:', {
        isProgressiveWorkflow: data.isProgressiveWorkflow,
        conversationState,
        shouldAskMoreQuestions,
        currentQuestionIndex,
        updatedQuestionIndex,
        maxQuestions,
        isQuestionsCompleted,
        hasEnoughContext,
        chatHistoryLength: chatHistory.length
      });
      
      if (isQuestionsCompleted || hasEnoughContext) {
        console.log('Questions completed or enough context gathered, creating next node automatically');
        console.log('isQuestionsCompleted:', isQuestionsCompleted, 'hasEnoughContext:', hasEnoughContext);
        console.log('chatHistory length:', chatHistory.length);
        
        // Prevent multiple executions
        if (hasTriggeredExecution) {
          console.log('Execution already triggered for this node, skipping...');
          return;
        }
        
        // Mark execution as triggered
        setHasTriggeredExecution(true);
        
        // Automatically create the next node for execution
        if (onCreateNextNode) {
          console.log('✅ onCreateNextNode callback is available, calling it...');
          // Add delay to ensure user response is properly added to chat history
          setTimeout(() => {
            // Use the original prompt instead of the title
            const originalPrompt = data.originalPrompt || data.title || 'task';
            
            // Build execution context from user responses only
            const userResponses = chatHistory
              .filter(m => m.type === 'user')
              .map(m => m.content)
              .join('; ');
            
            console.log('Chat history for execution:', chatHistory);
            console.log('User responses extracted:', userResponses);
            
            // Create execution prompt with original intent and user context
            const executionPrompt = userResponses 
              ? `${originalPrompt}. Additional context: ${userResponses}. Execute this task now with the provided context.`
              : `${originalPrompt}. Execute this task now.`;
            
            console.log('Creating next node with execution prompt:', executionPrompt);
            console.log('Original prompt:', originalPrompt);
            console.log('User responses:', userResponses);
            
            try {
              // Force agentic mode by passing a special flag
              onCreateNextNode('blankNode', executionPrompt, id, { forceAgenticMode: true });
              console.log('✅ onCreateNextNode called successfully');
            } catch (error) {
              console.error('❌ Error calling onCreateNextNode:', error);
            }
          }, 3000); // Wait 3 seconds to ensure user response is properly added to chat history
        } else {
          console.log('❌ onCreateNextNode callback not available');
          console.log('Available data keys:', Object.keys(data));
          console.log('Data object:', data);
        }
      }

      // If AI suggests canvas execution, trigger canvas mode
      if (suggestedAction === 'canvas') {
        setTimeout(() => {
          const canvasMessage: ChatMessage = {
            id: (Date.now() + 2).toString(),
            type: 'ai',
            content: `🎨 **Canvas Mode Activated**\n\nI'm now ready to execute the plan visually. The canvas will help us:\n- Visualize the concepts\n- Create diagrams and flows\n- Build interactive prototypes\n- Document the solution\n\nLet's start creating!`,
            timestamp: new Date(),
            source: 'Canvas Assistant',
            action: 'canvas-ready',
          };
          setChatHistory(prev => [...prev, canvasMessage]);
        }, 1000);
      }
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      // Fallback response
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
        source: 'AI Assistant',
      };
      
      setChatHistory(prev => [...prev, aiMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendQuery();
    }
  };

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = event.target.value;
    setTitle(newTitle);
    if (data.onTitleChange) {
      data.onTitleChange(newTitle);
    }
  };

  const handleActionClick = async (action: string) => {
    setIsChatMode(true);
    setIsLoading(true);

    try {
      // Execute the agentic action
      const result = await OpenAIService.executeAgenticAction(action, `User clicked ${action} button`);
      
      const actionMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'ai',
        content: result.message,
        timestamp: new Date(),
        source: 'Scopeout AI',
        action: action,
      };
      
      setChatHistory(prev => [...prev, actionMessage]);
    } catch (error) {
      console.error('Error executing action:', error);
      
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'ai',
        content: `I encountered an error while executing the ${action} action. Please try again or provide more specific details.`,
        timestamp: new Date(),
        source: 'Scopeout AI',
        action: action,
      };
      
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };


  // Render chatbot interface (always shows as chatbot)
  return (
    <Box
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      sx={{
        width: 400,
        height: 500,
        backgroundColor: '#fff',
        borderRadius: '12px',
        border: selected ? '2px solid #1976d2' : '1px solid #20b2aa',
        boxShadow: selected 
          ? '0 4px 20px rgba(25, 118, 210, 0.3)' 
          : '0 2px 8px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        position: 'relative',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
        },
      }}
    >
      {/* Connection Handles */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#1976d2', width: 8, height: 8 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#1976d2', width: 8, height: 8 }}
      />
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#1976d2', width: 8, height: 8 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#1976d2', width: 8, height: 8 }}
      />

      {/* Floating Action Icons */}
      <Box
        data-floating-element="true"
        onMouseEnter={onFloatingElementMouseEnter}
        onMouseLeave={onFloatingElementMouseLeave}
        sx={{
          position: 'absolute',
          top: -50,
          right: 0,
          display: 'flex',
          gap: 0.5,
          zIndex: 10,
        }}
      >
        <IconButton
          size="small"
          sx={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            width: 24,
            height: 24,
            '&:hover': { backgroundColor: '#f5f5f5' },
          }}
        >
          <Visibility sx={{ fontSize: 14 }} />
        </IconButton>
        <IconButton
          size="small"
          sx={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            width: 24,
            height: 24,
            '&:hover': { backgroundColor: '#f5f5f5' },
          }}
        >
          <Fullscreen sx={{ fontSize: 14 }} />
        </IconButton>
        <IconButton
          size="small"
          sx={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            width: 24,
            height: 24,
            '&:hover': { backgroundColor: '#f5f5f5' },
          }}
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete(id);
          }}
        >
          <Close sx={{ fontSize: 14 }} />
        </IconButton>
      </Box>

      {/* Menu Button */}
      <Box
        sx={{
          position: 'absolute',
          top: -80,
          right: 0,
          zIndex: 10,
        }}
      >
        <IconButton
          size="small"
          sx={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            width: 32,
            height: 32,
            borderRadius: '8px',
            '&:hover': { backgroundColor: '#f5f5f5' },
          }}
        >
          <MoreVert sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      {/* Header */}
      <Box
        sx={{
          padding: '8px 12px',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px 8px 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextField
          value={title}
          onChange={handleTitleChange}
          variant="standard"
          InputProps={{
            disableUnderline: true,
            sx: {
              fontSize: '14px',
              fontWeight: 400,
              color: '#666',
              backgroundColor: 'transparent',
              fontStyle: 'italic',
              textAlign: 'center',
            },
          }}
          sx={{ width: '100%', textAlign: 'center' }}
        />
      </Box>

      {/* Design Method & Framework Info */}
      {(data.designMethod || data.framework) && (
        <Box sx={{ padding: '8px 12px', backgroundColor: '#f8f9fa', borderBottom: '1px solid #e0e0e0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography variant="caption" sx={{ fontSize: '10px', color: '#666', fontWeight: 500 }}>
              METHOD & FRAMEWORK
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {data.designMethod && (
              <Chip
                label={data.designMethod}
                size="small"
                sx={{
                  fontSize: '10px',
                  height: '20px',
                  backgroundColor: '#e3f2fd',
                  color: '#1976d2',
                }}
              />
            )}
            {data.framework && (
              <Chip
                label={data.framework}
                size="small"
                sx={{
                  fontSize: '10px',
                  height: '20px',
                  backgroundColor: '#f3e5f5',
                  color: '#7b1fa2',
                }}
              />
            )}
          </Box>
        </Box>
      )}

      {/* Chat History */}
      <Box
        sx={{
          flex: 1,
          padding: '12px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        {chatHistory.map((message) => (
          <Box key={message.id}>
            {message.type === 'user' ? (
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
                <Avatar sx={{ 
                  width: 24, 
                  height: 24, 
                  fontSize: '12px', 
                  bgcolor: '#fff', 
                  color: '#000',
                  fontWeight: 'bold',
                  border: '1px solid #20b2aa'
                }}>
                  R
                </Avatar>
                <Box
                  sx={{
                    padding: '8px 12px',
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    maxWidth: '75%',
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '14px', lineHeight: 1.4, color: '#000' }}>
                    {message.content}
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
                <Box
                  sx={{
                    padding: '8px 12px',
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    maxWidth: '75%',
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '14px', lineHeight: 1.4, color: '#000' }}>
                    {message.content}
                  </Typography>
                  {message.source && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <Typography variant="caption" sx={{ fontSize: '11px', color: '#666', fontStyle: 'italic' }}>
                        ∞ Source: {message.source}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            )}
          </Box>
        ))}
        
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Box
              sx={{
                padding: '6px 10px',
                backgroundColor: '#fff',
                borderRadius: '8px 8px 2px 8px',
                maxWidth: '75%',
                border: '1px solid #e0e0e0',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
              }}
            >
              <Typography variant="body2" sx={{ fontSize: '12px', fontStyle: 'italic', color: '#666' }}>
                {isCanvasAction 
                  ? 'Performing canvas actions...' 
                  : mode === 'ask' 
                    ? 'Thinking...' 
                    : 'Processing...'
                }
              </Typography>
            </Box>
          </Box>
        )}
        
        <div ref={chatEndRef} />
      </Box>

      {/* Action Buttons */}
      <Box sx={{ padding: '0 12px 8px', display: 'flex', gap: 1 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<TrendingUp sx={{ fontSize: 14 }} />}
          sx={{
            backgroundColor: '#fff',
            borderColor: '#ff9800',
            color: '#000',
            borderRadius: '20px',
            fontSize: '12px',
            textTransform: 'none',
            fontWeight: 500,
            padding: '6px 16px',
            minWidth: 'auto',
            '&:hover': { 
              backgroundColor: '#fff3e0',
              borderColor: '#f57c00',
            },
          }}
        >
          Improve metrics
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<Download sx={{ fontSize: 14 }} />}
          sx={{
            backgroundColor: '#fff',
            borderColor: '#ff9800',
            color: '#000',
            borderRadius: '20px',
            fontSize: '12px',
            textTransform: 'none',
            fontWeight: 500,
            padding: '6px 16px',
            minWidth: 'auto',
            '&:hover': { 
              backgroundColor: '#fff3e0',
              borderColor: '#f57c00',
            },
          }}
        >
          Download report
        </Button>
      </Box>

      {/* Input Area */}
      <Box
        sx={{
          padding: '8px 12px',
          borderTop: '1px solid #e0e0e0',
          backgroundColor: '#fafafa',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
          <IconButton 
            size="small" 
            sx={{ padding: '2px', width: 16, height: 16 }}
            onClick={(e) => {
              e.stopPropagation();
              console.log('Add button clicked');
              if (inputRef.current) {
                inputRef.current.focus();
              }
            }}
          >
            <Add sx={{ fontSize: 12, color: '#000' }} />
          </IconButton>
          <Typography variant="body2" sx={{ fontSize: '12px', color: '#000', fontWeight: 500 }}>
            Ask
          </Typography>
          <IconButton 
            size="small" 
            sx={{ padding: '2px', width: 16, height: 16 }}
            onClick={(e) => {
              e.stopPropagation();
              console.log('Test button clicked - current query:', query);
              if (inputRef.current) {
                console.log('Input ref exists, focusing...');
                inputRef.current.focus();
                inputRef.current.value = 'Test message';
                setQuery('Test message');
                console.log('Test message set, trying to send...');
                setTimeout(() => {
                  handleSendQuery();
                }, 100);
              } else {
                console.log('Input ref is null');
              }
            }}
          >
            <KeyboardArrowDown sx={{ fontSize: 12, color: '#000' }} />
          </IconButton>
        </Box>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 0.5,
            position: 'relative',
            zIndex: 1000
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (inputRef.current) {
              inputRef.current.focus();
            }
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              console.log('Input changed:', e.target.value);
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              console.log('Key pressed:', e.key);
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Enter pressed, calling handleSendQuery');
                handleSendQuery();
              }
            }}
            onClick={(e) => {
              console.log('Input clicked');
              e.stopPropagation();
            }}
            onMouseDown={(e) => {
              console.log('Input mouse down');
              e.stopPropagation();
            }}
            placeholder="Enter or ask your query..."
            style={{
              flex: 1,
              height: '32px',
              padding: '8px 12px',
              fontSize: '14px',
              backgroundColor: '#f5f5f5',
              borderRadius: '12px',
              border: '1px solid #e0e0e0',
              outline: 'none',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              cursor: 'text'
            }}
            onFocus={(e) => {
              console.log('Input focused');
              e.stopPropagation();
              e.target.style.borderColor = '#20b2aa';
              e.target.style.backgroundColor = '#fff';
            }}
            onBlur={(e) => {
              console.log('Input blurred');
              e.target.style.borderColor = '#e0e0e0';
              e.target.style.backgroundColor = '#f5f5f5';
            }}
          />
          <IconButton
            onClick={(e) => {
              console.log('Send button clicked');
              e.stopPropagation();
              e.preventDefault();
              if (query.trim()) {
                console.log('Calling handleSendQuery from button');
                handleSendQuery();
              } else {
                console.log('Query is empty, not sending');
              }
            }}
            disabled={!query.trim() || isLoading}
            sx={{
              backgroundColor: query.trim() ? '#000' : '#ccc',
              color: '#fff',
              width: 28,
              height: 28,
              borderRadius: '50%',
              '&:hover': { backgroundColor: query.trim() ? '#333' : '#ccc' },
              '&:disabled': { backgroundColor: '#ccc' },
              pointerEvents: 'auto',
              marginLeft: '8px'
            }}
          >
            <Send sx={{ fontSize: 14 }} />
          </IconButton>
        </Box>
        
        {/* Fallback test input - always visible for debugging */}
        <Box sx={{ mt: 1, p: 1, border: '1px dashed #ccc', borderRadius: 1 }}>
          <Typography variant="caption" sx={{ color: '#666', mb: 1, display: 'block' }}>
            Debug Input (Fallback):
          </Typography>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              console.log('Fallback input changed:', e.target.value);
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                console.log('Fallback input Enter pressed');
                handleSendQuery();
              }
            }}
            placeholder="Fallback input - Enter or ask your query..."
            style={{
              width: '100%',
              height: '28px',
              padding: '4px 8px',
              fontSize: '12px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              outline: 'none'
            }}
          />
          <button
            onClick={() => {
              console.log('Fallback button clicked');
              handleSendQuery();
            }}
            disabled={!query.trim()}
            style={{
              marginTop: '4px',
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: query.trim() ? '#007bff' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: query.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            Send (Fallback)
          </button>
          
          {/* Direct test button */}
          <button
            onClick={() => {
              console.log('Direct test button clicked');
              setQuery('Hello, this is a test message');
              setTimeout(() => {
                console.log('Calling handleSendQuery with test message');
                handleSendQuery();
              }, 100);
            }}
            style={{
              marginTop: '4px',
              marginLeft: '4px',
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Send
          </button>
          
          {/* Test workflow creation button */}
          <button
            onClick={() => {
              console.log('Test workflow button clicked');
              setQuery('create indian consumer persona');
              setTimeout(() => {
                console.log('Calling handleSendQuery with workflow test');
                handleSendQuery();
              }, 100);
            }}
            style={{
              marginTop: '4px',
              marginLeft: '4px',
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: '#ff6b35',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Workflow
          </button>
        </Box>
      </Box>
    </Box>
  );
};

export default AskMode;