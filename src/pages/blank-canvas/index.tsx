// BlankCanvasPage.tsx
import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { Box, CssBaseline, IconButton, CircularProgress, Typography, Alert, AlertColor, Snackbar } from "@mui/material";
import TopBar from "../../components/BlankCanvas/TopBar";
import LeftControls from "../../components/BlankCanvas/LeftControls";
import { Node, Edge } from "@xyflow/react";
import CardNode from "../../components/BlankCanvas/CardNode";
import ImageNode from "../../components/BlankCanvas/ImageNode";
import BlockLibrary from "../../components/BlankCanvas/BlockLibrary";
import CanvasArea from "../../components/BlankCanvas/CanvasArea";
import StickyNoteWrapper from "../../components/BlankCanvas/StickyNoteWrapper";
import Assistant from "../../components/BlankCanvas/Assistant/Assistant";
import InputFooter from "../../components/BlankCanvas/Assistant/InputFooter";
import { useUser } from "../../context/UserContext";
import { Close } from "@mui/icons-material";
import VoiceAssistant from "../../components/BlankCanvas/Assistant/VoiceAssistant";
import BlankNode from "../../components/BlankCanvas/BlankNode";
import BeforeAssistant from "../../components/BlankCanvas/BeforeAssistant";
import GroupNode from "../../components/BlankCanvas/GroupNode";
import AskMode from "../../components/BlankCanvas/AskMode";
import PersonaTestingAgent from "../../components/BlankCanvas/PersonaTestingAgent";
import AITestingNode from "../../components/BlankCanvas/AITestingNode";
import UserTestingNode from "../../components/BlankCanvas/UserTestingNode";
import UploadNode from "../../components/BlankCanvas/UploadNode";
import DownloadNode from "../../components/BlankCanvas/DownloadNode";
import PreviewNode from "../../components/BlankCanvas/PreviewNode";
import AIChatNode from "../../components/BlankCanvas/AIChatNode";
import CanvasNode from "../../components/BlankCanvas/CanvasNode";
import CodeNode from "../../components/BlankCanvas/CodeNode";
// TldrawPersonaCanvas removed - canvas access only through blankNode right arrow
import { orchestrator, WorkflowPlan } from "../../utils/ScopeoutOrchestrator";
import ComprehensiveOrchestrator from "../../utils/ComprehensiveOrchestrator";
import { TldrawAgentService, AgentTask } from "../../services/TldrawAgentService";
import { Editor } from '@tldraw/tldraw';
import OpenAIService from "../../services/OpenAIService";
import { useImmediateAutoSave } from "../../hooks/useImmediateAutoSave";
import { useAutoSave } from "../../hooks/useAutoSave";
import { createProject, updateProjectById, getProjectById } from "../../api/projects";
import { captureCanvasScreenshot } from "../../utils/canvasCapture";
import html2canvas from "html2canvas";
import { useSearchParams } from "react-router-dom";
import { getKeyboardModifier } from "../../utils/functions";
import { CommentSystem, Comment } from "../../components/BlankCanvas/Comments";
import TldrawSubPage from "../../components/BlankCanvas/TldrawSubPage";
import CodeIdeSubPage from "../../components/BlankCanvas/CodeIdeSubPage";
import BrowserNode from "../../components/BlankCanvas/BrowserNode";
import BrowserSubPage from "../../components/BlankCanvas/BrowserSubPage";
import AITaskRunner from "../../components/BlankCanvas/AITaskRunner";

// AI Task interface
interface AITask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'complete' | 'error' | 'skipped';
  progress: number;
  estimatedTime: string;
  startTime?: Date;
  endTime?: Date;
  error?: string;
}


// Register the custom nodes
const nodeTypes: any = {
  cardNode: CardNode,
  stickyNote: StickyNoteWrapper,
  imageNode: ImageNode,
  blankNode: BlankNode,
  groupNode: GroupNode,
  askMode: AskMode,
  personaTestingAgent: PersonaTestingAgent,
  aiTestingNode: AITestingNode,
  userTestingNode: UserTestingNode,
  uploadNode: UploadNode,
  downloadNode: DownloadNode,
  previewNode: PreviewNode,
  aiChatNode: AIChatNode,
  canvasNode: CanvasNode,
  codeNode: CodeNode,
  browserNode: BrowserNode,
  // TldrawPersonaCanvas removed - canvas access only through blankNode right arrow
};

// Generate context-specific questions based on the prompt and analysis
const generateContextSpecificQuestions = (prompt: string, analysis: any): string[] => {
  const promptLower = prompt.toLowerCase();

  // Smart analysis: What can AI find vs what user needs to provide
  const aiCanFind = [
    'Market trends and industry data',
    'Competitor analysis and benchmarking',
    'Best practices and frameworks',
    'Design templates and examples',
    'Technical specifications and standards',
    'Regulatory requirements and compliance',
    'Industry statistics and research'
  ];

  const userMustProvide = [
    'Specific business goals and objectives',
    'Target audience and demographics',
    'Budget and resource constraints',
    'Timeline and deadlines',
    'Brand guidelines and preferences',
    'Existing assets and materials',
    'Success metrics and KPIs'
  ];

  // Product launch related - focus on what user must provide
  if (promptLower.includes('product launch') || promptLower.includes('launch strategy')) {
    return [
      'What is your target timeline for this product launch? (I can research best practices)',
      'What is your primary target audience? (I can analyze market segments)',
      'What is your budget range for marketing? (I can suggest cost-effective strategies)',
      'Do you have existing brand guidelines or materials? (I can create assets if needed)'
    ];
  }

  // Marketing campaign related
  if (promptLower.includes('marketing campaign') || promptLower.includes('marketing strategy')) {
    return [
      'What is your target audience for this campaign? (I can research audience insights)',
      'What is your budget range? (I can optimize channel allocation)',
      'What channels do you want to focus on? (I can research channel effectiveness)',
      'What are your campaign goals and success metrics? (I can track performance)'
    ];
  }

  // User persona related
  if (promptLower.includes('persona') || promptLower.includes('user profile')) {
    return [
      'What type of product or service is this persona for? (I can research user behavior patterns)',
      'What is the target demographic? (I can find demographic data and insights)',
      'What are the main pain points or needs? (I can research common user problems)',
      'What is the primary use case? (I can create detailed scenarios)'
    ];
  }

  // Business strategy related
  if (promptLower.includes('business strategy') || promptLower.includes('strategy')) {
    return [
      'What is your specific business goal? (I can research strategic frameworks)',
      'What are your current challenges? (I can analyze market conditions)',
      'What is your timeline for implementation? (I can create phased approaches)',
      'What resources do you have available? (I can optimize resource allocation)'
    ];
  }

  // Design related
  if (promptLower.includes('design') || promptLower.includes('ui') || promptLower.includes('ux')) {
    return [
      'What type of design are you looking for? (I can research design trends)',
      'Who is your target audience? (I can research user preferences)',
      'Do you have existing brand guidelines? (I can create consistent designs)',
      'What is your timeline? (I can prioritize design phases)'
    ];
  }

  // Research related
  if (promptLower.includes('research') || promptLower.includes('analysis')) {
    return [
      'What specific topic do you want to research? (I can gather comprehensive data)',
      'What is the purpose of this research? (I can structure findings)',
      'Who is your target audience? (I can analyze audience data)',
      'What is your timeline? (I can prioritize research areas)'
    ];
  }

  // Generic fallback - smart analysis
  return [
    'What specific aspects are most important to you? (I can research best practices)',
    'What is your timeline? (I can create phased approaches)',
    'Do you have existing materials? (I can build upon what you have)',
    'What is your primary goal? (I can research success strategies)'
  ];
};

