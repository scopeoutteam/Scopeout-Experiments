import { Avatar, Box, IconButton, InputBase, Typography, Paper, Chip } from "@mui/material";
import { Add, Send } from "@mui/icons-material";
import React, { useEffect, useState, useRef } from "react";
import { useUser } from "../../context/UserContext";
import OpenAIService from "../../services/OpenAIService";
import { ekoAIService } from "../../services/EkoAIService";

interface BeforeAssistantProps {
  isAssistantOpen: boolean;
  isLiabraryOpen: boolean;
  selectedElement?: any;
  onPromptSubmit?: (prompt: string, mode: 'ask' | 'agentic') => void;
  onGenerateWorkflow?: (prompt: string, plan: any) => void;
  onGenerateProgressiveWorkflow?: (prompt: string) => void;
  onComprehensiveWorkflow?: (prompt: string) => void;
}

const BeforeAssistant = ({ isAssistantOpen, isLiabraryOpen, onPromptSubmit, onGenerateWorkflow, onGenerateProgressiveWorkflow, onComprehensiveWorkflow }: BeforeAssistantProps) => {
  useEffect(() => {
    console.log("BeforeAssistant", isAssistantOpen, isLiabraryOpen)
  }, [isAssistantOpen, isLiabraryOpen])

  const { aiContext } = useUser();
  const [prompt, setPrompt] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showGradient, setShowGradient] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const examplePrompts = [
    "Design a user onboarding flow for a fintech app",
    "Create a customer journey map for e-commerce",
    "Plan a product launch strategy",
    "Analyze competitor features and pricing",
    "Design a mobile app wireframe",
    "Create a service blueprint for customer support"
  ];

  const handleExampleClick = async (example: string) => {
    setPrompt(example);
    setIsExpanded(true);
    await handleWorkflowGeneration(example);
  };

  const handleWorkflowGeneration = async (promptText: string) => {
    setIsProcessing(true);
    try {
      // Use comprehensive workflow if available (new system)
      if (onComprehensiveWorkflow) {
        console.log('Using comprehensive workflow system');
        await onComprehensiveWorkflow(promptText);
      } else if (onGenerateProgressiveWorkflow) {
        console.log('Using progressive workflow generation');
        await onGenerateProgressiveWorkflow(promptText);
      } else if (onGenerateWorkflow) {
        console.log('Using legacy workflow generation');
        // Classify intent and generate workflow plan
        const intentResult = await OpenAIService.classifyIntent(promptText);
        const plan = await OpenAIService.generateWorkflowPlan(promptText, intentResult.intent);
        
        // Call the workflow generation handler
        onGenerateWorkflow(promptText, {
          intent: intentResult.intent,
          confidence: intentResult.confidence,
          steps: plan.steps,
          reasoning: plan.reasoning
        });
      }
      
      setPrompt('');
      setIsExpanded(false);
    } catch (error) {
      console.error('Error generating workflow:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePromptSubmit = async () => {
    console.log('BeforeAssistant handlePromptSubmit called:', {
      prompt: prompt.trim(),
      onPromptSubmit: !!onPromptSubmit,
      onGenerateWorkflow: !!onGenerateWorkflow,
      onGenerateProgressiveWorkflow: !!onGenerateProgressiveWorkflow,
      aiContextMode: aiContext.mode,
      aiContext: aiContext
    });

    if (prompt.trim()) {
      // Prefer progressive workflow generation for complex tasks
      if (onGenerateProgressiveWorkflow) {
        console.log('Using progressive workflow generation for prompt');
        await handleWorkflowGeneration(prompt.trim());
      } else if (onGenerateWorkflow) {
        // Use workflow generation for agentic mode
        await handleWorkflowGeneration(prompt.trim());
      } else if (onPromptSubmit) {
        // Fallback to original prompt submission
        onPromptSubmit(prompt.trim(), aiContext.mode);
        setPrompt('');
        setIsExpanded(false);
      }
    } else {
      console.warn('BeforeAssistant: Missing prompt');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handlePromptSubmit();
    }
  };

  const handleInputClick = () => {
    setIsExpanded(true);
    setShowSuggestions(true);
  };

  const handleHideSuggestions = () => {
    setShowSuggestions(false);
  };

  // Handle gradient appearance after expansion animation completes
  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => {
        setShowGradient(true);
      }, 300); // Match the transition duration (0.3s)

      return () => clearTimeout(timer);
    } else {
      setShowGradient(false);
    }
  }, [isExpanded]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle Escape to collapse
    if (e.key === 'Escape') {
      setIsExpanded(false);
    }
  };

  // Global keyboard listener for Cmd+K
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      // Handle Cmd+K shortcut
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsExpanded(true);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);

    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  // Handle click outside to collapse
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (isExpanded) {
          setIsExpanded(false);
        }
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded]);

  // Handle focus loss to collapse
  useEffect(() => {
    const handleFocusOut = (event: FocusEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.relatedTarget as Node)) {
        if (isExpanded) {
          setIsExpanded(false);
        }
      }
    };

    if (isExpanded && containerRef.current) {
      containerRef.current.addEventListener('focusout', handleFocusOut);
    }

    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('focusout', handleFocusOut);
      }
    };
  }, [isExpanded]);

  return (
    <Box
      ref={containerRef}
      sx={{
        position: "absolute",
        bottom: 16,
        left: isAssistantOpen && isLiabraryOpen ? "85%" : "50%",
        transform: "translateX(-50%)",
        zIndex: 10,
        width: isExpanded ? "600px" : "400px",
        maxWidth: "90vw",
        height: isExpanded ? "auto" : "56px",
        maxHeight: "80vh",
        borderRadius: isExpanded ? "20px" : "8px",
        background: showGradient ? "linear-gradient(135deg, #4cd2c7 0%, #5c6ac4 100%)" : "transparent",
        padding: showGradient ? "2px" : "0",
        display: "flex",
        alignItems: "center",
        transition: "all 0.3s ease",
        cursor: isExpanded ? "default" : "pointer",
      }}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <Box
        sx={{
          width: isExpanded ? "100%" : "300px",
          height: isExpanded ? "auto" : "100%",
          borderRadius: isExpanded ? "20px" : "8px",
          backgroundColor: "#ffffff",
          display: "flex",
          flexDirection: isExpanded ? "column" : "row",
          padding: isExpanded ? "16px" : "12px 16px",
          alignItems: isExpanded ? "stretch" : "center",
          justifyContent: isExpanded ? "flex-start" : "space-between",
          boxShadow: isExpanded ? "0 4px 20px rgba(0, 0, 0, 0.15)" : '0 2px 8px rgba(0, 0, 0, 0.1)',
          border: "none",
          transition: "all 0.3s ease",
          overflow: isExpanded ? "hidden" : "visible",
        }}
        onClick={!isExpanded ? handleInputClick : undefined}
      >
        {isExpanded ? (
          <>
            {/* Example Prompts */}
            {showSuggestions && (
              <Paper
                sx={{
                  mb: 2,
                  p: 2,
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '12px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Try these examples:
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {examplePrompts.map((example, index) => (
                    <Chip
                      key={index}
                      label={example}
                      onClick={() => handleExampleClick(example)}
                      sx={{
                        justifyContent: 'flex-start',
                        height: 'auto',
                        padding: '8px 12px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '8px',
                        fontSize: '14px',
                        '&:hover': {
                          backgroundColor: '#e0e0e0',
                        },
                      }}
                    />
                  ))}
                </Box>
              </Paper>
            )}

            {/* Top section with Agentic label and plus icon */}
            <Box sx={{ width: "100%", display: "flex", justifyContent: "flex-start", alignItems: "center", height: "40px", gap: 1, mb: 0.5 }}>
              <IconButton sx={{ p: 0.5, height: "28px", width: "28px", minWidth: "28px" }}>
                <Add sx={{ color: "#000000", fontSize: "18px" }} />
              </IconButton>
              <Typography sx={{
                fontWeight: 600,
                color: "#000000",
                fontSize: "16px",
                fontFamily: "space grotesk"
              }}>
                Agentic
              </Typography>
            </Box>

            {/* Input section */}
            <Box sx={{ display: "flex", alignItems: "center", width: "100%", mt: 1 }}>
              <InputBase
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (e.target.value.trim()) {
                    setShowSuggestions(false);
                  }
                }}
                onKeyPress={handleKeyPress}
                placeholder="Enter or ask your query..."
                autoFocus
                disabled={isProcessing}
                sx={{
                  width: "calc(100% - 60px)",
                  fontSize: "16px",
                  pl: 1,
                  '& input': {
                    '&::placeholder': {
                      color: '#9ca3af',
                      opacity: 1,
                      fontSize: "16px"
                    }
                  }
                }}
              />
              <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", ml: 1 }}>
                {/* Send button */}
                <IconButton
                  onClick={handlePromptSubmit}
                  disabled={!prompt.trim() || isProcessing}
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    backgroundColor: "#121212",
                    color: "#fff",
                    '&:hover': {
                      backgroundColor: "#333",
                    },
                    '&:disabled': {
                      backgroundColor: "#ccc",
                    },
                  }}
                >
                  <Send sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            </Box>
          </>
        ) : (
          <>
            {/* Collapsed state - pixel perfect match to first image */}
            <Typography sx={{
              background: "linear-gradient(135deg,rgb(1, 1, 1) 0%, #718096 40%,rgb(206, 216, 230) 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontSize: "16px",
              flex: 1,
              fontWeight: 500,
              fontFamily: "space grotesk",
              lineHeight: "1.5"
            }}>
              How can I help?
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Typography sx={{
                fontSize: "16px",
                color: "#000000",
                fontFamily: "space grotesk",
                fontWeight: 500,
                letterSpacing: "0.025em",
                padding: "2px 6px",
              }}>
                ⌘ K
              </Typography>
            </Box>
          </>
        )}
      </Box>
    </Box >
  );
};

export default BeforeAssistant;
