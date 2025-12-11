import { OpenAIService } from '../services/OpenAIService';

export interface IntentClassification {
  intent: string;
  confidence: number;
  reasoning: string;
}

export interface ActionDetermination {
  action: string;
  confidence: number;
  reasoning: string;
}

export interface ReframedRequest {
  reframedAsk: string;
  complexity: 'low' | 'medium' | 'high';
  risk: 'low' | 'medium' | 'high';
  confidence: number;
  reasoning: string;
}

export interface ClarifyingQuestions {
  questions: string[];
  maxQuestions: number;
}

export interface WorkflowDecision {
  shouldProceed: boolean;
  needsClarification: boolean;
  workflowType: 'direct' | 'plan' | 'clarify';
  reasoning: string;
}

export interface TaskPlan {
  tasks: Array<{
    id: string;
    type: 'ask' | 'canvas' | 'agentic' | 'browser' | 'code' | 'upload' | 'download' | 'preview' | 'aiChat' | 'blankNode' |
    'cardNode' | 'stickyNote' | 'imageNode' | 'groupNode' | 'personaTestingAgent' | 'aiTestingNode' | 'userTestingNode' |
    'custom';
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    estimatedTime: string;
    dependencies?: string[];
    // Custom block properties
    customType?: string;
    capabilities?: string[];
    properties?: Record<string, any>;
  }>;
  totalEstimatedTime: string;
  complexity: string;
  risk: string;
}

export class ComprehensiveOrchestrator {
  /**
   * Helper method to add delay between API calls to prevent rate limiting
   */
  private static async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Main entry point for processing user prompts
   */
  static async processUserPrompt(userPrompt: string): Promise<{
    classification: IntentClassification;
    action: ActionDetermination;
    reframedRequest: ReframedRequest;
    questions: ClarifyingQuestions;
    decision: WorkflowDecision;
    plan?: TaskPlan;
  }> {
    console.log('=== Comprehensive Workflow Orchestration ===');
    console.log('User Prompt:', userPrompt);

    // Step 1: Classify Intent
    const classification = await OpenAIService.classifyIntent(userPrompt);
    console.log('Intent Classification:', classification);
    await this.delay(500); // Add 500ms delay to prevent rate limiting

    // Step 2: Determine Action
    const action = await OpenAIService.determineAction(userPrompt, classification.intent);
    console.log('Action Determination:', action);
    await this.delay(500); // Add 500ms delay to prevent rate limiting

    // Step 3: Reframe User Ask
    const reframedRequest = await OpenAIService.reframeUserAsk(
      userPrompt,
      classification.intent,
      action.action
    );
    console.log('Reframed Request:', reframedRequest);
    await this.delay(500); // Add 500ms delay to prevent rate limiting

    // Step 4: Generate Clarifying Questions (if needed)
    const questions = await OpenAIService.generateClarifyingQuestions(
      reframedRequest.reframedAsk,
      reframedRequest.confidence,
      reframedRequest.complexity,
      reframedRequest.risk
    );
    console.log('Clarifying Questions:', questions);

    // Step 5: Make Workflow Decision
    const decision = this.makeWorkflowDecision(
      reframedRequest.confidence,
      reframedRequest.complexity,
      reframedRequest.risk,
      questions.questions.length > 0
    );
    console.log('Workflow Decision:', decision);

    // Step 6: Generate Task Plan (if proceeding)
    let plan: TaskPlan | undefined;
    if (decision.shouldProceed) {
      plan = await this.generateTaskPlan(
        reframedRequest.reframedAsk,
        classification.intent,
        action.action,
        reframedRequest.complexity,
        reframedRequest.risk
      );
      console.log('Task Plan:', plan);
    }

    return {
      classification,
      action,
      reframedRequest,
      questions,
      decision,
      plan
    };
  }