const BlankCanvasPage = () => {
  // Get the appropriate keyboard modifier based on OS
  const keyboardModifier = getKeyboardModifier();

  const {
    isChatFullScreen,
    isVoiceChatOpen,
    setIsChatFullScreen,
    setIsVoiceChatOpen,
    selectedElement,
    setSelectedElement,
    aiContext,
    setAiContext,
  } = useUser();
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [model, setModel] = useState("");
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');

  // Initialize Tldraw Agent Service
  const [tldrawAgent] = useState(() => new TldrawAgentService());
  const [nodes, setNodes] = useState<Node<any>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [clipboardContent, setClipboardContent] = useState<any>(null);
  const [, setEditingStickyNotes] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Comment[]>([]);
  const [triggerCommentMode, setTriggerCommentMode] = useState(false);

  // Project state management
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("Untitled");
  const [isProjectCreated, setIsProjectCreated] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(false);

  // Auto-save status (internal tracking only)
  const [, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | 'idle'>('idle');

  // Progressive workflow plan state
  const [progressiveWorkflowPlan, setProgressiveWorkflowPlan] = useState<any>(null);
  const [isEkoAIWorking, setIsEkoAIWorking] = useState(false);

  // Tldraw sub-page state
  const [showTldrawSubPage, setShowTldrawSubPage] = useState(false);
  const [tldrawNodeData, setTldrawNodeData] = useState<{ nodeId: string, nodeTitle: string, originalPrompt?: string } | null>(null);

  // Code IDE sub-page state
  const [showCodeIdeSubPage, setShowCodeIdeSubPage] = useState(false);
  const [codeNodeData, setCodeNodeData] = useState<{ nodeId: string, nodeTitle: string } | null>(null);

  // Browser sub-page state
  const [showBrowserSubPage, setShowBrowserSubPage] = useState(false);
  const [browserNodeData, setBrowserNodeData] = useState<{ nodeId: string, nodeTitle: string } | null>(null);

  // Comprehensive workflow state
  const [workflowAnalysis, setWorkflowAnalysis] = useState<any>(null);
  const [workflowProgress, setWorkflowProgress] = useState(0);
  const [isWorkflowProcessing, setIsWorkflowProcessing] = useState(false);
  const [isCreatingWorkflowNodes, setIsCreatingWorkflowNodes] = useState(false);

  // Notification state
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationSeverity, setNotificationSeverity] = useState<AlertColor>('success');

  // AI Task Runner state
  const [aiTasks, setAITasks] = useState<AITask[]>([]);
  const [isTaskRunning, setIsTaskRunning] = useState(false);
  const [isTaskPaused, setIsTaskPaused] = useState(false);
  const taskExecutionRef = useRef<{
    shouldStop: boolean;
    shouldPause: boolean;
  }>({ shouldStop: false, shouldPause: false });

  const inputRef = useRef<HTMLInputElement>(null);
  const isCreatingProjectRef = useRef(false);
  const canvasElementRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const isManualSaveRef = useRef(false);

  // Comprehensive notification handler for manual saves only
  const handleAutoSaveNotification = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    console.log('Auto-save notification:', message, severity);
    setNotificationMessage(message);
    setNotificationSeverity(severity);
    setNotificationOpen(true);
  };

  // Handler for opening Tldraw canvas
  const handleOpenTldrawCanvas = (nodeId: string, nodeTitle: string, originalPrompt?: string) => {
    console.log('🎯 handleOpenTldrawCanvas called!');
    console.log('Opening Tldraw canvas for node:', nodeId, nodeTitle, 'with prompt:', originalPrompt);
    setTldrawNodeData({ nodeId, nodeTitle, originalPrompt });
    setShowTldrawSubPage(true);
    console.log('✅ Tldraw sub-page state set to true');
  };

  // Handler for closing Tldraw canvas
  const handleCloseTldrawCanvas = () => {
    console.log('Closing Tldraw canvas');
    setShowTldrawSubPage(false);
    setTldrawNodeData(null);
  };

  // Handler for opening Code IDE
  const handleOpenCodeIDE = (nodeId: string, nodeTitle: string) => {
    console.log('Opening Code IDE for node:', nodeId, nodeTitle);
    setCodeNodeData({ nodeId, nodeTitle });
    setShowCodeIdeSubPage(true);
  };

  // Handler for closing Code IDE
  const handleCloseCodeIDE = () => {
    setShowCodeIdeSubPage(false);
    setCodeNodeData(null);
  };

  // Handler for opening Browser
  const handleOpenBrowser = (nodeId: string, nodeTitle: string) => {
    console.log('Opening Browser for node:', nodeId, nodeTitle);
    setBrowserNodeData({ nodeId, nodeTitle });
    setShowBrowserSubPage(true);
  };

  // Handler for closing Browser
  const handleCloseBrowser = () => {
    setShowBrowserSubPage(false);
    setBrowserNodeData(null);
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotificationOpen(false);
  };

  // AI Task Runner control handlers
  const handleStopTasks = () => {
    taskExecutionRef.current.shouldStop = true;
    setIsTaskRunning(false);
    setAITasks(prev => prev.map(t =>
      t.status === 'pending' ? { ...t, status: 'skipped' as const } : t
    ));
  };

  const handleSkipTask = (taskId: string) => {
    setAITasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, status: 'skipped' as const } : t
    ));
  };

  const handlePauseTasks = () => {
    taskExecutionRef.current.shouldPause = true;
    setIsTaskPaused(true);
  };

  const handleResumeTasks = () => {
    taskExecutionRef.current.shouldPause = false;
    setIsTaskPaused(false);
  };

  // Progressive task execution with LLM calls and Tldraw integration
  // Determine if a task is simple (direct canvas) or complex (agentic planning)
  const isTaskSimple = (task: any): boolean => {
    const simpleKeywords = [
      'create', 'draw', 'sketch', 'design', 'visualize', 'chart', 'diagram',
      'persona', 'user profile', 'wireframe', 'mockup', 'prototype'
    ];

    const complexKeywords = [
      'research', 'analyze', 'strategy', 'plan', 'timeline', 'roadmap',
      'market analysis', 'competitive analysis', 'user research', 'validation',
      'metrics', 'kpi', 'performance', 'optimization', 'implementation'
    ];

    const title = task.title.toLowerCase();
    const description = (task.description || '').toLowerCase();
    const text = `${title} ${description}`;

    // Check for complex keywords first
    const hasComplexKeywords = complexKeywords.some(keyword => text.includes(keyword));
    if (hasComplexKeywords) return false;

    // Check for simple keywords
    const hasSimpleKeywords = simpleKeywords.some(keyword => text.includes(keyword));
    if (hasSimpleKeywords) return true;

    // Default to complex for unknown tasks
    return false;
  };

  // Execute simple tasks directly in canvas
  const executeSimpleTaskDirectly = async (task: any, index: number) => {
    console.log(`=== Executing Simple Task Directly: ${task.title} ===`);

    // Execute Tldraw Agent for simple tasks too
    console.log(`🤖 Executing Tldraw Agent for simple task: ${task.title}`);
    const agentTask: AgentTask = {
      id: task.id || `simple_${Date.now()}`,
      title: task.title,
      description: task.description,
      type: 'visualization', // Simple tasks are typically visual
      data: task.title,
      context: `Simple task ${index + 1}`
    };

    try {
      const agentResponse = await tldrawAgent.executeTask(agentTask);
      console.log(`✅ Tldraw Agent completed for simple task: ${agentResponse.success ? 'SUCCESS' : 'FAILED'}`);
      console.log(`Agent actions executed: ${agentResponse.actions.length}`);
    } catch (error) {
      console.error(`❌ Tldraw Agent failed for simple task ${task.title}:`, error);
    }

    // Create a blankNode for simple visual tasks - canvas access only through right arrow
    const newNodeId = `simple_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}_${Math.floor(Math.random() * 10000)}`;
    const nodePosition = { x: 100 + (index * 300), y: 300 };

    const nodeData = {
      id: newNodeId,
      type: 'blankNode',
      title: task.title,
      description: task.description,
      priority: task.priority,
      estimatedTime: task.estimatedTime,
      originalPrompt: task.title, // Use title as prompt for direct execution
      canvasType: 'canvas', // Force canvas mode for AI-created nodes
      currentBlockType: 'canvas', // Set current block type to canvas
      // AI content will be handled in Tldraw canvas, not displayed in node
      state: 'ai-generated', // Mark as AI-generated
      isCanvasMode: true, // Explicitly mark as canvas mode
      onOpenTldrawCanvas: handleOpenTldrawCanvas,
      onTitleChange: (newTitle: string) => {
        setNodes(prev => prev.map(node =>
          node.id === newNodeId ? { ...node, data: { ...node.data, title: newTitle } } : node
        ));
      },
    };

    const newNode = {
      id: newNodeId,
      type: 'blankNode',
      position: nodePosition,
      data: nodeData,
    };

    setNodes(prev => [...prev, newNode]);

    // Open Tldraw canvas immediately for simple tasks
    setTimeout(() => {
      handleOpenTldrawCanvas(newNodeId, task.title, task.title);
    }, 1000);

    console.log(`✅ Simple task blankNode created and canvas opened: ${task.title}`);
  };

  const executeProgressiveTaskPlanWithLLM = async (plan: any, parentNodeId: string) => {
    console.log('=== Executing Progressive Task Plan with LLM ===');
    console.log('Plan:', plan);
    console.log('Plan tasks:', plan.tasks);
    console.log('Parent node ID:', parentNodeId);

    if (!plan || !plan.tasks || plan.tasks.length === 0) {
      console.error('❌ No valid plan or tasks found');
      return;
    }

    let currentNodeId = parentNodeId;
    let nodePosition = { x: 100, y: 300 };

    for (let i = 0; i < plan.tasks.length; i++) {
      const task = plan.tasks[i];
      console.log(`Creating task ${i + 1}/${plan.tasks.length}: ${task.title}`);

      // Step 1: Determine if this is a simple or complex task
      const isSimpleTask = isTaskSimple(task);
      console.log(`Task complexity: ${isSimpleTask ? 'SIMPLE' : 'COMPLEX'} - ${task.title}`);

      if (isSimpleTask) {
        // Simple tasks go directly to canvas
        console.log(`🚀 Direct canvas execution for simple task: ${task.title}`);
        await executeSimpleTaskDirectly(task, i);
        continue; // Skip the complex workflow for simple tasks
      }

      // Complex tasks use agentic planning
      console.log(`🧠 Agentic planning for complex task: ${task.title}`);

      // Step 1: Generate LLM prompt for this task
      const taskPrompt = await generateTaskPrompt(task, i, plan.tasks.length);
      console.log(`Generated prompt for ${task.title}:`, taskPrompt);

      // Step 2: Execute actual research/analysis for this task
      const taskResults = await executeTaskResearch(task, i, plan.tasks.length);
      console.log(`Research results for ${task.title}:`, taskResults);

      // Step 2.5: Execute Tldraw Agent for visualization
      console.log(`🤖 Executing Tldraw Agent for: ${task.title}`);
      const agentTask: AgentTask = {
        id: task.id,
        title: task.title,
        description: task.description,
        type: task.type as any,
        data: taskResults,
        context: `Task ${i + 1}/${plan.tasks.length} in ${plan.title || 'workflow'}`
      };

      try {
        const agentResponse = await tldrawAgent.executeTask(agentTask);
        console.log(`✅ Tldraw Agent completed: ${agentResponse.success ? 'SUCCESS' : 'FAILED'}`);
        console.log(`Agent actions executed: ${agentResponse.actions.length}`);
        console.log(`Agent message: ${agentResponse.message}`);
        console.log(`Agent todo list: ${agentResponse.todoList?.length || 0} items`);
        console.log(`Scheduled work: ${agentResponse.scheduledWork?.length || 0} items`);
      } catch (error) {
        console.error(`❌ Tldraw Agent failed for ${task.title}:`, error);
      }

      // Step 3: Determine node type - ALL tasks use blankNode with right arrow for canvas access
      let nodeType: string;
      switch (task.type) {
        case 'ask':
          nodeType = 'askMode';
          break;
        case 'tldraw':
        case 'canvas':
        case 'agentic':
        default:
          // ALL visual tasks use blankNode - canvas access only through right arrow
          nodeType = 'blankNode';
          break;
      }

      // Step 4: Create comprehensive node data with research results
      const nodeData = {
        id: task.id,
        type: nodeType,
        title: task.title,
        description: task.description,
        priority: task.priority,
        estimatedTime: task.estimatedTime,
        originalPrompt: taskPrompt,
        taskType: task.type,
        dependencies: task.dependencies || [],
        parentNodeId: currentNodeId,
        taskIndex: i,
        totalTasks: plan.tasks.length,
        // AI results will be handled in Tldraw canvas, not displayed in node
        // Add knowledge from previous tasks
        previousKnowledge: i > 0 ? `Knowledge from previous tasks: ${plan.tasks.slice(0, i).map((t: any) => t.title).join(', ')}` : '',
        // Add specific data based on task type
        ...(task.type === 'ask' && {
          keyQuestions: ComprehensiveOrchestrator.generateQuestionsForTask(task),
          maxQuestions: 3,
          mode: 'ask',
          needsUserInput: true,
          isProgressiveWorkflow: true,
          conversationState: 'initial',
          workflowStage: i + 1,
          totalStages: plan.tasks.length
        }),
        // All blankNode tasks get canvas access properties - ensure proper canvas mode
        ...(nodeType === 'blankNode' && {
          originalPrompt: taskResults,
          canvasType: 'canvas', // Force canvas mode for AI-created nodes
          currentBlockType: 'canvas', // Set current block type to canvas
          // AI content will be handled in Tldraw canvas, not displayed in node
          state: 'ai-generated', // Mark as AI-generated
          isCanvasMode: true, // Explicitly mark as canvas mode
          onOpenTldrawCanvas: handleOpenTldrawCanvas,
          onTitleChange: (newTitle: string) => {
            setNodes(prev => prev.map(node =>
              node.id === newNodeId ? { ...node, data: { ...node.data, title: newTitle } } : node
            ));
          },
        }),
        ...(task.type === 'agentic' && {
          agenticMode: true,
          researchFocus: ComprehensiveOrchestrator.generateResearchFocus(task),
          mode: 'agentic',
          // AI results will be handled in Tldraw canvas, not displayed in node
        }),
        ...(task.type === 'canvas' && {
          // AI results will be handled in Tldraw canvas, not displayed in node
          needsCanvasPopulation: true
        }),
        onOpenTldrawCanvas: (nodeId: string, nodeTitle: string, originalPrompt?: string) => {
          console.log('🎯 onOpenTldrawCanvas callback called!');
          console.log('Node ID:', nodeId, 'Title:', nodeTitle, 'Prompt:', originalPrompt);
          console.log('Opening Tldraw canvas for task:', task.title);
          setTldrawNodeData({ nodeId, nodeTitle, originalPrompt: taskResults });
          setShowTldrawSubPage(true);
          console.log('✅ Tldraw sub-page should now be visible');
        },
        onDelete: (id: string) => {
          setNodes(prev => prev.filter(node => node.id !== id));
        }
      };

      // Step 5: Create the new node with unique ID
      const newNodeId = `task_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}_${Math.floor(Math.random() * 10000)}`;
      const newNode: Node = {
        id: newNodeId,
        type: nodeType,
        position: nodePosition,
        data: nodeData
      };

      // Step 6: Add node to canvas
      setNodes(prev => [...prev, newNode]);

      // Step 7: Create edge from previous node to current node (including first node)
      const newEdge: Edge = {
        id: `edge_${currentNodeId}_${newNodeId}`,
        source: currentNodeId,
        target: newNodeId,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 }
      };

      setEdges(prev => [...prev, newEdge]);

      // Step 8: Update position for next node
      nodePosition = {
        x: nodePosition.x + 300,
        y: nodePosition.y + (i % 2 === 0 ? 0 : 100)
      };

      // Step 9: Update current node ID for next iteration
      currentNodeId = newNodeId;

      // Step 10: Update progress
      const progress = ((i + 1) / plan.tasks.length) * 100;
      setWorkflowProgress(progress);

      // Step 11: Wait for research completion and canvas population before next node
      console.log(`Completing research and populating canvas for: ${task.title}`);

      if (task.type === 'tldraw') {
        console.log(`Waiting for Tldraw canvas population in ${task.title}...`);
        // Give extra time for Tldraw canvas to generate research-based content
        await new Promise(resolve => setTimeout(resolve, 4000));
      } else if (task.type === 'ask') {
        console.log(`Waiting for user input in ${task.title}...`);
        // Give time for user to respond to questions
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        console.log(`Waiting for research completion in ${task.title}...`);
        // Standard delay for research completion
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      console.log(`Research and canvas population completed for: ${task.title}`);
    }

    console.log('Progressive task plan execution with LLM completed');
  };

  // Execute actual research and analysis for a task
  const executeTaskResearch = async (task: any, index: number, totalTasks: number): Promise<string> => {
    console.log(`=== Executing Research for: ${task.title} ===`);

    // Generate comprehensive research prompt
    const researchPrompt = `You are an expert ${task.title.toLowerCase()} specialist. 

Task: ${task.title}
Description: ${task.description}
Priority: ${task.priority}
Position: ${index + 1}/${totalTasks}

Please conduct comprehensive research and analysis for this task. Include:

1. **Internet Research**: Use your knowledge to provide current market data, trends, and insights
2. **Analysis**: Break down the task into specific components and analyze each
3. **Recommendations**: Provide actionable recommendations and next steps
4. **Data Points**: Include specific metrics, statistics, and relevant data
5. **Visual Elements**: Suggest what should be visualized in a canvas (charts, diagrams, etc.)

Format your response as a comprehensive research report with clear sections and actionable insights.`;

    try {
      // Call OpenAI for comprehensive research
      const researchResults = await OpenAIService.generateAIResponse(researchPrompt, `You are a senior business analyst and research specialist. Provide detailed, data-driven analysis with current market insights.`);

      console.log(`Research completed for ${task.title}`);
      return researchResults;
    } catch (error) {
      console.error(`Research failed for ${task.title}:`, error);
      return `Research analysis for ${task.title}: Unable to complete research at this time. Please try again.`;
    }
  };

  // Generate task-specific prompts for LLM
  const generateTaskPrompt = async (task: any, index: number, totalTasks: number): Promise<string> => {
    const basePrompt = `Task ${index + 1}/${totalTasks}: ${task.title}
    
Description: ${task.description}
Priority: ${task.priority}
Estimated Time: ${task.estimatedTime}

Please provide detailed, actionable results for this task. Include specific steps, recommendations, and deliverables.`;

    // Add context-specific prompts based on task type
    switch (task.type) {
      case 'ask':
        return `${basePrompt}

Focus on gathering information and asking clarifying questions. Provide a structured approach to understanding the requirements.`;

      case 'tldraw':
        return `${basePrompt}

Create visual content that can be rendered in a drawing canvas. Provide structured data, diagrams, or visual representations. Include specific elements that should be drawn.`;

      case 'agentic':
        return `${basePrompt}

Provide autonomous analysis and recommendations. Include research findings, data analysis, and strategic insights.`;

      case 'canvas':
        return `${basePrompt}

Create comprehensive content that can be displayed in a canvas node. Include detailed information, structured data, and actionable insights.`;

      default:
        return basePrompt;
    }
  };

  // Progressive task execution function (legacy)
  const executeProgressiveTaskPlan = async (plan: any, parentNodeId: string) => {
    console.log('=== Executing Progressive Task Plan ===');
    console.log('Plan:', plan);

    let currentNodeId = parentNodeId;
    let nodePosition = { x: 100, y: 300 };

    for (let i = 0; i < plan.tasks.length; i++) {
      const task = plan.tasks[i];
      console.log(`Creating task ${i + 1}/${plan.tasks.length}: ${task.title}`);

      // Determine node type based on task type
      let nodeType: string;
      switch (task.type) {
        case 'ask':
          nodeType = 'askMode';
          break;
        case 'tldraw':
          nodeType = 'tldrawPersonaCanvas';
          break;
        case 'canvas':
          nodeType = 'blankNode';
          break;
        case 'agentic':
          nodeType = 'blankNode';
          break;
        default:
          nodeType = 'blankNode';
      }

      // Create comprehensive node data
      const nodeData = {
        id: task.id,
        type: nodeType,
        title: task.title,
        description: task.description,
        priority: task.priority,
        estimatedTime: task.estimatedTime,
        originalPrompt: task.description,
        taskType: task.type,
        dependencies: task.dependencies || [],
        parentNodeId: currentNodeId,
        taskIndex: i,
        totalTasks: plan.tasks.length,
        // Add specific data based on task type
        ...(task.type === 'ask' && {
          keyQuestions: ComprehensiveOrchestrator.generateQuestionsForTask(task),
          maxQuestions: 3
        }),
        ...(task.type === 'tldraw' && {
          initialPrompt: task.description,
          canvasType: 'strategy'
        }),
        ...(task.type === 'agentic' && {
          agenticMode: true,
          researchFocus: ComprehensiveOrchestrator.generateResearchFocus(task)
        }),
        onOpenTldrawCanvas: (nodeId: string, nodeTitle: string, originalPrompt?: string) => {
          console.log('Opening Tldraw canvas for task:', task.title);
          setTldrawNodeData({ nodeId, nodeTitle, originalPrompt });
          setShowTldrawSubPage(true);
        }
      };

      // Create the new node
      const newNodeId = `task_${Date.now()}_${i}`;
      const newNode: Node = {
        id: newNodeId,
        type: nodeType,
        position: nodePosition,
        data: nodeData
      };

      // Add node to canvas
      setNodes(prev => [...prev, newNode]);

      // Create edge from previous node to current node
      if (i > 0) {
        const newEdge: Edge = {
          id: `edge_${currentNodeId}_${newNodeId}`,
          source: currentNodeId,
          target: newNodeId,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 }
        };

        setEdges(prev => [...prev, newEdge]);
      }

      // Update position for next node
      nodePosition = {
        x: nodePosition.x + 300,
        y: nodePosition.y + (i % 2 === 0 ? 0 : 100)
      };

      // Update current node ID for next iteration
      currentNodeId = newNodeId;

      // Update progress
      const progress = ((i + 1) / plan.tasks.length) * 100;
      setWorkflowProgress(progress);

      // Small delay between node creation for visual effect
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('Progressive task plan execution completed');
  };

  // Comprehensive workflow handler
  const handleComprehensiveWorkflow = useCallback(async (prompt: string) => {
    // Guard against multiple executions
    if (isWorkflowProcessing) {
      console.log('Workflow already in progress, skipping...');
      return;
    }

    console.log('=== Starting Comprehensive Workflow ===');
    console.log('Prompt:', prompt);
    setIsWorkflowProcessing(true);
    setWorkflowProgress(0);

    try {
      // Step 1: Deep thinking and analysis FIRST
      console.log('🧠 Performing deep thinking and analysis...');
      setWorkflowProgress(20);

      const analysis = await ComprehensiveOrchestrator.processUserPrompt(prompt);
      console.log('Workflow Analysis:', analysis);

      setWorkflowProgress(40);

      // QUICK ACTION CHECK: Before creating any nodes, check if this is a quick action
      // Get selected nodes
      const selectedNodes = nodes.filter(n => n.selected);

      if (selectedNodes.length > 0) {
        console.log(`🔍 Checking for quick actions on ${selectedNodes.length} selected element(s)...`);

        // Import and use QuickActionClassifier
        const { classifyQuickAction, executeQuickAction } = await import('../../utils/QuickActionClassifier');
        const quickActionResult = await classifyQuickAction(prompt, selectedNodes);

        console.log('Quick action classification:', quickActionResult);

        if (quickActionResult.isQuickAction) {
          console.log(`⚡ Quick action detected: ${quickActionResult.action} - executing immediately`);

          // Execute the quick action
          await executeQuickAction(quickActionResult, selectedNodes, setNodes);

          // Show success message
          console.log(`✅ Quick action completed: ${quickActionResult.reasoning}`);

          // Done! No need to create AI Chat node
          setWorkflowProgress(100);
          setIsWorkflowProcessing(false);
          return;
        } else {
          console.log(`📋 Not a quick action: ${quickActionResult.reasoning} - proceeding with normal workflow`);
        }
      }

      // Step 2: Determine if we need clarification or can proceed directly
      // Force direct execution if the prompt contains execution context (from AI Chat completion)
      const isExecutionPrompt = prompt.includes('Additional context:') ||
        prompt.includes('Execute this task now') ||
        prompt.includes('with the provided context');

      const needsUserInput = isExecutionPrompt ? false : (analysis.decision.needsClarification || analysis.classification.confidence < 60);

      console.log(`🎯 Analysis complete - needsUserInput: ${needsUserInput}, isExecutionPrompt: ${isExecutionPrompt}`);
      console.log(`Prompt analysis: "${prompt}"`);

      // If this is an execution prompt, skip creating a new node and go directly to task execution
      if (isExecutionPrompt) {
        console.log('🚀 Execution prompt detected - proceeding directly to task execution');
        setWorkflowProgress(60);

        // Execute the task plan directly
        if (analysis.plan && analysis.plan.tasks && analysis.plan.tasks.length > 0) {
          console.log('🚀 Starting task plan execution with', analysis.plan.tasks.length, 'tasks');
          await executeProgressiveTaskPlanWithLLM(analysis.plan, 'execution_node');
          console.log('✅ Task plan execution completed');
        } else {
          console.log('❌ No task plan available for execution');
        }

        setWorkflowProgress(100);
        setIsWorkflowProcessing(false);
        return;
      }

      // Determine if this is a conversational/analytical request
      const isConversational = analysis.classification.intent.toLowerCase().includes('conversation') ||
        analysis.classification.intent.toLowerCase().includes('analysis') ||
        analysis.classification.intent.toLowerCase().includes('planning') ||
        analysis.classification.intent.toLowerCase().includes('strategy') ||
        analysis.classification.intent.toLowerCase().includes('discuss') ||
        analysis.classification.intent.toLowerCase().includes('help') ||
        analysis.classification.intent.toLowerCase().includes('question') ||
        needsUserInput; // If needs clarification, use AI Chat

      // ALWAYS use AI Chat Node for conversational tasks (reasoning, clarifying questions, analysis)
      const nodeType = isConversational ? 'aiChatNode' : 'blankNode';
      const finalNodeTitle = isConversational ? 'AI Chat' : 'AI Agent';

      console.log(`📝 Node type determined: ${nodeType} (isConversational: ${isConversational}, needsUserInput: ${needsUserInput})`);

      // Step 3: Create ONLY ONE initial node
      const initialNodeId = `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${Math.floor(Math.random() * 10000)}`;
      const initialNode: Node = {
        id: initialNodeId,
        type: nodeType,
        position: { x: 300, y: 200 },
        data: {
          id: initialNodeId,
          title: finalNodeTitle,
          description: analysis.reframedRequest.reframedAsk,
          priority: 'high',
          estimatedTime: '5-10 minutes',
          mode: needsUserInput ? 'clarification' : 'execution',
          originalPrompt: prompt,
          reframedAsk: analysis.reframedRequest.reframedAsk,
          intent: analysis.classification.intent,
          action: analysis.action.action,
          complexity: analysis.reframedRequest.complexity,
          risk: analysis.reframedRequest.risk,
          confidence: analysis.classification.confidence,
          isProgressiveWorkflow: true,
          conversationState: 'initial',
          workflowStage: 1,
          totalStages: 1,
          isFirstNode: true,
          // Add AI Chat specific properties
          ...(isConversational && {
            initialMessage: prompt,
            context: {
              intent: analysis.classification.intent,
              reframedAsk: analysis.reframedRequest.reframedAsk,
              complexity: analysis.reframedRequest.complexity,
              needsClarification: needsUserInput,
              clarifyingQuestions: needsUserInput ? (analysis.questions?.questions?.length > 0 ? analysis.questions.questions : generateContextSpecificQuestions(prompt, analysis)) : []
            }
          }),
          // Add execution mode specific properties
          ...(!isConversational && {
            agenticMode: true,
            researchFocus: analysis.plan?.tasks?.[0]?.title || 'Task execution',
            mode: 'agentic',
            onOpenTldrawCanvas: handleOpenTldrawCanvas,
          }),
          onCreateNextNode: (nodeType: string, executionPrompt: string, sourceNodeId: string, options?: { forceAgenticMode?: boolean }) => {
            console.log('Creating next node from initial node:', { nodeType, executionPrompt, sourceNodeId, options });
            // Trigger comprehensive workflow execution for the execution prompt
            handleComprehensiveWorkflow(executionPrompt);
          },
          onDelete: (id: string) => {
            setNodes(prev => prev.filter(node => node.id !== id));
          }
        }
      };

      setIsCreatingWorkflowNodes(true);
      setNodes(prev => [...prev, initialNode]);
      setWorkflowProgress(60);

      // Step 4: If execution mode and we have a plan, execute it after delay
      if (!isConversational && analysis.decision.shouldProceed && analysis.plan) {
        console.log('🚀 Starting task plan execution with', analysis.plan.tasks.length, 'tasks');
        setTimeout(async () => {
          try {
            await executeProgressiveTaskPlanWithLLM(analysis.plan, initialNodeId);
            console.log('✅ Agentic task plan execution completed');
          } catch (error) {
            console.error('❌ Agentic task plan execution failed:', error);
          }
        }, 3000);
      }

      setWorkflowProgress(100);

    } catch (error) {
      console.error('Error in comprehensive workflow:', error);
      setNotificationMessage('Error processing workflow. Please try again.');
      setNotificationSeverity('error');
      setNotificationOpen(true);
    } finally {
      setIsWorkflowProcessing(false);
      // Add a delay before resetting the flag to prevent immediate project creation
      setTimeout(() => {
        setIsCreatingWorkflowNodes(false);
      }, 2000);
    }
  }, []);

  // Handle progressive workflow generation from Quick Prompt Window
  const handleGenerateProgressiveWorkflow = async (prompt: string) => {
    try {
      console.log('=== handleGenerateProgressiveWorkflow called ===');
      console.log('Prompt:', prompt);

      // Classify intent first
      const intentResult = await OpenAIService.classifyIntent(prompt);
      console.log('Intent result:', intentResult);

      // Generate progressive workflow
      const { nodes: generatedNodes, edges: generatedEdges, plan } = await orchestrator.generateProgressiveWorkflow(
        prompt,
        intentResult.intent,
        intentResult.confidence,
        handleGenerateProgressiveWorkflow,
        handleOpenTldrawCanvas
      );

      console.log('Generated workflow:', { nodes: generatedNodes, edges: generatedEdges, plan });
      console.log('Generated nodes type:', typeof generatedNodes);
      console.log('Generated nodes is array:', Array.isArray(generatedNodes));
      console.log('Generated nodes length:', generatedNodes?.length);

      // Ensure we have an array
      if (!Array.isArray(generatedNodes)) {
        console.error('Generated nodes is not an array:', generatedNodes);
        throw new Error('Generated nodes is not an array');
      }

      // Convert generated nodes to the format expected by React Flow
      const newNodes = generatedNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          onDelete: (id: string) => {
            setNodes(prev => prev.filter(n => n.id !== id));
          },
          onTitleChange: (newTitle: string) => {
            setNodes(prev => prev.map(n =>
              n.id === node.id ? { ...n, data: { ...n.data, title: newTitle } } : n
            ));
          },
        },
      }));

      // Add new nodes and edges to the canvas
      setNodes(prev => [...prev, ...newNodes]);
      setEdges(prev => [...prev, ...generatedEdges]);

      // Store the progressive plan for future steps
      setProgressiveWorkflowPlan(plan);
      console.log('Progressive workflow plan:', plan);

      // Show success notification
      handleAutoSaveNotification(
        `Started progressive ${intentResult.intent} workflow. Answer the questions to continue building your workflow.`,
        'success'
      );
    } catch (error) {
      console.error('Error generating progressive workflow:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      handleAutoSaveNotification(`Failed to generate progressive workflow: ${errorMessage}`, 'error');
    }
  };

  // Handle workflow generation from Quick Prompt Window (legacy)
  const handleGenerateWorkflow = (prompt: string, plan: WorkflowPlan) => {
    try {
      const { nodes: generatedNodes, edges: generatedEdges } = orchestrator.generateWorkflow(prompt, plan);

      // Convert generated nodes to the format expected by React Flow
      const newNodes = generatedNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          onDelete: (id: string) => {
            setNodes(prev => prev.filter(n => n.id !== id));
          },
          onTitleChange: (newTitle: string) => {
            setNodes(prev => prev.map(n =>
              n.id === node.id ? { ...n, data: { ...n.data, title: newTitle } } : n
            ));
          },
        },
      }));

      // Add new nodes and edges to the canvas
      setNodes(prev => [...prev, ...newNodes]);
      setEdges(prev => [...prev, ...generatedEdges]);

      // Show success notification
      handleAutoSaveNotification(
        `Generated ${plan.intent} workflow with ${plan.steps.length} steps`,
        'success'
      );
    } catch (error) {
      console.error('Error generating workflow:', error);
      handleAutoSaveNotification('Failed to generate workflow', 'error');
    }
  };

  // Silent background auto-save (no notifications)
  useAutoSave({
    projectId,
    nodes,
    edges,
    comments,
    isEnabled: isProjectCreated,
    debounceMs: 3000,
    canvasElementRef,
  });

  // Manual save hook for Ctrl/Cmd+S with notifications
  const { triggerAutoSave } = useImmediateAutoSave({
    projectId,
    nodes,
    edges,
    comments,
    isEnabled: isProjectCreated,
    debounceMs: 1000, // Faster for manual saves
    canvasElementRef,
    onNotification: (message, severity) => {
      // Only show notifications for manual saves or errors
      if (isManualSaveRef.current || severity === 'error') {
        handleAutoSaveNotification(message, severity);
      } else {
        console.log('Silent save:', message, severity);
      }
    },
    onStatusChange: (status) => {
      setAutoSaveStatus(status);
      // Only show status notifications for manual saves
      if (isManualSaveRef.current) {
        if (status === 'saving') {
          handleAutoSaveNotification('Saving...', 'info');
        } else if (status === 'saved') {
          handleAutoSaveNotification('Saved successfully', 'success');
          isManualSaveRef.current = false; // Reset flag after successful save
        } else if (status === 'error') {
          handleAutoSaveNotification('Save failed', 'error');
          isManualSaveRef.current = false; // Reset flag after error
        }
      } else {
        // Silent saves - just log
        console.log('Silent save status:', status);
        if (status === 'saved' || status === 'error') {
          isManualSaveRef.current = false; // Ensure flag is reset
        }
      }
    }
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsAssistantOpen((prev) => !prev);
        setIsVoiceChatOpen(false);
      }

      // Handle Ctrl+S (Windows/Linux) or Cmd+S (Mac) for manual save
      const isMac = keyboardModifier === 'Cmd';
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        isManualSaveRef.current = true; // Set flag to show notifications
        triggerAutoSave('immediate'); // Manual save only
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [triggerAutoSave]);


  // Load existing project if projectId is provided in URL
  useEffect(() => {
    const loadExistingProject = async () => {
      const urlProjectId = searchParams.get('projectId');

      if (urlProjectId && !projectId && !isLoadingProject) {
        setIsLoadingProject(true);
        try {
          console.log('Loading existing project:', urlProjectId);
          const project = await getProjectById(urlProjectId);

          if (project) {
            setProjectId(project._id);
            setProjectName(project.project_name || "Untitled");
            setIsProjectCreated(true);

            // Load canvas data if it exists
            if (project.canvasData && project.canvasData.nodes) {
              // Attach handlers to nodes loaded from storage
              const nodesWithHandlers = attachHandlersToNodes(project.canvasData.nodes || []);
              setNodes(nodesWithHandlers);
              setEdges(project.canvasData.edges || []);
              setComments(project.canvasData.comments || []);
              console.log('Loaded canvas data:', project.canvasData);
            }

            console.log('Project loaded successfully:', project);
          }
        } catch (error) {
          console.error('Failed to load project:', error);
        } finally {
          setIsLoadingProject(false);
        }
      }
    };

    loadExistingProject();
  }, [searchParams, projectId, isLoadingProject]);


  // Create project when user starts working (only for new projects, not when loading existing ones)
  useEffect(() => {
    const createNewProject = async () => {
      const urlProjectId = searchParams.get('projectId');

      // Only create a new project if:
      // 1. No project is created yet
      // 2. No project ID exists
      // 3. Not currently creating a project
      // 4. Not loading a project
      // 5. No project ID in URL (meaning it's a truly new blank canvas)
      // 6. User has started working (added nodes or edges)
      // 7. Skip auto-project creation for progressive workflows (they work locally)
      const isProgressiveWorkflowNode = nodes.some(node => node.data?.isProgressiveWorkflow);
      if (isProgressiveWorkflowNode) {
        console.log('Skipping project creation - progressive workflow detected, working locally');
      }
      if (!isProjectCreated && !projectId && !isCreatingProjectRef.current && !isLoadingProject && !urlProjectId && (nodes.length > 0 || edges.length > 0) && !isProgressiveWorkflowNode && !isCreatingWorkflowNodes) {
        isCreatingProjectRef.current = true;
        try {
          console.log('Creating new project...');
          const newProject = await createProject({
            project_name: projectName
          });
          setProjectId(newProject._id);
          setIsProjectCreated(true);
          console.log('Project created successfully:', newProject);
        } catch (error: any) {
          console.error('Failed to create project:', error);

          // Handle authentication errors gracefully
          if (error?.response?.status === 401 || error?.statusCode === 401) {
            console.log('Authentication required for project creation. Continuing with local canvas...');
            // Continue working locally without backend sync
            setIsProjectCreated(false); // Keep as false so we don't try again
          } else {
            // For other errors, show notification
            handleAutoSaveNotification('Failed to create project. Working locally.', 'warning');
          }
        } finally {
          isCreatingProjectRef.current = false;
        }
      }
    };

    createNewProject();
  }, [nodes.length, edges.length, isProjectCreated, projectId, projectName, isLoadingProject, searchParams]);

  // Handle project name change
  const handleProjectNameChange = async (newName: string) => {
    setProjectName(newName);

    if (projectId) {
      try {
        // Capture thumbnail when project name is changed
        let thumbnail = null;
        if (canvasElementRef?.current) {
          try {
            console.log('Capturing thumbnail for project name change...');
            thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
              width: 800,
              height: 600,
              quality: 0.9,
              backgroundColor: '#F2F2F3'
            });
            console.log('Thumbnail captured for project name change');
          } catch (thumbnailError) {
            console.warn('Failed to capture thumbnail for project name change:', thumbnailError);
          }
        }

        await updateProjectById(projectId, {
          project_name: newName,
          ...(thumbnail && { thumbnail })
        });
        console.log('Project name updated:', newName);
      } catch (error) {
        console.error('Failed to update project name:', error);
      }
    }
  };

  const handleModelChange = (value: string) => {
    setModel(value);
  };

  const toggleLibrary = () => {
    if (isAssistantOpen && !isLibraryOpen) {
      setIsAssistantOpen(false);
    }
    setIsLibraryOpen(!isLibraryOpen);
  };
  const toggleAssistant = () => {
    if (isLibraryOpen && !isAssistantOpen) {
      setIsLibraryOpen(false);
    }
    if (isAssistantOpen) {
      setCurrentPrompt(''); // Clear the prompt when closing
    }
    setIsAssistantOpen(!isAssistantOpen);
  };

  const handleDeleteFile = (nodeId: string, fileIndex: number) => {
    setNodes(
      (prevNodes: any) =>
        prevNodes
          .map((node: any) => {
            if (node.id === nodeId && node.data.images) {
              const updatedImages = node.data.images.filter(
                (_: any, index: number) => index !== fileIndex
              );

              // If no images left, delete the entire node
              if (updatedImages.length === 0) {
                return null;
              }

              // Update the node with remaining images
              return {
                ...node,
                data: {
                  ...node.data,
                  images: updatedImages,
                  title:
                    updatedImages.length === 1
                      ? `${updatedImages[0].type?.includes("pdf")
                        ? "PDF"
                        : updatedImages[0].type?.includes("document")
                          ? "Document"
                          : updatedImages[0].type?.includes("video")
                            ? "Video"
                            : "Image"
                      }: ${updatedImages[0].name}`
                      : `Mixed Files (${updatedImages.length})`,
                },
              };
            }
            return node;
          })
          .filter(Boolean) // Remove null values (deleted nodes)
    );
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prevNodes) => prevNodes.filter((node) => node.id !== nodeId));
    setEdges((prevEdges) =>
      prevEdges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      )
    );
  };

  const handleReplaceWithImageNode = (nodeId: string, imageData: any[], position: { x: number; y: number }) => {
    // Get the current node's position before removing it
    const currentNodes = nodes;
    const currentNode = currentNodes.find(node => node.id === nodeId);
    const nodePosition = currentNode?.position || position;

    // Remove the current blank node
    setNodes((prevNodes) => prevNodes.filter((node) => node.id !== nodeId));

    // Create the new image node
    if (imageData.length === 1) {
      // Single image node
      const fileType = imageData[0].type;
      const nodeTitle = fileType.includes("pdf")
        ? "PDF"
        : fileType.includes("document") || fileType.includes("word")
          ? "Document"
          : fileType.includes("video")
            ? "Video"
            : "Image";

      const newNodeId = `file-${Date.now()}`;
      const newNode: Node<any> = {
        id: newNodeId,
        type: "imageNode",
        data: {
          images: imageData,
          title: `${nodeTitle}: ${imageData[0].name}`,
          onDelete: handleDeleteNode,
          onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
          onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
          onTitleChange: (title: string) => {
            setNodes(prev => prev.map(node =>
              node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
            ));
          },
          isBatch: false,
          isUploading: true,
          uploadProgress: 0,
          state: 'uploading',
        },
        position: nodePosition,
        draggable: true,
      };

      setNodes((prevNodes) => [...prevNodes, newNode]);

      // Simulate upload progress
      simulateUploadProgress(newNodeId, false);
    } else {
      // Batch upload node
      const newNodeId = `batch-${Date.now()}`;
      const newNode: Node<any> = {
        id: newNodeId,
        type: "imageNode",
        data: {
          images: imageData,
          title: `Batch Upload (${imageData.length} files)`,
          onDelete: handleDeleteNode,
          onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
          onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
          onTitleChange: (title: string) => {
            setNodes(prev => prev.map(node =>
              node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
            ));
          },
          isBatch: true,
          isUploading: true,
          uploadProgress: 0,
          state: 'uploading',
        },
        position: nodePosition,
        draggable: true,
      };

      setNodes((prevNodes) => [...prevNodes, newNode]);

      // Simulate upload progress
      simulateUploadProgress(newNodeId, true);
    }
  };

  // Helper function to calculate next available position
  const getNextAvailablePosition = (nodeWidth = 250, gap = 50) => {
    if (nodes.length === 0) {
      return { x: 300, y: 300 };
    }

    // Find the rightmost node
    const rightmostNode = nodes.reduce((rightmost, node) => {
      return node.position.x > rightmost.position.x ? node : rightmost;
    }, nodes[0]);

    // Place new node to the right of the rightmost node
    return {
      x: rightmostNode.position.x + nodeWidth + gap,
      y: rightmostNode.position.y
    };
  };

  const handleDropNode = (blockData: any, position: { x: number; y: number }) => {
    // Special handling for Persona Testing Agent
    if (blockData.id === 'pt1' || blockData.name === 'Persona Testing Agent') {
      const newNode: Node<any> = {
        id: `persona-agent-${Date.now()}`,
        type: "personaTestingAgent",
        data: {
          id: `persona-agent-${Date.now()}`,
          title: blockData.name,
          description: blockData.description,
          onDelete: handleDeleteNode,
          blockData: blockData,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Upload Block
    if (blockData.name === 'Upload' || blockData.id === 'qa1') {
      const newNode: Node<any> = {
        id: `upload-${Date.now()}`,
        type: "uploadNode",
        data: {
          title: "Upload",
          onDelete: handleDeleteNode,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Download Block
    if (blockData.name === 'Download' || blockData.id === 'qa2') {
      const newNode: Node<any> = {
        id: `download-${Date.now()}`,
        type: "downloadNode",
        data: {
          title: "Download",
          onDelete: handleDeleteNode,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Preview Block
    if (blockData.name === 'Preview' || blockData.id === 'qa3') {
      const newNode: Node<any> = {
        id: `preview-${Date.now()}`,
        type: "previewNode",
        data: {
          title: "Preview",
          onDelete: handleDeleteNode,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle AI Chat Block
    if (blockData.name === 'AI Chat' || blockData.id === 'ai1' || blockData.name === 'AI Agent') {
      const newNode: Node<any> = {
        id: `ai-chat-${Date.now()}`,
        type: "aiChatNode",
        data: {
          title: "AI Assistant",
          onDelete: handleDeleteNode,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Canvas Block
    if (blockData.name === 'Canvas' || blockData.id === 'canvas1') {
      const newNode: Node<any> = {
        id: `canvas-${Date.now()}`,
        type: "canvasNode",
        data: {
          title: "Canvas",
          onDelete: handleDeleteNode,
          onOpenTldrawCanvas: handleOpenTldrawCanvas,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Code Block
    if (blockData.name === 'Code' || blockData.id === 'code1') {
      const newNode: Node<any> = {
        id: `code-${Date.now()}`,
        type: "codeNode",
        data: {
          title: "Code Block",
          onDelete: handleDeleteNode,
          onOpenCodeIDE: handleOpenCodeIDE,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Handle Browser Block
    if (blockData.name === 'Browser' || blockData.id === 'browser1') {
      const newNode: Node<any> = {
        id: `browser-${Date.now()}`,
        type: "browserNode",
        data: {
          title: "Browser",
          onDelete: handleDeleteNode,
          onOpenBrowser: handleOpenBrowser,
        },
        position: position,
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    const newNode: Node<any> = {
      id: `node-${Date.now()}`,
      type: "cardNode",
      data: {
        title: blockData.name,
        description: blockData.description,
        onDelete: handleDeleteNode,
        blockData: blockData,
      },
      position: position,
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);
  };

  const handleAddNode = (blockData: {
    id: string;
    name: string;
    description: string;
  }) => {
    // Special handling for Persona Testing Agent
    if (blockData.id === 'pt1' || blockData.name === 'Persona Testing Agent') {
      const newNode: Node<any> = {
        id: `persona-agent-${Date.now()}`,
        type: "personaTestingAgent",
        data: {
          id: `persona-agent-${Date.now()}`,
          title: blockData.name,
          description: blockData.description,
          onDelete: handleDeleteNode,
          blockData: blockData,
        },
        position: getNextAvailablePosition(),
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Special handling for AI Testing Node
    if (blockData.id === 'at1' || blockData.name === 'AI Testing') {
      const newNode: Node<any> = {
        id: `ai-testing-${Date.now()}`,
        type: "aiTestingNode",
        data: {
          id: `ai-testing-${Date.now()}`,
          title: blockData.name,
          description: blockData.description,
          onDelete: handleDeleteNode,
          blockData: blockData,
        },
        position: getNextAvailablePosition(),
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    // Special handling for User Testing Node
    if (blockData.id === 'ut1' || blockData.name === 'User Testing Node') {
      const newNode: Node<any> = {
        id: `user-testing-${Date.now()}`,
        type: "userTestingNode",
        data: {
          id: `user-testing-${Date.now()}`,
          title: blockData.name,
          description: blockData.description,
          onDelete: handleDeleteNode,
          blockData: blockData,
          isProgressiveWorkflow: true,
          conversationState: 'initial',
          originalPrompt: '',
          onCreateNextNode: async (nodeType: string, nodeData: any) => {
            console.log('User Testing Node creating next node:', nodeType, nodeData);
          },
        },
        position: getNextAvailablePosition(),
      };
      setNodes((prevNodes) => [...prevNodes, newNode]);
      return;
    }

    const newNode: Node<any> = {
      id: `node-${Date.now()}`, // Ensure unique ID
      type: "cardNode", // Must match the key in nodeTypes
      data: {
        title: blockData.name,
        description: blockData.description,
        onDelete: handleDeleteNode,
        blockData: blockData,
      },
      position: getNextAvailablePosition(),
      // draggable: true,
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);
  };

  const handleAddMagicalBlock = (blockType: string, title: string) => {
    const newNodeId = `node-${Date.now()}`;

    // If ask or agentic, create AskMode node directly
    if (blockType === 'ask' || blockType === 'agentic') {
      const newNode: Node<any> = {
        id: newNodeId,
        type: "askMode",
        data: {
          id: newNodeId,
          title: title,
          mode: blockType as 'ask' | 'agentic',
          onDelete: handleDeleteNode,
          onTitleChange: (title: string) => {
            setNodes(prev => prev.map(node =>
              node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
            ));
          },
          onGenerateProgressiveWorkflow: handleGenerateProgressiveWorkflow,
          onCreateNextNode: async (nodeType: 'canvas' | 'agentic' | 'tldraw', prompt: string, sourceNodeId?: string, options?: { forceAgenticMode?: boolean }) => {
            console.log('Creating next node:', nodeType, 'with prompt:', prompt, 'options:', options);

            // If forceAgenticMode is true, trigger comprehensive workflow with agentic execution
            if (options?.forceAgenticMode) {
              console.log('🚀 Force agentic mode - triggering comprehensive workflow execution');
              await handleComprehensiveWorkflow(prompt);
              return;
            }

            // Create a new node based on the type
            const newNodeId = `node_${Date.now()}`;
            const finalNodeType = nodeType === 'canvas' ? 'blankNode' : nodeType === 'tldraw' ? 'blankNode' : 'askMode';
            console.log('Creating node with type:', nodeType, '-> final type:', finalNodeType);

            const newNode: Node<any> = {
              id: newNodeId,
              type: finalNodeType,
              data: {
                id: newNodeId,
                title: nodeType === 'canvas' ? 'Persona Creation Canvas' : nodeType === 'tldraw' ? 'Persona Creation Tldraw' : 'AI Execution',
                mode: nodeType === 'canvas' ? 'canvas' : 'agentic',
                originalPrompt: prompt,
                onDelete: handleDeleteNode,
                onTitleChange: (title: string) => {
                  setNodes(prev => prev.map(n =>
                    n.id === newNodeId ? { ...n, data: { ...n.data, title } } : n
                  ));
                },
                onGenerateProgressiveWorkflow: handleGenerateProgressiveWorkflow,
                onOpenTldrawCanvas: handleOpenTldrawCanvas, // Add this callback
              },
              position: getNextAvailablePosition(),
            };

            setNodes((prevNodes) => [...prevNodes, newNode]);

            // Create an edge from the current node to the new node
            const newEdge: Edge = {
              id: `edge_${Date.now()}`,
              source: sourceNodeId!, // Use the provided sourceNodeId
              target: newNodeId,
              type: 'default'
            };

            setEdges((prevEdges) => [...prevEdges, newEdge]);

            // If it's a canvas or tldraw node for persona creation, trigger Eko AI
            console.log('=== Node Creation Debug ===');
            console.log('Node type:', nodeType);
            console.log('Prompt includes persona:', prompt.toLowerCase().includes('persona'));
            console.log('Should trigger Eko AI:', (nodeType === 'canvas' || nodeType === 'tldraw') && prompt.toLowerCase().includes('persona'));

            if (prompt.toLowerCase().includes('persona')) {
              try {
                console.log('Triggering Eko AI for persona creation in canvas');

                // Initialize Eko AI with Claude API key
                const { ekoAIService } = await import('../../services/EkoAIService');
                await ekoAIService.initialize(); // Will use the hardcoded Claude API key

                // Use Eko AI to create persona in canvas
                const personaPrompt = `Create a visual persona based on: ${prompt}. Use the canvas tools to create persona cards with demographics, behaviors, goals, and pain points. Make it visually appealing and comprehensive.`;

                setTimeout(async () => {
                  try {
                    console.log('Starting Eko AI persona creation...');
                    console.log('Setting Eko AI working state to true');
                    setIsEkoAIWorking(true);
                    console.log('Eko AI working state set, showing notification');
                    handleAutoSaveNotification(
                      'Eko AI is creating your persona in Tldraw canvas...',
                      'info'
                    );

                    // Check if Eko AI is properly initialized
                    if (!ekoAIService) {
                      throw new Error('Eko AI service not available');
                    }

                    const result = await ekoAIService.createPersonaInTldraw(personaPrompt);
                    console.log('Eko AI persona creation result:', result);

                    if (result.success) {
                      handleAutoSaveNotification(
                        'Eko AI successfully created persona in Tldraw canvas!',
                        'success'
                      );
                    } else {
                      handleAutoSaveNotification(
                        `Eko AI persona creation: ${result.error || 'Unknown error'}`,
                        'warning'
                      );
                    }
                  } catch (error) {
                    console.error('Eko AI execution error:', error);
                    handleAutoSaveNotification(
                      'Eko AI execution failed, but Tldraw node is ready for manual persona creation',
                      'warning'
                    );
                  } finally {
                    setIsEkoAIWorking(false);
                  }
                }, 3000); // Wait for node to be fully rendered
                // Eko AI is now always available with hardcoded Claude API key
              } catch (error) {
                console.error('Error setting up Eko AI:', error);
              }
            }

            handleAutoSaveNotification(
              `Created ${nodeType === 'canvas' ? 'canvas' : 'AI execution'} node for persona creation`,
              'success'
            );
          },
        },
        position: getNextAvailablePosition(),
      };

      setNodes((prevNodes) => [...prevNodes, newNode]);
      setIsLibraryOpen(false);
      return;
    }

    // For canvas and other types, create BlankNode
    const newNode: Node<any> = {
      id: newNodeId,
      type: "blankNode",
      data: {
        id: newNodeId,
        title: title,
        blockType: blockType as 'canvas' | 'ask' | 'agentic',
        onDelete: handleDeleteNode,
        onReplaceWithImageNode: handleReplaceWithImageNode,
        onCopyNode: handleCopyNode,
        onCutNode: handleCutNode,
        onPasteNode: handlePasteNode,
        onOpenTldrawCanvas: handleOpenTldrawCanvas,
        clipboardContent: clipboardContent,
        onTitleChange: (title: string) => {
          setNodes(prev => prev.map(node =>
            node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
          ));
        },
        isExpanded: true,
        state: 'default',
      },
      position: getNextAvailablePosition(),
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);
    setIsLibraryOpen(false);
  };

  const handleCopyNode = (nodeData: any, position: { x: number; y: number }) => {
    const newNode: Node<any> = {
      id: nodeData.id,
      type: "blankNode",
      data: {
        ...nodeData,
        onDelete: handleDeleteNode,
        onReplaceWithImageNode: handleReplaceWithImageNode,
        onCopyNode: handleCopyNode,
        onCutNode: handleCutNode,
        onPasteNode: handlePasteNode,
        clipboardContent: clipboardContent,
        onTitleChange: (title: string) => {
          setNodes(prev => prev.map(node =>
            node.id === nodeData.id ? { ...node, data: { ...node.data, title } } : node
          ));
        },
      },
      position: {
        x: position.x + 50, // Offset the new node slightly
        y: position.y + 50
      },
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);
  };

  const handleCutNode = (nodeData: any) => {
    // Store in clipboard
    setClipboardContent(nodeData);

    // Mark the original node as cut (visual indicator) - keep it visible
    setNodes(prevNodes =>
      prevNodes.map(node =>
        node.id === nodeData.id
          ? { ...node, data: { ...node.data, isCut: true } }
          : node
      )
    );
  };

  const handlePasteNode = (position: { x: number; y: number }) => {
    if (!clipboardContent) return;

    const newNode: Node<any> = {
      id: `pasted-${Date.now()}`,
      type: "blankNode",
      data: {
        ...clipboardContent,
        id: `pasted-${Date.now()}`,
        onDelete: handleDeleteNode,
        onReplaceWithImageNode: handleReplaceWithImageNode,
        onCopyNode: handleCopyNode,
        onCutNode: handleCutNode,
        onPasteNode: handlePasteNode,
        clipboardContent: clipboardContent,
        isCut: false, // Reset cut state
        onTitleChange: (title: string) => {
          setNodes(prev => prev.map(node =>
            node.id === `pasted-${Date.now()}` ? { ...node, data: { ...node.data, title } } : node
          ));
        },
      },
      position: {
        x: position.x + 50,
        y: position.y + 50
      },
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);

    // Clear the cut state from the original node if it was cut
    if (clipboardContent.isCut) {
      setNodes(prevNodes =>
        prevNodes.map(node =>
          node.id === clipboardContent.id
            ? { ...node, data: { ...node.data, isCut: false } }
            : node
        )
      );
      // Clear clipboard after paste
      setClipboardContent(null);
    }

  };

  const handleDuplicateImageNode = (_nodeId: string, nodeData: any, position: { x: number; y: number }) => {
    const newNodeId = `image-${Date.now()}`;
    const newNode: Node<any> = {
      id: newNodeId,
      type: "imageNode",
      data: {
        ...nodeData,
        title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
        onDelete: handleDeleteNode,
        onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
        onTitleChange: (title: string) => {
          setNodes(prev => prev.map(node =>
            node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
          ));
        },
      },
      position: {
        x: position.x + 50, // Offset the new node slightly
        y: position.y + 50
      },
      draggable: true,
    };

    setNodes((prevNodes) => [...prevNodes, newNode]);
  };

  // Handle Alt/Option + drag duplication for any node type
  const handleDuplicateNode = (nodeId: string, nodeData: any, position: { x: number; y: number }) => {
    const originalNode = nodes.find(node => node.id === nodeId);
    if (!originalNode) return;

    const newNodeId = `${nodeId}-copy-${Date.now()}`;
    let newNode: Node<any>;

    // Create a copy based on the node type
    switch (originalNode.type) {
      case 'stickyNote':
        newNode = {
          id: newNodeId,
          type: "stickyNote",
          data: {
            content: nodeData.content || "",
            color: nodeData.color || "#FBBF24",
            onDelete: handleDeleteNode,
            onColorChange: handleStickyNoteColorChange,
            onContentChange: handleStickyNoteContentChange,
            onEditingChange: handleStickyNoteEditingChange,
            onSelectionChange: handleStickyNoteSelectionChange,
            onCopyNode: handleStickyNoteCopy,
            onCutNode: handleStickyNoteCut,
            onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
            onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
          },
          position: position,
          draggable: true,
        };
        break;

      case 'blankNode':
        newNode = {
          id: newNodeId,
          type: "blankNode",
          data: {
            id: newNodeId,
            title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
            blockType: nodeData.blockType || 'canvas',
            onDelete: handleDeleteNode,
            onReplaceWithImageNode: handleReplaceWithImageNode,
            onCopyNode: handleCopyNode,
            onCutNode: handleCutNode,
            onPasteNode: handlePasteNode,
            clipboardContent: clipboardContent,
            onTitleChange: (title: string) => {
              setNodes(prev => prev.map(node =>
                node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
              ));
            },
            isExpanded: true,
            state: 'default',
          },
          position: position,
        };
        break;

      case 'imageNode':
        newNode = {
          id: newNodeId,
          type: "imageNode",
          data: {
            ...nodeData,
            title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
            onDelete: handleDeleteNode,
            onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
            onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
            onTitleChange: (title: string) => {
              setNodes(prev => prev.map(node =>
                node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
              ));
            },
          },
          position: position,
          draggable: true,
        };
        break;

      case 'groupNode':
        newNode = {
          id: newNodeId,
          type: "groupNode",
          data: {
            id: newNodeId,
            title: nodeData.title ? `${nodeData.title} (Copy)` : 'Group (Copy)',
            children: nodeData.children || [],
            onDelete: handleDeleteNode,
            onUngroup: handleUngroupNodes,
            onRename: handleRenameGroup,
            isExpanded: true,
          },
          position: position,
          draggable: true,
        };
        break;

      default:
        // For other node types, create a basic copy
        newNode = {
          id: newNodeId,
          type: originalNode.type,
          data: {
            ...nodeData,
            title: nodeData.title ? `${nodeData.title} (Copy)` : 'Copy',
            onDelete: handleDeleteNode,
          },
          position: position,
          draggable: true,
        };
        break;
    }

    setNodes((prevNodes) => [...prevNodes, newNode]);
  };

  const handleStickyNoteColorChange = useCallback((nodeId: string, color: any) => {
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, color } } : node
      )
    );
  }, []);

  // Sticky note toolbar actions
  const handleStickyNotePasteAtNode = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    handleContextMenuPaste(node.position);
  };

  const handleStickyNoteDownload = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    // Find the DOM element for this sticky note by data-id
    const nodeElement = document.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
    if (!nodeElement) return;

    // Target the inner note container to avoid selection outlines
    const captureTarget = nodeElement.querySelector('[data-is-resizing]') as HTMLElement || nodeElement;

    html2canvas(captureTarget, {
      backgroundColor: '#FFFFFF',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      onclone: (doc) => {
        // Ensure cloned node has no selection outline
        const el = doc.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
        if (el) {
          el.style.outline = 'none';
          el.classList.remove('selected');
        }
      }
    }).then((canvas) => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sticky-note-${nodeId}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/png');
    }).catch((err) => {
      console.error('Failed to capture sticky note as PNG:', err);
    });
  };



  const handleStickyNoteContentChange = useCallback((nodeId: string, content: string) => {
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, content } } : node
      )
    );
  }, []);

  const handleStickyNoteEditingChange = useCallback((nodeId: string, isEditing: boolean) => {
    setEditingStickyNotes(prev => {
      const newSet = new Set(prev);
      if (isEditing) {
        newSet.add(nodeId);
      } else {
        newSet.delete(nodeId);
      }
      return newSet;
    });

    // Update the node's draggable property
    // When not editing, disable dragging so resize handles work
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, draggable: !isEditing } : node
      )
    );
  }, []);

  const handleStickyNoteSelectionChange = useCallback((nodeId: string, isSelected: boolean) => {
    // Update the node's draggable property based on selection
    // When selected, disable dragging so resize handles work immediately
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, draggable: !isSelected } : node
      )
    );
  }, []);

  const handleAddUploadNode = () => {
    if (inputRef) {
      console.log(inputRef.current)
    }
    inputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  // const handleLinkAdd = (url: string) => {
  //   // Handle link addition logic here
  //   console.log("Adding link:", url);
  //   // You can create a new node for the link or handle it as needed
  // };

  // const handleExternalConnect = () => {
  //   // Handle external tool connection logic here
  //   console.log("Connecting external tools");
  // };

  const handleCanvasClick = (event: React.MouseEvent) => {
    // Canvas click handler for future functionality
    // This will be used to trigger comment input when needed
    console.log('Canvas clicked at:', event.clientX, event.clientY);
  };

  // Comment handlers
  const handleAddComment = (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    const newComment: Comment = {
      ...comment,
      id: `comment-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setComments(prev => [...prev, newComment]);
  };

  const handleUpdateComment = (id: string, updates: Partial<Comment>) => {
    setComments(prev => prev.map(comment =>
      comment.id === id ? { ...comment, ...updates } : comment
    ));
  };

  const handleDeleteComment = (id: string) => {
    setComments(prev => prev.filter(comment => comment.id !== id));
  };

  const handleAddReply = (commentId: string, reply: string) => {
    const newReply: Comment = {
      id: `reply-${Date.now()}`,
      text: reply,
      position: { x: 0, y: 0 }, // Reply position not used
      author: {
        name: "Current User", // You can get this from user context
        avatar: undefined,
      },
      timestamp: 'a few seconds ago',
      createdAt: new Date().toISOString(),
    };

    setComments(prev => prev.map(comment =>
      comment.id === commentId
        ? { ...comment, replies: [...(comment.replies || []), newReply] }
        : comment
    ));
  };

  const handleAddCommentFromTool = () => {
    // This will be called when the comment tool is clicked
    // Trigger comment mode in the CommentSystem
    console.log('Comment tool clicked - triggering comment mode');
    setTriggerCommentMode(true);
  };

  const handleCommentModeTriggered = () => {
    // Reset the trigger flag after the comment system has processed it
    setTriggerCommentMode(false);
  };



  // const handleAddComment = (nodeId: string, commentText: string) => {
  //   const newComment: any = {
  //     id: `comment-${Date.now()}`,
  //     text: commentText,
  //     author: "User", // You can get this from user context
  //     timestamp: new Date(),
  //     replies: [],
  //   };

  //   setNodes((prevNodes) =>
  //     prevNodes.map((node) =>
  //       node.id === nodeId
  //         ? {
  //             ...node,
  //             data: {
  //               ...node.data,
  //               comments: [...(node.data.comments || []), newComment],
  //               isEditing: false,
  //             },
  //           }
  //         : node
  //     )
  //   );
  // };

  // const handleAddReply = (
  //   nodeId: string,
  //   commentId: string,
  //   replyText: string
  // ) => {
  //   const newReply: any = {
  //     id: `reply-${Date.now()}`,
  //     text: replyText,
  //     author: "User", // You can get this from user context
  //     timestamp: new Date(),
  //   };

  //   setNodes((prevNodes) =>
  //     prevNodes.map((node) => {
  //       if (node.id === nodeId) {
  //         const updatedComments = node.data.comments.map((comment: any) => {
  //           if (comment.id === commentId) {
  //             return {
  //               ...comment,
  //               replies: [...(comment.replies || []), newReply],
  //             };
  //           }
  //           return comment;
  //         });

  //         return {
  //           ...node,
  //           data: {
  //             ...node.data,
  //             comments: updatedComments,
  //           },
  //         };
  //       }
  //       return node;
  //     })
  //   );
  // };

  // Add this new function
  const handleStickyNoteCopy = (nodeId: string) => {
    // Use setNodes to access the latest state
    setNodes(currentNodes => {
      const node = currentNodes.find(n => n.id === nodeId);
      if (!node) {
        console.log('handleStickyNoteCopy: Node not found', nodeId);
        return currentNodes;
      }

      console.log('handleStickyNoteCopy: Copying node', nodeId, node);
      handleAutoSaveNotification('Copied sticky note to clipboard', 'success');

      // Store the node in clipboard
      setClipboardContent({
        nodes: [{
          ...node,
          data: { ...node.data },
        }],
        isCut: false,
      });

      return currentNodes; // Return unchanged nodes
    });
  };

  const handleStickyNoteCut = (nodeId: string) => {
    setNodes(currentNodes => {
      const node = currentNodes.find(n => n.id === nodeId);
      if (!node) return currentNodes;

      handleAutoSaveNotification('Cut sticky note to clipboard', 'success');

      // Store the node in clipboard
      setClipboardContent({
        nodes: [{
          ...node,
          data: { ...node.data },
        }],
        isCut: true,
      });

      // Mark as cut
      return currentNodes.map(n =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, isCut: true } }
          : n
      );
    });
  };

  const handleAddStickyNote = (selectedColor?: string) => {
    const defaultColor = "#FBBF24";
    const newNote: Node<any> = {
      id: `sticky-${Date.now()}`,
      type: "stickyNote",
      data: {
        content: "",
        color: selectedColor || defaultColor,
        onDelete: handleDeleteNode,
        onColorChange: handleStickyNoteColorChange,
        onContentChange: handleStickyNoteContentChange,
        onEditingChange: handleStickyNoteEditingChange,
        onSelectionChange: handleStickyNoteSelectionChange,
        onCopyNode: handleStickyNoteCopy,
        onCutNode: handleStickyNoteCut,
        onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
        onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
      },
      position: getNextAvailablePosition(),
      draggable: true,
    };

    setNodes((prevNodes) => [...prevNodes, newNote]);
    // Trigger immediate auto-save after adding sticky note
  };

  // Helper function to attach handlers to nodes (used when loading from storage)
  const attachHandlersToNodes = useCallback((nodesToProcess: Node<any>[]) => {
    return nodesToProcess.map(n => {
      if (n.type !== 'stickyNote') return n;
      const data = n.data || {};
      return {
        ...n,
        data: {
          ...data,
          onDelete: data.onDelete || handleDeleteNode,
          onColorChange: data.onColorChange || handleStickyNoteColorChange,
          onContentChange: data.onContentChange || handleStickyNoteContentChange,
          onEditingChange: data.onEditingChange || handleStickyNoteEditingChange,
          onSelectionChange: data.onSelectionChange || handleStickyNoteSelectionChange,
          onCopyNode: data.onCopyNode || handleStickyNoteCopy,
          onCutNode: data.onCutNode || handleStickyNoteCut,
          onPasteAtNode: data.onPasteAtNode || handleStickyNotePasteAtNode,
          onDownloadNode: data.onDownloadNode || handleStickyNoteDownload,
        }
      };
    });
  }, [handleDeleteNode, handleStickyNoteColorChange, handleStickyNoteContentChange, handleStickyNoteEditingChange, handleStickyNoteSelectionChange, handleStickyNoteCopy, handleStickyNoteCut, handleStickyNotePasteAtNode, handleStickyNoteDownload]);

  const handleFileUpload = async (files: FileList) => {
    const imageFiles = Array.from(files).filter(
      (file) =>
        file.type.startsWith("image/") ||
        file.type.startsWith("video/") ||
        file.type === "application/pdf" ||
        file.type.includes("document") ||
        file.type === "text/plain"
    );

    if (imageFiles.length === 0) {
      alert("Please select valid image, video, or document files.");
      return;
    }

    // Create image data objects
    const imageDataPromises = imageFiles.map(async (file): Promise<any> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            file,
            url: e.target?.result as string,
            name: file.name,
            type: file.type,
          });
        };
        reader.readAsDataURL(file);
      });
    });

    try {
      const imageData = await Promise.all(imageDataPromises);

      if (imageData.length === 1) {
        // Single image node
        const fileType = imageData[0].type;

        const nodeTitle = fileType.includes("pdf")
          ? "PDF"
          : fileType.includes("document") || fileType.includes("word")
            ? "Document"
            : fileType.includes("video")
              ? "Video"
              : "Image";

        const nodeId = `file-${Date.now()}`;

        const newNode: Node<any> = {
          id: nodeId,
          type: "imageNode",
          data: {
            images: imageData,
            title: `${nodeTitle}: ${imageData[0].name}`,
            onDelete: handleDeleteNode,
            onDeleteFile: (fileIndex: number) =>
              handleDeleteFile(nodeId, fileIndex),
            onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
            onTitleChange: (title: string) => {
              setNodes(prev => prev.map(node =>
                node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
              ));
            },
            isBatch: false,
            isUploading: true,
            uploadProgress: 0,
            state: 'uploading',
          },

          position: getNextAvailablePosition(),
          draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);

        // Simulate upload progress
        simulateUploadProgress(nodeId, false);
      } else {
        // Batch upload node
        const nodeId = `batch-${Date.now()}`;
        const newNode: Node<any> = {
          id: nodeId,
          type: "imageNode",
          data: {
            images: imageData,
            title: `Batch Upload (${imageData.length} files)`,
            onDelete: handleDeleteNode,
            onDeleteFile: (fileIndex: number) =>
              handleDeleteFile(nodeId, fileIndex),
            onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
            onTitleChange: (title: string) => {
              setNodes(prev => prev.map(node =>
                node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
              ));
            },
            isBatch: true,
            isUploading: true,
            uploadProgress: 0,
            state: 'uploading',
          },
          position: getNextAvailablePosition(),
          draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);

        // Simulate upload progress
        simulateUploadProgress(nodeId, true);
      }
    } catch (error) {
      console.error("Error processing files:", error);
      alert("Error processing files. Please try again.");
    }
  };

  const simulateUploadProgress = (nodeId: string, isBatch: boolean) => {
    let progress = 0;
    const duration = isBatch ? 3000 : 2000; // Longer for batch uploads
    const incrementInterval = 50; // Update every 50ms
    const incrementAmount = (100 / duration) * incrementInterval;

    const progressInterval = setInterval(() => {
      progress += incrementAmount;

      if (progress >= 100) {
        progress = 100;
        clearInterval(progressInterval);

        // Update node to completed state after upload finishes
        setTimeout(() => {
          setNodes((prevNodes) =>
            prevNodes.map((node) =>
              node.id === nodeId
                ? {
                  ...node,
                  data: {
                    ...node.data,
                    isUploading: false,
                    uploadProgress: 100,
                    state: 'uploaded',
                  },
                }
                : node
            )
          );
        }, 300); // Small delay to show 100% completion
      } else {
        // Update progress
        setNodes((prevNodes) =>
          prevNodes.map((node) =>
            node.id === nodeId
              ? {
                ...node,
                data: {
                  ...node.data,
                  uploadProgress: Math.round(progress),
                },
              }
              : node
          )
        );
      }
    }, incrementInterval);
  };

  // Handle AI actions for Agentic mode
  const handleAgenticAction = (action: string, context: any) => {
    console.log('Agentic AI Action:', action, context);

    switch (action) {
      case 'modify_element':
        // Handle element modification
        if (context.element && context.element.id) {
          setNodes(prevNodes =>
            prevNodes.map(node => {
              if (node.id === context.element.id) {
                // Apply AI modifications to the node
                const modifications = context.modifications || {};
                return {
                  ...node,
                  data: {
                    ...node.data,
                    // Apply specific modifications
                    title: modifications.title || node.data.title,
                    content: modifications.content || node.data.content,
                    color: modifications.color || node.data.color,
                    // Add AI metadata
                    aiModified: true,
                    lastModified: new Date().toISOString(),
                    aiPrompt: context.prompt,
                  }
                };
              }
              return node;
            })
          );
        }
        break;

      case 'create_elements':
        // Handle creating new elements based on AI suggestions
        const aiResponse = context.description || 'AI Generated Element';
        const newNodeId = `ai-generated-${Date.now()}`;

        // Determine element type based on AI response
        let elementType = 'blankNode';
        let elementTitle = 'AI Generated Element';

        if (aiResponse.toLowerCase().includes('sticky') || aiResponse.toLowerCase().includes('note')) {
          elementType = 'stickyNote';
          elementTitle = 'AI Generated Note';
        } else if (aiResponse.toLowerCase().includes('image') || aiResponse.toLowerCase().includes('file')) {
          elementType = 'imageNode';
          elementTitle = 'AI Generated Image';
        } else if (aiResponse.toLowerCase().includes('card')) {
          elementType = 'cardNode';
          elementTitle = 'AI Generated Card';
        }

        const newNode: Node<any> = {
          id: newNodeId,
          type: elementType,
          data: {
            title: elementTitle,
            content: aiResponse,
            onDelete: handleDeleteNode,
            aiGenerated: true,
            createdAt: new Date().toISOString(),
            aiPrompt: context.prompt,
            // Add specific data based on element type
            ...(elementType === 'stickyNote' && {
              color: '#FBBF24',
              onContentChange: (id: string, content: string) => {
                setNodes(prev => prev.map(node =>
                  node.id === id ? { ...node, data: { ...node.data, content } } : node
                ));
              },
              onColorChange: handleStickyNoteColorChange,
              onEditingChange: handleStickyNoteEditingChange,
              onSelectionChange: handleStickyNoteSelectionChange,
              onCopyNode: handleStickyNoteCopy,
              onCutNode: handleStickyNoteCut,
              onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
              onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
            }),
            ...(elementType === 'cardNode' && {
              description: aiResponse,
              blockData: { category: 'AI Generated' }
            }),
          },
          position: getNextAvailablePosition(),
          draggable: true,
        };

        setNodes(prevNodes => [...prevNodes, newNode]);
        break;

      default:
        console.log('Unknown AI action:', action);
    }
  };

  // Handle node selection for context
  const handleNodeSelect = (node: Node<any>) => {
    setSelectedElement(node);
    setAiContext({
      ...aiContext,
      selectedElement: node,
      canvasState: { nodes, edges }
    });
  };

  // Handle node deselection
  const handleNodeDeselect = () => {
    setSelectedElement(null);
    setAiContext({
      ...aiContext,
      selectedElement: null,
      canvasState: { nodes, edges }
    });
  };

  // Handle prompt submission from quick prompt box
  const handlePromptSubmit = (prompt: string, mode: 'ask' | 'agentic') => {
    console.log('BlankCanvasPage handlePromptSubmit called:', {
      prompt,
      mode,
      selectedElement,
      aiContext
    });

    // Update AI context
    setAiContext({
      ...aiContext,
      mode,
      selectedElement,
      canvasState: { nodes, edges }
    });

    if (mode === 'agentic') {
      console.log('Processing agentic mode...');
      // Handle agentic mode - take actions on canvas
      if (selectedElement) {
        console.log('Modifying selected element:', selectedElement);
        // Modify selected element
        handleAgenticAction('modify_element', {
          element: selectedElement,
          prompt,
          context: aiContext
        });
      } else {
        console.log('Creating new elements...');
        // Create new elements
        handleAgenticAction('create_elements', {
          prompt,
          context: aiContext
        });
      }
    } else {
      console.log('Processing ask mode...');
      // Handle ask mode - open assistant and respond
      setCurrentPrompt(prompt); // Store the prompt for the Assistant
      setIsAssistantOpen(true);
      // Here you would typically send the prompt to the AI and get a response
      console.log('Opening assistant in ask mode with prompt:', prompt);
    }
  };

  const handleUngroupNodes = (groupId: string) => {
    const groupNode = nodes.find(node => node.id === groupId);

    if (!groupNode || groupNode.type !== 'groupNode') {
      handleAutoSaveNotification('No group node found to ungroup', 'warning');
      return;
    }

    const childrenCount = groupNode.data.children?.length || 0;
    handleAutoSaveNotification(
      `Ungrouped ${childrenCount} node${childrenCount > 1 ? 's' : ''} from group`,
      'success'
    );

    console.log('Ungrouping group:', groupId, 'with children:', groupNode.data.children.length);

    // Restore original nodes with slight offset to avoid overlap
    const restoredNodes = groupNode.data.children.map((child: any, index: number) => ({
      ...child,
      id: child.id, // Ensure we keep the original ID
      position: {
        x: groupNode.position.x + (index % 3) * 50 - 50,
        y: groupNode.position.y + Math.floor(index / 3) * 50,
      },
      data: {
        ...child.data,
        isGrouped: false,
      },
    }));

    console.log('Restored nodes:', restoredNodes.map((n: any) => n.id));

    // Remove group node and add back original nodes
    setNodes((prevNodes) => {
      const filteredNodes = prevNodes.filter(node => node.id !== groupId);
      const finalNodes = [...filteredNodes, ...restoredNodes];
      console.log('Final nodes count:', finalNodes.length);
      return finalNodes;
    });
  };

  const handleRenameGroup = (groupId: string, newTitle: string) => {
    setNodes((prevNodes) =>
      prevNodes.map(node =>
        node.id === groupId
          ? { ...node, data: { ...node.data, title: newTitle } }
          : node
      )
    );
  };

  // Context menu handlers
  const handleContextMenuCopy = () => {
    const selectedNodes = nodes.filter(node => node.selected);
    if (selectedNodes.length === 0) {
      handleAutoSaveNotification('No nodes selected to copy', 'warning');
      return;
    }

    handleAutoSaveNotification(
      `Copied ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} to clipboard`,
      'success'
    );

    // Store all selected nodes in clipboard
    setClipboardContent({
      nodes: selectedNodes.map(node => ({
        ...node,
        data: { ...node.data },
      })),
      isCut: false,
    });
  };

  const handleContextMenuCut = () => {
    const selectedNodes = nodes.filter(node => node.selected);
    if (selectedNodes.length === 0) {
      handleAutoSaveNotification('No nodes selected to cut', 'warning');
      return;
    }

    handleAutoSaveNotification(
      `Cut ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} to clipboard`,
      'success'
    );

    // Store all selected nodes in clipboard
    setClipboardContent({
      nodes: selectedNodes.map(node => ({
        ...node,
        data: { ...node.data },
      })),
      isCut: true,
    });

    // Mark the nodes as cut (visual indicator)
    setNodes(prevNodes =>
      prevNodes.map(node =>
        node.selected
          ? { ...node, data: { ...node.data, isCut: true } }
          : node
      )
    );
  };

  const handleContextMenuPaste = (position: { x: number; y: number }) => {
    if (!clipboardContent || !clipboardContent.nodes) {
      handleAutoSaveNotification('Nothing to paste - clipboard is empty', 'warning');
      return;
    }

    handleAutoSaveNotification(
      `Pasted ${clipboardContent.nodes.length} node${clipboardContent.nodes.length > 1 ? 's' : ''}`,
      'success'
    );

    // Compute the center of the clipboard selection so we can preserve relative layout
    const cx = clipboardContent.nodes.reduce((sum: number, n: any) => sum + (n.position?.x || 0), 0) / clipboardContent.nodes.length;
    const cy = clipboardContent.nodes.reduce((sum: number, n: any) => sum + (n.position?.y || 0), 0) / clipboardContent.nodes.length;

    const newNodes = clipboardContent.nodes.map((originalNode: any, index: number) => {
      const newNodeId = `pasted-${Date.now()}-${index}`;
      const relX = (originalNode.position?.x || 0) - cx;
      const relY = (originalNode.position?.y || 0) - cy;

      // Final drop position preserves the relative arrangement around the drop point
      const dropPos = { x: position.x + relX, y: position.y + relY };

      // Create node based on type
      let newNode: Node<any>;

      switch (originalNode.type) {
        case 'stickyNote':
          newNode = {
            id: newNodeId,
            type: "stickyNote",
            data: {
              content: originalNode.data.content || "",
              color: originalNode.data.color || "#FBBF24",
              onDelete: handleDeleteNode,
              onColorChange: handleStickyNoteColorChange,
              onContentChange: handleStickyNoteContentChange,
              onEditingChange: handleStickyNoteEditingChange,
              onSelectionChange: handleStickyNoteSelectionChange,
              onCopyNode: handleStickyNoteCopy,
              onCutNode: handleStickyNoteCut,
              onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
              onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
            },
            position: dropPos,
            draggable: true,
            selected: true,
          };
          break;

        case 'blankNode':
          newNode = {
            id: newNodeId,
            type: "blankNode",
            data: {
              id: newNodeId,
              title: originalNode.data.title || 'Untitled',
              blockType: originalNode.data.blockType || 'canvas',
              onDelete: handleDeleteNode,
              onReplaceWithImageNode: handleReplaceWithImageNode,
              onCopyNode: handleCopyNode,
              onCutNode: handleCutNode,
              onPasteNode: handlePasteNode,
              clipboardContent: clipboardContent,
              onTitleChange: (title: string) => {
                setNodes(prev => prev.map(node =>
                  node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                ));
              },
              isExpanded: true,
              state: 'default',
            },
            position: dropPos,
            selected: true,
          };
          break;

        case 'imageNode':
          newNode = {
            id: newNodeId,
            type: "imageNode",
            data: {
              ...originalNode.data,
              onDelete: handleDeleteNode,
              onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
              onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
              onTitleChange: (title: string) => {
                setNodes(prev => prev.map(node =>
                  node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                ));
              },
            },
            position: dropPos,
            draggable: true,
            selected: true,
          };
          break;

        case 'groupNode':
          newNode = {
            id: newNodeId,
            type: "groupNode",
            data: {
              id: newNodeId,
              title: originalNode.data.title || 'Group',
              children: originalNode.data.children || [],
              onDelete: handleDeleteNode,
              onUngroup: handleUngroupNodes,
              onRename: handleRenameGroup,
              isExpanded: true,
            },
            position: dropPos,
            draggable: true,
            selected: true,
          };
          break;

        default:
          newNode = {
            id: newNodeId,
            type: originalNode.type,
            data: {
              ...originalNode.data,
              onDelete: handleDeleteNode,
            },
            position: dropPos,
            draggable: true,
            selected: true,
          };
          break;
      }

      return newNode;
    });

    // Insert new nodes and ensure only the new nodes are selected
    setNodes((prevNodes) => {
      const deselected = prevNodes.map(n => ({ ...n, selected: false }));
      return [...deselected, ...newNodes];
    });

    // If it was a cut operation, remove the original nodes
    if (clipboardContent.isCut) {
      const originalNodeIds = clipboardContent.nodes.map((n: any) => n.id);
      setNodes(prevNodes => prevNodes.filter(node => !originalNodeIds.includes(node.id)));
      setClipboardContent(null);
    }
  };

  const handleContextMenuDelete = () => {
    const selectedNodes = nodes.filter(node => node.selected);
    if (selectedNodes.length === 0) {
      handleAutoSaveNotification('No nodes selected to delete', 'warning');
      return;
    }

    const nodeIdsToDelete = selectedNodes.map(node => node.id);

    handleAutoSaveNotification(
      `Deleted ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''}`,
      'success'
    );

    setNodes((prevNodes) => prevNodes.filter((node) => !nodeIdsToDelete.includes(node.id)));
    setEdges((prevEdges) =>
      prevEdges.filter(
        (edge) => !nodeIdsToDelete.includes(edge.source) && !nodeIdsToDelete.includes(edge.target)
      )
    );
  };

  const handleContextMenuGroup = () => {
    const selectedNodes = nodes.filter(node => node.selected);

    if (selectedNodes.length < 2) {
      handleAutoSaveNotification('Select at least 2 nodes to create a group', 'warning');
      return;
    }

    handleAutoSaveNotification(
      `Grouped ${selectedNodes.length} nodes together`,
      'success'
    );

    // Calculate the bounding box of selected nodes
    const minX = Math.min(...selectedNodes.map(node => node.position.x));
    const minY = Math.min(...selectedNodes.map(node => node.position.y));

    // Create a new group node
    const groupId = `group-${Date.now()}`;
    const groupNode: Node<any> = {
      id: groupId,
      type: 'groupNode',
      data: {
        id: groupId,
        title: `Group (${selectedNodes.length} items)`,
        children: selectedNodes,
        onDelete: handleDeleteNode,
        onUngroup: handleUngroupNodes,
        onRename: handleRenameGroup,
        isExpanded: true,
      },
      position: {
        x: minX,
        y: minY,
      },
      draggable: true,
    };

    // Remove grouped nodes and add the group node
    const selectedNodeIds = selectedNodes.map(node => node.id);
    setNodes(prevNodes => [
      ...prevNodes.filter(node => !selectedNodeIds.includes(node.id)),
      groupNode,
    ]);

    // Remove any edges connected to grouped nodes
    setEdges(prevEdges =>
      prevEdges.filter(
        edge => !selectedNodeIds.includes(edge.source) && !selectedNodeIds.includes(edge.target)
      )
    );
  };

  const handleContextMenuDownload = async () => {
    if (!canvasElementRef.current || !projectId) return;

    try {
      const screenshot = await captureCanvasScreenshot(canvasElementRef.current);

      // Create download link
      const link = document.createElement('a');
      link.download = `${projectName || 'canvas'}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = screenshot;
      link.click();

      handleAutoSaveNotification('Canvas downloaded successfully', 'success');
    } catch (error) {
      console.error('Error downloading canvas:', error);
      handleAutoSaveNotification('Failed to download canvas', 'error');
    }
  };


  const handleContextMenuWrapInSection = () => {
    const selectedNodes = nodes.filter(node => node.selected);

    if (selectedNodes.length === 0) {
      handleAutoSaveNotification('No nodes selected to wrap in section', 'warning');
      return;
    }

    handleAutoSaveNotification(
      `Wrapped ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} in a section`,
      'success'
    );

    // Calculate the bounding box of selected nodes
    const minX = Math.min(...selectedNodes.map(node => node.position.x));
    const minY = Math.min(...selectedNodes.map(node => node.position.y));
    const maxX = Math.max(...selectedNodes.map(node => node.position.x + 250)); // Approximate width
    const maxY = Math.max(...selectedNodes.map(node => node.position.y + 200)); // Approximate height

    // Create a section/group node (using groupNode type with isSection flag)
    const sectionId = `section-${Date.now()}`;
    const sectionNode: Node<any> = {
      id: sectionId,
      type: 'groupNode',
      data: {
        id: sectionId,
        title: `Section (${selectedNodes.length} items)`,
        children: selectedNodes,
        onDelete: handleDeleteNode,
        onUngroup: handleUngroupNodes,
        onRename: handleRenameGroup,
        isExpanded: true,
        isSection: true,
      },
      position: {
        x: minX - 20,
        y: minY - 40,
      },
      style: {
        width: maxX - minX + 40,
        height: maxY - minY + 60,
      },
      draggable: true,
    };

    // Remove grouped nodes and add the section node
    const selectedNodeIds = selectedNodes.map(node => node.id);
    setNodes(prevNodes => [
      ...prevNodes.filter(node => !selectedNodeIds.includes(node.id)),
      sectionNode,
    ]);

    // Remove any edges connected to wrapped nodes
    setEdges(prevEdges =>
      prevEdges.filter(
        edge => !selectedNodeIds.includes(edge.source) && !selectedNodeIds.includes(edge.target)
      )
    );
  };

  // Keyboard shortcuts for context menu actions
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = navigator.platform.toLowerCase().includes('mac');
      const modifier = isMac ? event.metaKey : event.ctrlKey;

      // Don't trigger shortcuts if user is typing in an input/textarea
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      if (modifier) {
        switch (event.key.toLowerCase()) {
          case 'c':
            event.preventDefault();
            handleContextMenuCopy();
            break;
          case 'x':
            event.preventDefault();
            handleContextMenuCut();
            break;
          case 'v':
            event.preventDefault();
            // Prefer pasting at the current selection center to preserve context
            const sel = nodes.filter(n => n.selected);
            if (sel.length > 0) {
              const cx = sel.reduce((s, n) => s + n.position.x, 0) / sel.length;
              const cy = sel.reduce((s, n) => s + n.position.y, 0) / sel.length;
              handleContextMenuPaste({ x: cx, y: cy });
            } else {
              // Fallback to viewport center approximation
              const canvasCenter = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
              handleContextMenuPaste(canvasCenter);
            }
            break;
          case 'g':
            if (event.shiftKey) {
              // Cmd/Ctrl + Shift + G = Ungroup
              event.preventDefault();
              const groupNode = nodes.find(node => node.selected && node.type === 'groupNode');
              if (groupNode) {
                handleUngroupNodes(groupNode.id);
              } else {
                handleAutoSaveNotification('No group node selected to ungroup', 'warning');
              }
            } else {
              // Cmd/Ctrl + G = Group
              event.preventDefault();
              handleContextMenuGroup();
            }
            break;
          case 'd':
            event.preventDefault();
            handleContextMenuDownload();
            break;
        }
      } else if (event.key === 'Delete' || event.key === 'Backspace') {
        // Only handle Delete/Backspace when not in input fields
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && !target.isContentEditable) {
          event.preventDefault();
          handleContextMenuDelete();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [nodes, clipboardContent]);

  const drawerWidth = 340;

  // Show loading screen while loading project
  if (isLoadingProject) {
    return (
      <Box sx={{
        display: "flex",
        height: "100vh",
        flexDirection: "column",
        background: "#F2F2F3",
        justifyContent: "center",
        alignItems: "center"
      }}>
        <CssBaseline />
        <CircularProgress size={60} sx={{ color: "#2B776E", mb: 2 }} />
        <Typography sx={{
          fontFamily: "Space Grotesk, sans-serif",
          fontSize: "1.125rem",
          color: "#575757"
        }}>
          Loading project...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", flexDirection: "column", background: "#F2F2F3" }}>
      <CssBaseline />
      <TopBar
        projectName={projectName}
        onProjectNameChange={handleProjectNameChange}
        projectId={projectId || undefined}
      />
      <Box sx={{ display: "flex", flexGrow: 1, position: "relative" }}>
        <BlockLibrary
          open={isLibraryOpen}
          onClose={toggleLibrary}
          onAddNode={handleAddNode}
          onAddMagicalBlock={handleAddMagicalBlock}
          setIsAssistantOpen={setIsAssistantOpen}
        />
        <Assistant open={isAssistantOpen} onClose={toggleAssistant} isLibraryOpen={isLibraryOpen} selectedElement={selectedElement} canvasState={{ nodes, edges }} onAgenticAction={handleAgenticAction} initialPrompt={currentPrompt} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginLeft: isLibraryOpen && isAssistantOpen ? `${395}px` : isLibraryOpen ? `${drawerWidth}px` : isAssistantOpen ? '395px' : 0,
            transition: (theme) =>
              theme.transitions.create("margin", {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
            position: "relative",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <CanvasArea
            ref={canvasElementRef}
            nodes={nodes}
            edges={edges}
            setNodes={setNodes}
            setEdges={setEdges}
            nodeTypes={nodeTypes}
            onCanvasClick={handleCanvasClick}
            isLiabraryOpen={isLibraryOpen}
            isAssistantOpen={isAssistantOpen}
            onNodeSelect={handleNodeSelect}
            onNodeDeselect={handleNodeDeselect}
            onPromptSubmit={handlePromptSubmit}
            onDuplicateNode={handleDuplicateNode}
            onContextMenuCopy={handleContextMenuCopy}
            onContextMenuCut={handleContextMenuCut}
            onContextMenuPaste={handleContextMenuPaste}
            onContextMenuDelete={handleContextMenuDelete}
            onContextMenuGroup={handleContextMenuGroup}
            onContextMenuUngroup={handleUngroupNodes}
            onContextMenuDownload={handleContextMenuDownload}
            onContextMenuWrapInSection={handleContextMenuWrapInSection}
            onDropNode={handleDropNode}
            hasClipboard={clipboardContent !== null}
            commentSystem={
              <CommentSystem
                comments={comments}
                onAddComment={handleAddComment}
                onUpdateComment={handleUpdateComment}
                onDeleteComment={handleDeleteComment}
                onAddReply={handleAddReply}
                triggerCommentMode={triggerCommentMode}
                onCommentModeTriggered={handleCommentModeTriggered}
                currentUser={{
                  name: "Md Tarvez Ansari", // You can get this from user context
                  avatar: undefined,
                }}
              />
            }
          />
          <LeftControls
            togglePropmtBox={toggleAssistant}
            onAddBlockClick={toggleLibrary}
            onAddStickyNote={handleAddStickyNote}
            onAddUploadNode={handleAddUploadNode}
            onAddComment={handleAddCommentFromTool}
            isLibraryOpen={isLibraryOpen}
            isAssistantOpen={isAssistantOpen}
          />


          <input
            type="file"
            ref={inputRef}
            onChange={handleFileChange}
            multiple
            style={{
              display: "none"
            }}
          />
          {isChatFullScreen && (
            <InputFooter
              model={model}
              onModelChange={handleModelChange}
              onSendMessage={(message, selectedModel) => {
                console.log('Sending message:', message, 'with model:', selectedModel);
                // This will be handled by the Assistant component
              }}
              isLoading={false}
            />
          )}
          {isChatFullScreen && (
            <IconButton
              sx={{
                position: "absolute",
                top: 60,
                right: 30,
                zIndex: 2001,
              }}
              onClick={() => {
                setIsChatFullScreen(false)
                setIsVoiceChatOpen(false)
              }}
            >
              <Close />
            </IconButton>
          )}
          {!isChatFullScreen && (
            <BeforeAssistant
              isLiabraryOpen={isLibraryOpen}
              isAssistantOpen={isAssistantOpen}
              selectedElement={selectedElement}
              onPromptSubmit={handlePromptSubmit}
              onGenerateWorkflow={handleGenerateWorkflow}
              onGenerateProgressiveWorkflow={handleGenerateProgressiveWorkflow}
              onComprehensiveWorkflow={handleComprehensiveWorkflow}
            />
          )}
        </Box>
      </Box>
      {isChatFullScreen && isVoiceChatOpen && (
        <Box
          sx={{
            position: "fixed", // <-- important
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            zIndex: 2000, // higher than all
          }}
        >
          <VoiceAssistant />
        </Box>
      )}


      {/* Notification Snackbar */}
      <Snackbar
        open={notificationOpen}
        autoHideDuration={3000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ zIndex: 9999 }}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={notificationSeverity}
          sx={{ width: '100%' }}
        >
          {notificationMessage}
        </Alert>
      </Snackbar>

      {/* Eko AI Loading Indicator */}
      {isEkoAIWorking && (
        <Box
          sx={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 10000,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '20px 30px',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}
        >
          <CircularProgress sx={{ color: '#4CAF50' }} />
          <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
            Eko AI is Creating Your Persona
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'Poppins, sans-serif', opacity: 0.8, textAlign: 'center' }}>
            Using Claude AI to create a comprehensive persona in Tldraw canvas...
          </Typography>
        </Box>
      )}

      {/* Code IDE Sub-Page Overlay */}
      {showCodeIdeSubPage && codeNodeData && (
        <CodeIdeSubPage
          nodeId={codeNodeData.nodeId}
          nodeTitle={codeNodeData.nodeTitle}
          onBack={handleCloseCodeIDE}
        />
      )}

      {/* Browser Sub-Page Overlay */}
      {showBrowserSubPage && browserNodeData && (
        <BrowserSubPage
          nodeId={browserNodeData.nodeId}
          nodeTitle={browserNodeData.nodeTitle}
          onBack={handleCloseBrowser}
        />
      )}

      {/* Tldraw Sub-Page */}
      {showTldrawSubPage && tldrawNodeData && (
        <TldrawSubPage
          nodeId={tldrawNodeData.nodeId}
          nodeTitle={tldrawNodeData.nodeTitle}
          onBack={handleCloseTldrawCanvas}
          initialPrompt={tldrawNodeData.originalPrompt}
          onEditorReady={(editor: Editor) => {
            console.log('🎨 Tldraw editor ready, setting up agent service');
            tldrawAgent.setEditor(editor);
          }}
        />
      )}

      {/* AI Task Runner Panel */}
      <AITaskRunner
        tasks={aiTasks}
        onStop={handleStopTasks}
        onSkip={handleSkipTask}
        onPause={handlePauseTasks}
        onResume={handleResumeTasks}
        isPaused={isTaskPaused}
        isRunning={isTaskRunning}
      />

    </Box>
  );
};

export default BlankCanvasPage;