  /**
   * Make workflow decision based on confidence, complexity, and risk
   */
  private static makeWorkflowDecision(
    confidence: number,
    complexity: string,
    risk: string,
    hasQuestions: boolean
  ): WorkflowDecision {
    // High confidence (≥80%) - proceed directly
    if (confidence >= 0.8) {
      if (complexity === 'low' && risk === 'low') {
        return {
          shouldProceed: true,
          needsClarification: false,
          workflowType: 'direct',
          reasoning: 'High confidence with low complexity and risk - proceeding directly'
        };
      } else {
        return {
          shouldProceed: true,
          needsClarification: false,
          workflowType: 'plan',
          reasoning: 'High confidence but requires planning due to complexity/risk'
        };
      }
    }

    // Low confidence (<80%) - needs clarification
    if (hasQuestions) {
      return {
        shouldProceed: false,
        needsClarification: true,
        workflowType: 'clarify',
        reasoning: 'Low confidence - asking clarifying questions first'
      };
    }

    // Medium confidence - proceed with caution
    return {
      shouldProceed: true,
      needsClarification: false,
      workflowType: 'plan',
      reasoning: 'Medium confidence - proceeding with structured approach'
    };
  }

  /**
   * Generate task plan based on the request
   */
  private static async generateTaskPlan(
    reframedAsk: string,
    intent: string,
    action: string,
    complexity: string,
    risk: string
  ): Promise<TaskPlan> {
    const tasks: TaskPlan['tasks'] = [];

    // Generate detailed task plans using AI
    const aiGeneratedPlan = await this.generateAITaskPlan(reframedAsk, intent, action, complexity, risk);

    if (aiGeneratedPlan && aiGeneratedPlan.tasks.length > 0) {
      return aiGeneratedPlan;
    }

    // Fallback to rule-based task generation with new block types
    if (reframedAsk.toLowerCase().includes('product launch') || reframedAsk.toLowerCase().includes('launch strategy')) {
      // Product Launch Strategy tasks
      tasks.push({
        id: 'market_research',
        type: 'browser',
        title: 'Market Research & Analysis',
        description: 'Research target market, competitors, and market opportunities using browser automation',
        priority: 'high',
        estimatedTime: '15 seconds',
        dependencies: []
      });
      tasks.push({
        id: 'target_audience',
        type: 'canvas',
        title: 'Define Target Audience',
        description: 'Create visual persona and audience profile in canvas',
        priority: 'high',
        estimatedTime: '10 seconds',
        dependencies: ['market_research']
      });
      tasks.push({
        id: 'launch_timeline',
        type: 'canvas',
        title: 'Create Launch Timeline',
        description: 'Develop visual timeline with key milestones and deadlines',
        priority: 'high',
        estimatedTime: '10 seconds',
        dependencies: ['target_audience']
      });
      tasks.push({
        id: 'marketing_strategy',
        type: 'canvas',
        title: 'Marketing Strategy',
        description: 'Design comprehensive marketing strategy with visual elements',
        priority: 'high',
        estimatedTime: '15 seconds',
        dependencies: ['launch_timeline']
      });
      tasks.push({
        id: 'export_plan',
        type: 'download',
        title: 'Export Launch Plan',
        description: 'Download complete product launch strategy as PDF',
        priority: 'medium',
        estimatedTime: '5 seconds',
        dependencies: ['marketing_strategy']
      });
    } else if (intent === 'design' && action === 'act') {
      // Direct creation tasks using canvas
      tasks.push({
        id: 'create_content',
        type: 'canvas',
        title: 'Create Visual Content',
        description: reframedAsk,
        priority: 'high',
        estimatedTime: '15 seconds',
        dependencies: []
      });
    } else if (intent === 'analyze' && action === 'pull') {
      // Research and analysis tasks using browser
      tasks.push({
        id: 'gather_data',
        type: 'browser',
        title: 'Gather Research Data',
        description: 'Collect relevant information using browser automation',
        priority: 'high',
        estimatedTime: '15 seconds',
        dependencies: []
      });
      tasks.push({
        id: 'analyze_findings',
        type: 'canvas',
        title: 'Analyze Findings',
        description: 'Visualize and synthesize the gathered data',
        priority: 'medium',
        estimatedTime: '10 seconds',
        dependencies: ['gather_data']
      });
    } else if (intent === 'plan' && action === 'plan') {
      // Planning and strategy tasks using canvas
      tasks.push({
        id: 'strategy_session',
        type: 'aiChat',
        title: 'Strategy Planning',
        description: 'AI-powered strategy analysis and planning',
        priority: 'high',
        estimatedTime: '10 seconds',
        dependencies: []
      });
      tasks.push({
        id: 'create_roadmap',
        type: 'canvas',
        title: 'Create Roadmap',
        description: 'Visualize the strategic plan with timeline',
        priority: 'medium',
        estimatedTime: '15 seconds',
        dependencies: ['strategy_session']
      });
    } else {
      // Default task sequence using AI Chat and Canvas
      tasks.push({
        id: 'initial_analysis',
        type: 'aiChat',
        title: 'Initial Analysis',
        description: 'AI-powered analysis of requirements and context',
        priority: 'high',
        estimatedTime: '10 seconds',
        dependencies: []
      });
      tasks.push({
        id: 'execute_task',
        type: 'canvas',
        title: 'Execute Task',
        description: reframedAsk,
        priority: 'medium',
        estimatedTime: '15 seconds',
        dependencies: ['initial_analysis']
      });
    }

    // Calculate total estimated time
    const totalMinutes = tasks.reduce((total, task) => {
      const timeMatch = task.estimatedTime.match(/(\d+)-(\d+)/);
      if (timeMatch) {
        const avgTime = (parseInt(timeMatch[1]) + parseInt(timeMatch[2])) / 2;
        return total + avgTime;
      }
      return total + 10; // Default 10 minutes
    }, 0);

    const totalEstimatedTime = `${Math.round(totalMinutes)} minutes`;

    return {
      tasks,
      totalEstimatedTime,
      complexity,
      risk
    };
  }

  /**
   * Generate AI-powered task plan
   */
  private static async generateAITaskPlan(
    reframedAsk: string,
    intent: string,
    action: string,
    complexity: string,
    risk: string
  ): Promise<TaskPlan | null> {
    try {
      const systemPrompt = `You are an expert project manager and workflow designer for Scopeout Canvas. Generate a detailed, comprehensive task plan for the user's request.

Your task is to create a structured task plan with 3-8 specific, actionable tasks that will accomplish the user's goal.

AVAILABLE BLOCK TYPES (Use the most appropriate for each task):

CORE BLOCKS:
- browser: Web research, competitive analysis, screenshot capture, UX flow extraction, website navigation
- code: Running code, parsing files, data transformation, automating logic, API calls
- upload: File upload operations, document ingestion, media import
- download: Export files, reports, processed data, generated documents
- preview: Display content, show results, visualize outputs
- canvas: Visual planning, mapping, diagrams, personas, journeys, wireframes, sticky notes, Tldraw
- aiChat: AI-powered conversation, analysis, reasoning, planning, strategy, clarifying questions (USE FOR ALL CONVERSATIONAL NEEDS)

SPECIALIZED BLOCKS:
- cardNode: Information cards, data display, structured content
- stickyNote: Quick notes, brainstorming, ideation
- imageNode: Image display, visual content
- blankNode: Generic content, flexible use
- groupNode: Grouping related elements
- personaTestingAgent: User persona testing and validation
- aiTestingNode: AI-powered testing scenarios
- userTestingNode: User testing workflows

CUSTOM BLOCKS:
- custom: When existing blocks don't fit, create a custom block
  Format: { type: "custom", customType: "StripeAnalytics", capabilities: [...] }
  Examples:
    - "StripeAnalytics" for payment analytics
    - "SlackIntegration" for Slack operations
    - "DataVisualization" for complex charts
    - "EmailAutomation" for email workflows

CRITICAL GUIDELINES:
- Use ALL available blocks - don't limit yourself to just a few
- ALL tasks must complete in 30 seconds or less
- Use aiChat for ALL conversational needs: reasoning, analysis, planning, clarifying questions
- NEVER use "ask" type - use "aiChat" instead
- Prefer browser block for web research
- Prefer canvas block for visual creation
- Create custom blocks when existing ones don't fit the need
- Set realistic 30-second time estimates
- Set appropriate priorities (high/medium/low)
- Define dependencies between tasks where logical
- Focus on practical, executable steps

CUSTOM BLOCK CREATION:
When you need functionality not covered by existing blocks:
1. Identify the specific need
2. Create a custom block with:
   - customType: Descriptive name (e.g., "StripeAnalytics")
   - capabilities: List of what it can do
   - properties: Required configuration
3. AI will generate the block code and make it available

Example custom block:
{
  "type": "custom",
  "customType": "StripeAnalytics",
  "title": "Payment Analytics Dashboard",
  "description": "Fetch Stripe payments and display analytics",
  "capabilities": ["fetchPayments", "calculateMetrics", "visualizeData"],
  "properties": {
    "apiKey": "required",
    "timeRange": "last30days"
  }
}

RESPONSE FORMAT:
Respond with a JSON object containing:
- tasks: array of task objects with id, type, title, description, priority, estimatedTime, dependencies
- totalEstimatedTime: total time estimate (sum of all tasks)
- complexity: complexity level
- risk: risk level

RESPONSE FORMAT:
Respond with a JSON object containing:
- tasks: array of task objects with id, type, title, description, priority, estimatedTime, dependencies
- totalEstimatedTime: total time estimate (sum of all tasks)
- complexity: complexity level
- risk: risk level

Example:
{
  "tasks": [
    {
      "id": "market_research",
      "type": "browser",
      "title": "Market Research & Analysis",
      "description": "Use browser automation to research target market demographics, competitor analysis, market size",
      "priority": "high",
      "estimatedTime": "30 seconds",
      "dependencies": []
    },
    {
      "id": "create_persona",
      "type": "canvas",
      "title": "Create Target Audience Persona",
      "description": "Generate visual persona with demographics, motivations, pain points in canvas",
      "priority": "high",
      "estimatedTime": "30 seconds",
      "dependencies": ["market_research"]
    },
    {
      "id": "export_report",
      "type": "download",
      "title": "Export Analysis Report",
      "description": "Download complete market analysis as PDF",
      "priority": "medium",
      "estimatedTime": "10 seconds",
      "dependencies": ["create_persona"]
    }
  ],
  "totalEstimatedTime": "70 seconds",
  "complexity": "medium",
  "risk": "low"
}`;

      const userMessage = `Create a detailed task plan for: "${reframedAsk}"

Intent: ${intent}
Action: ${action}
Complexity: ${complexity}
Risk: ${risk}

Generate a comprehensive task plan:`;

      const response = await OpenAIService.generateAIResponse(userMessage, systemPrompt);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.tasks && Array.isArray(parsed.tasks)) {
          return {
            tasks: parsed.tasks,
            totalEstimatedTime: parsed.totalEstimatedTime || '30-60 minutes',
            complexity: parsed.complexity || complexity,
            risk: parsed.risk || risk
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error generating AI task plan:', error);
      return null;
    }
  }

  /**
   * Process clarifying question responses
   */
  static async processClarifyingResponses(
    originalPrompt: string,
    questions: string[],
    responses: string[]
  ): Promise<{
    updatedReframedAsk: string;
    updatedConfidence: number;
    decision: WorkflowDecision;
    plan?: TaskPlan;
  }> {
    console.log('=== Processing Clarifying Responses ===');
    console.log('Original Prompt:', originalPrompt);
    console.log('Questions:', questions);
    console.log('Responses:', responses);

    // Combine original prompt with responses for re-analysis
    const enhancedPrompt = `${originalPrompt}\n\nAdditional Context:\n${responses.join('\n')}`;

    // Re-process with enhanced context
    const enhancedAnalysis = await this.processUserPrompt(enhancedPrompt);

    return {
      updatedReframedAsk: enhancedAnalysis.reframedRequest.reframedAsk,
      updatedConfidence: enhancedAnalysis.reframedRequest.confidence,
      decision: enhancedAnalysis.decision,
      plan: enhancedAnalysis.plan
    };
  }

  /**
   * Execute task plan by creating nodes
   */
  static async executeTaskPlan(
    plan: TaskPlan,
    onCreateNode: (nodeData: any) => void,
    onUpdateProgress: (progress: number) => void
  ): Promise<void> {
    console.log('=== Executing Task Plan ===');
    console.log('Plan:', plan);

    const totalTasks = plan.tasks.length;
    let completedTasks = 0;

    for (const task of plan.tasks) {
      console.log(`Executing task: ${task.title}`);

      // Determine node type based on task type
      let nodeType: string;
      switch (task.type) {
        case 'ask':
          nodeType = 'askMode';
          break;
        case 'browser':
          nodeType = 'browserNode';
          break;
        case 'code':
          nodeType = 'codeNode';
          break;
        case 'upload':
          nodeType = 'uploadNode';
          break;
        case 'download':
          nodeType = 'downloadNode';
          break;
        case 'preview':
          nodeType = 'previewNode';
          break;
        case 'aiChat':
          nodeType = 'aiChatNode';
          break;
        case 'canvas':
          nodeType = 'canvasNode';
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
        // Add specific data based on task type
        ...(task.type === 'ask' && {
          keyQuestions: this.generateQuestionsForTask(task),
          maxQuestions: 3
        }),
        ...(task.type === 'canvas' && {
          initialPrompt: task.description,
          canvasType: 'strategy' // or determine based on task content
        }),
        ...(task.type === 'agentic' && {
          agenticMode: true,
          researchFocus: this.generateResearchFocus(task)
        }),
        onOpenTldrawCanvas: (_nodeId: string, _nodeTitle: string, _originalPrompt?: string) => {
          console.log('Opening Tldraw canvas for task:', task.title);
        }
      };

      onCreateNode(nodeData);
      completedTasks++;

      // Update progress
      const progress = (completedTasks / totalTasks) * 100;
      onUpdateProgress(progress);

      // Simulate task execution time
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('Task plan execution completed');
  }

  /**
   * Generate relevant questions for ask-type tasks
   */
  static generateQuestionsForTask(task: any): string[] {
    const title = task.title.toLowerCase();
    const description = task.description.toLowerCase();

    if (title.includes('market research') || description.includes('market research')) {
      return [
        'What specific market segments should we focus on?',
        'What time period should the market research cover?',
        'Are there any specific competitors you want to analyze?'
      ];
    } else if (title.includes('target audience') || description.includes('target audience')) {
      return [
        'What are the key demographics of your target audience?',
        'What are their main pain points and motivations?',
        'How do they currently solve this problem?'
      ];
    } else if (title.includes('timeline') || description.includes('timeline')) {
      return [
        'What is your target launch date?',
        'Are there any critical deadlines or milestones?',
        'What resources are available for this timeline?'
      ];
    } else if (title.includes('marketing') || description.includes('marketing')) {
      return [
        'What marketing channels are most effective for your audience?',
        'What is your marketing budget for this launch?',
        'What messaging resonates with your target customers?'
      ];
    } else if (title.includes('success') || description.includes('success')) {
      return [
        'What does success look like for this launch?',
        'What are your key performance indicators?',
        'How will you measure customer satisfaction?'
      ];
    }

    return [
      'What additional context can you provide for this task?',
      'Are there any specific requirements or constraints?',
      'What outcome are you hoping to achieve?'
    ];
  }

  /**
   * Generate research focus for agentic tasks
   */
  static generateResearchFocus(task: any): string {
    const title = task.title.toLowerCase();
    const description = task.description.toLowerCase();

    if (title.includes('market research') || description.includes('market research')) {
      return 'Market analysis, competitor research, industry trends, market size and growth';
    } else if (title.includes('customer') || description.includes('customer')) {
      return 'Customer behavior, preferences, pain points, demographics, psychographics';
    } else if (title.includes('product') || description.includes('product')) {
      return 'Product features, positioning, pricing, competitive advantages';
    } else if (title.includes('technology') || description.includes('technology')) {
      return 'Technology trends, technical requirements, implementation options';
    }

    return 'General research and data gathering for strategic planning';
  }

  /**
   * PHASE 1: Create instant workflow layout
   * Creates all nodes and edges immediately without content
   */
  static async createWorkflowLayout(
    plan: TaskPlan,
    onCreateNode: (nodeData: any) => void,
    onCreateEdge: (sourceId: string, targetId: string) => void
  ): Promise<void> {
    console.log('=== Phase 1: Creating Workflow Layout ===');

    const totalTasks = plan.tasks.length;
    const gridCols = Math.ceil(Math.sqrt(totalTasks));

    // Create all nodes instantly (empty shells)
    plan.tasks.forEach((task, index) => {
      const row = Math.floor(index / gridCols);
      const col = index % gridCols;

      const nodeType = this.mapTaskTypeToNodeType(task.type);

      const nodeData = {
        id: task.id,
        type: nodeType,
        position: {
          x: 300 + (col * 350),
          y: 200 + (row * 200)
        },
        data: {
          id: task.id,
          title: task.title,
          description: task.description,
          priority: task.priority,
          estimatedTime: task.estimatedTime,
          taskType: task.type,
          dependencies: task.dependencies || [],
          status: 'pending', // NEW: Track generation status
          content: null, // Will be populated in Phase 2
          generationTime: 0
        }
      };

      onCreateNode(nodeData);
    });

    // Create all edges instantly
    plan.tasks.forEach(task => {
      if (task.dependencies && task.dependencies.length > 0) {
        task.dependencies.forEach(depId => {
          onCreateEdge(depId, task.id);
        });
      }
    });

    console.log(`Created ${totalTasks} nodes and edges instantly`);
  }

  /**
   * Map task type to node type
   */
  private static mapTaskTypeToNodeType(taskType: string): string {
    const mapping: Record<string, string> = {
      'ask': 'askMode',
      'browser': 'browserNode',
      'code': 'codeNode',
      'upload': 'uploadNode',
      'download': 'downloadNode',
      'preview': 'previewNode',
      'aiChat': 'aiChatNode',
      'canvas': 'canvasNode',
      'agentic': 'blankNode'
    };

    return mapping[taskType] || 'blankNode';
  }

  /**
   * PHASE 2: Populate node content
   * Generates content for a single node within time limit
   */
  static async populateNodeContent(
    task: any,
    onUpdateNode: (nodeId: string, updates: any) => void,
    timeLimit: number = 15000 // 15 seconds default
  ): Promise<void> {
    const startTime = Date.now();

    try {
      console.log(`Generating content for: ${task.title}`);

      // Update status to "generating"
      onUpdateNode(task.id, { status: 'generating' });

      // Generate content based on task type
      let content;
      switch (task.type) {
        case 'browser':
          content = await this.generateBrowserContent(task);
          break;
        case 'canvas':
          content = await this.generateCanvasContent(task);
          break;
        case 'aiChat':
          content = await this.generateAIChatContent(task);
          break;
        case 'code':
          content = await this.generateCodeContent(task);
          break;
        case 'upload':
          content = await this.generateUploadContent(task);
          break;
        case 'download':
          content = await this.generateDownloadContent(task);
          break;
        case 'preview':
          content = await this.generatePreviewContent(task);
          break;
        default:
          content = await this.generateGenericContent(task);
      }

      // Check if we exceeded time limit
      const elapsed = Date.now() - startTime;
      if (elapsed > timeLimit) {
        console.warn(`Node ${task.id} exceeded time limit: ${elapsed}ms`);
      }

      // Update node with content
      onUpdateNode(task.id, {
        status: 'complete',
        content,
        generationTime: elapsed,
        originalPrompt: content.summary || task.description
      });

      console.log(`✓ Completed ${task.title} in ${elapsed}ms`);

    } catch (error) {
      const elapsed = Date.now() - startTime;
      console.error(`Error generating content for ${task.title}:`, error);

      onUpdateNode(task.id, {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        generationTime: elapsed
      });
    }
  }

  /**
   * Parse time limit from estimated time string
   */
  private static parseTimeLimit(estimatedTime: string): number {
    const match = estimatedTime.match(/(\d+)/);
    if (match) {
      return parseInt(match[1]) * 1000; // Convert to milliseconds
    }
    return 15000; // Default 15 seconds
  }

  /**
   * Generate browser content
   */
  private static async generateBrowserContent(task: any): Promise<any> {
    const prompt = `Research task: ${task.description}\n\nProvide key findings, insights, and data points.`;
    const results = await OpenAIService.generateAIResponse(prompt);

    return {
      type: 'browser',
      research: results,
      summary: `Research completed: ${task.title}`,
      insights: this.extractInsights(results),
      screenshots: [] // Placeholder for actual screenshots
    };
  }

  /**
   * Generate canvas content
   */
  private static async generateCanvasContent(task: any): Promise<any> {
    const prompt = `Create visual content structure for: ${task.description}\n\nProvide elements, layout, and organization.`;
    const structure = await OpenAIService.generateAIResponse(prompt);

    return {
      type: 'canvas',
      structure,
      summary: `Visual content created: ${task.title}`,
      elements: this.parseCanvasElements(structure),
      layout: 'auto'
    };
  }

  /**
   * Generate AI Chat content
   */
  private static async generateAIChatContent(task: any): Promise<any> {
    const analysis = await OpenAIService.generateAIResponse(task.description);

    return {
      type: 'aiChat',
      analysis,
      summary: `Analysis completed: ${task.title}`,
      recommendations: this.extractRecommendations(analysis)
    };
  }

  /**
   * Generate code content
   */
  private static async generateCodeContent(task: any): Promise<any> {
    const prompt = `Generate code for: ${task.description}`;
    const code = await OpenAIService.generateAIResponse(prompt);

    return {
      type: 'code',
      code,
      summary: `Code generated: ${task.title}`,
      language: 'javascript'
    };
  }

  /**
   * Generate upload content
   */
  private static async generateUploadContent(task: any): Promise<any> {
    return {
      type: 'upload',
      summary: `Upload ready: ${task.title}`,
      status: 'ready',
      fileTypes: ['image', 'document', 'data']
    };
  }

  /**
   * Generate download content
   */
  private static async generateDownloadContent(task: any): Promise<any> {
    return {
      type: 'download',
      summary: `Download prepared: ${task.title}`,
      status: 'ready',
      format: 'PDF'
    };
  }

  /**
   * Generate preview content
   */
  private static async generatePreviewContent(task: any): Promise<any> {
    return {
      type: 'preview',
      summary: `Preview ready: ${task.title}`,
      status: 'ready'
    };
  }

  /**
   * Generate generic content
   */
  private static async generateGenericContent(task: any): Promise<any> {
    const content = await OpenAIService.generateAIResponse(task.description);

    return {
      type: 'generic',
      content,
      summary: `Task completed: ${task.title}`
    };
  }

  /**
   * Extract insights from text
   */
  private static extractInsights(text: string): string[] {
    const lines = text.split('\n').filter(line =>
      line.includes('•') || line.includes('-') || line.includes('*')
    );
    return lines.slice(0, 5).map(line => line.replace(/^[•\-\*]\s*/, '').trim());
  }

  /**
   * Extract recommendations from text
   */
  private static extractRecommendations(text: string): string[] {
    return this.extractInsights(text);
  }

  /**
   * Parse canvas elements from structure
   */
  private static parseCanvasElements(structure: string): any[] {
    // Simple parsing - in real implementation, this would be more sophisticated
    return [
      { type: 'text', content: structure.substring(0, 100) }
    ];
  }
}

export default ComprehensiveOrchestrator;
