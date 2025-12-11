const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export class OpenAIService {
  private static async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private static async makeRequest(messages: any[], retryCount = 0): Promise<string> {
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // Using cheaper model to reduce costs and rate limits
          messages,
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        // Handle 429 rate limit errors with exponential backoff
        if (response.status === 429 && retryCount < maxRetries) {
          const delay = baseDelay * Math.pow(2, retryCount);
          console.warn(`Rate limit hit. Retrying in ${delay}ms... (Attempt ${retryCount + 1}/${maxRetries})`);
          await this.sleep(delay);
          return this.makeRequest(messages, retryCount + 1);
        }
        
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();
      return data.choices[0]?.message?.content || 'No response generated';
    } catch (error) {
      console.error('OpenAI API Error:', error);
      
      // If we haven't exhausted retries and it's a network error, retry
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (retryCount < maxRetries && errorMessage.includes('Failed to fetch')) {
        const delay = baseDelay * Math.pow(2, retryCount);
        console.warn(`Network error. Retrying in ${delay}ms... (Attempt ${retryCount + 1}/${maxRetries})`);
        await this.sleep(delay);
        return this.makeRequest(messages, retryCount + 1);
      }
      
      throw error;
    }
  }

  static async classifyIntent(userPrompt: string): Promise<{ intent: string; confidence: number; reasoning: string }> {
    const systemPrompt = `You are the Scopeout Orchestrator AI, responsible for converting user design problems into actionable workflows.

Classify the user's intent into one of these 7 categories:
1. analyze - Research, compare, investigate, study, examine
2. plan - Strategy, roadmap, timeline, approach, organize
3. design - Create, wireframe, prototype, visual design, build
4. validate - Test, verify, check, confirm, evaluate
5. optimize - Improve, enhance, refine, optimize, upgrade
6. communicate - Present, share, explain, document, report
7. decide - Choose, select, pick, make decisions, determine

Respond with a JSON object containing:
- intent: one of the 7 categories (lowercase)
- confidence: number between 0.0 and 1.0
- reasoning: brief explanation of why this intent was chosen

Example: {"intent": "design", "confidence": 0.9, "reasoning": "User wants to create visual artifacts"}`;

    const userMessage = `User prompt: "${userPrompt}"`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          intent: parsed.intent || 'plan',
          confidence: parsed.confidence || 0.7,
          reasoning: parsed.reasoning || 'Default classification'
        };
      }

      // Fallback parsing
      return {
        intent: 'plan',
        confidence: 0.7,
        reasoning: 'Could not parse AI response, using default'
      };
    } catch (error) {
      console.error('Error classifying intent:', error);
      return {
        intent: 'plan',
        confidence: 0.5,
        reasoning: 'Error occurred, using fallback classification'
      };
    }
  }

  static async determineAction(userPrompt: string, intent: string): Promise<{ action: string; confidence: number; reasoning: string }> {
    const systemPrompt = `You are the Scopeout Orchestrator AI, determining what action the user wants to take.

Determine the user's desired action into one of these 10 categories:
1. act - Execute, perform, do something immediately
2. plan - Create strategy, roadmap, organize approach
3. think - Analyze, consider, reflect, brainstorm
4. ask - Get information, clarification, input
5. solve - Find solution, resolve problem, fix issue
6. notify - Inform, alert, communicate status
7. assign - Delegate, allocate, designate responsibility
8. pull - Retrieve, fetch, gather data/information
9. push - Send, deliver, deploy, implement
10. clarify - Seek clarification, understand better

Respond with a JSON object containing:
- action: one of the 10 categories (lowercase)
- confidence: number between 0.0 and 1.0
- reasoning: brief explanation of why this action was chosen

Example: {"action": "act", "confidence": 0.9, "reasoning": "User wants immediate execution"}`;

    const userMessage = `User prompt: "${userPrompt}"
Detected intent: ${intent}

Determine the desired action:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          action: parsed.action || 'act',
          confidence: parsed.confidence || 0.7,
          reasoning: parsed.reasoning || 'Default action determination'
        };
      }

      // Fallback parsing
      return {
        action: 'act',
        confidence: 0.7,
        reasoning: 'Could not parse AI response, using default action'
      };
    } catch (error) {
      console.error('Error determining action:', error);
      return {
        action: 'act',
        confidence: 0.5,
        reasoning: 'Error occurred, using fallback action determination'
      };
    }
  }

  static async reframeUserAsk(userPrompt: string, intent: string, action: string): Promise<{
    reframedAsk: string;
    complexity: 'low' | 'medium' | 'high';
    risk: 'low' | 'medium' | 'high';
    confidence: number;
    reasoning: string;
  }> {
    const systemPrompt = `You are the Scopeout Orchestrator AI, reframing user requests into clear, actionable asks.

Your task:
1. REFRAME: Transform the user's prompt into a clear, specific ask
2. ASSESS COMPLEXITY: Determine if this is low, medium, or high complexity
3. ASSESS RISK: Determine if this is low, medium, or high risk
4. PROVIDE CONFIDENCE: Rate your understanding from 0.0 to 1.0

COMPLEXITY CRITERIA:
- Low: Simple, single-step tasks (create persona, draw diagram, basic query)
- Medium: Multi-step tasks requiring some planning (research + create, analyze + design)
- High: Complex projects requiring extensive planning (full strategy, comprehensive research)

RISK CRITERIA:
- Low: Personal use, experimentation, learning (safe to execute directly)
- Medium: Business-related but reversible (requires some validation)
- High: Critical business decisions, irreversible actions (needs approval)

Respond with a JSON object containing:
- reframedAsk: Clear, specific description of what the user wants
- complexity: "low", "medium", or "high"
- risk: "low", "medium", or "high"  
- confidence: number between 0.0 and 1.0
- reasoning: explanation of your assessment

Example:
{
  "reframedAsk": "Create a detailed user persona for Indian consumers aged 25-35 in the fintech sector",
  "complexity": "medium",
  "risk": "low", 
  "confidence": 0.9,
  "reasoning": "Clear request for persona creation with specific demographics and industry focus"
}`;

    const userMessage = `User prompt: "${userPrompt}"
Detected intent: ${intent}
Detected action: ${action}

Reframe and assess this request:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          reframedAsk: parsed.reframedAsk || userPrompt,
          complexity: parsed.complexity || 'medium',
          risk: parsed.risk || 'medium',
          confidence: parsed.confidence || 0.7,
          reasoning: parsed.reasoning || 'Default reframing'
        };
      }

      // Fallback assessment
      return {
        reframedAsk: userPrompt,
        complexity: 'medium',
        risk: 'medium',
        confidence: 0.6,
        reasoning: 'Could not parse AI response, using fallback assessment'
      };
    } catch (error) {
      console.error('Error reframing user ask:', error);
      return {
        reframedAsk: userPrompt,
        complexity: 'medium',
        risk: 'medium',
        confidence: 0.5,
        reasoning: 'Error occurred, using fallback reframing'
      };
    }
  }

  static async generateClarifyingQuestions(reframedAsk: string, confidence: number, complexity: string, risk: string): Promise<{
    questions: string[];
    maxQuestions: number;
  }> {
    if (confidence >= 0.8) {
      return {
        questions: [],
        maxQuestions: 0
      };
    }

    const systemPrompt = `You are the Scopeout Orchestrator AI, generating clarifying questions when confidence is low.

Generate 1-3 specific, focused questions that will help clarify the user's request and increase confidence.

Guidelines:
- Ask only the most important questions
- Be specific and actionable
- Focus on missing context that's critical for execution
- Avoid generic or obvious questions
- Maximum 3 questions

Respond with a JSON object containing:
- questions: array of 1-3 clarifying questions
- maxQuestions: number (1-3)

Example:
{
  "questions": [
    "What specific industry or market should this persona focus on?",
    "What's the primary use case for this persona - product design or marketing strategy?"
  ],
  "maxQuestions": 2
}`;

    const userMessage = `Reframed ask: "${reframedAsk}"
Current confidence: ${confidence}
Complexity: ${complexity}
Risk: ${risk}

Generate clarifying questions:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          questions: parsed.questions || ['What additional context can you provide?'],
          maxQuestions: parsed.maxQuestions || 2
        };
      }

      // Fallback questions
      return {
        questions: ['What additional context can you provide?'],
        maxQuestions: 1
      };
    } catch (error) {
      console.error('Error generating clarifying questions:', error);
      return {
        questions: ['What additional context can you provide?'],
        maxQuestions: 1
      };
    }
  }

  static async generateProgressiveWorkflowPlan(userPrompt: string, intent: string): Promise<{
    initialStep: {
      id: string;
      type: 'ask' | 'canvas' | 'agentic' | 'tldraw';
      title: string;
      description: string;
      intent: string;
      designMethod?: string;
      framework?: string;
      keyQuestions: string[];
      nextStepHints: string[];
    };
    reasoning: string;
  }> {
    const systemPrompt = `You are an intelligent workflow orchestrator that prioritizes DIRECT ACTION over questioning. Be AGGRESSIVELY ACTION-ORIENTED.

CORE PRINCIPLES:
1. EXECUTE FIRST: Default to direct execution unless absolutely necessary to ask
2. MINIMAL CONTEXT REQUIRED: Most actions need minimal context - just execute
3. SKIP FRAMEWORKS: Only use design frameworks for complex multi-step problems
4. IMMEDIATE ACTION: Create, build, design immediately when possible
5. SMART EXECUTION: Use AI + canvas tools for instant visual creation

DIRECT EXECUTION EXAMPLES (No questions needed):
✅ "Create a persona" → Execute immediately with default assumptions
✅ "Build a user profile" → Create standard user profile structure
✅ "Design a customer" → Generate customer persona with common attributes
✅ "Make a flowchart" → Create flowchart structure
✅ "Draw a diagram" → Generate diagram with basic elements
✅ "Create a wireframe" → Build wireframe layout

ONLY ASK QUESTIONS FOR:
- Complex multi-domain problems requiring structured approach
- Specific technical requirements (API integrations, databases)
- Business-critical decisions needing stakeholder input
- Research-heavy tasks requiring data collection

DESIGN METHODS & FRAMEWORKS (use contextually):
- Design: Design Thinking, Double Diamond, Lean UX, Atomic Design, Material Design
- Analyze: SWOT Analysis, Competitive Analysis, User Research, Data Analysis, Affinity Mapping
- Plan: OKRs, Roadmapping, Sprint Planning, Gantt Charts, Risk Assessment
- Validate: A/B Testing, User Testing, Usability Testing, Prototype Testing, Feedback Loops
- Optimize: Conversion Optimization, Performance Analysis, UX Audit, Analytics Review
- Decide: Decision Matrix, Cost-Benefit Analysis, Stakeholder Mapping, Impact Assessment
- Communicate: Storytelling, Presentation Design, Documentation, Stakeholder Reports
- Persona: User Research, Empathy Mapping, Journey Mapping, Persona Creation, User Stories

RESPONSE FORMAT:
Respond with a JSON object containing:
- initialStep: single step object with keyQuestions and nextStepHints
- reasoning: explanation of why this approach will work for the user's request

Example for "Create a persona for Indian consumers":
{
  "initialStep": {
      "id": "intent_analysis",
      "type": "ask",
    "title": "Understanding Your Persona Goals",
    "description": "Let's explore what kind of persona you need and why. This will help us determine the best approach and data collection strategy.",
      "intent": "Analyze",
      "designMethod": "Design Thinking",
    "framework": "Empathy Mapping",
    "keyQuestions": [
      "What specific product or service is this persona for?",
      "What business problem are you trying to solve with this persona?",
      "Do you already have any customer data or insights?",
      "What's your timeline for this persona creation?",
      "Who will be using this persona (team, stakeholders)?"
    ],
    "nextStepHints": [
      "Based on your answers, we'll determine if we need market research",
      "We'll decide whether to use existing data or collect new insights",
      "We'll choose the right persona creation method and tools",
      "We'll plan the data collection and analysis approach"
    ]
  },
  "reasoning": "Starting with discovery questions to understand the context, scope, and constraints. This will determine whether we need market research, user interviews, data analysis, or other approaches. The next steps will be dynamically created based on the user's responses."
}`;

    const userMessage = `User prompt: "${userPrompt}"
Detected intent: ${intent}

Generate a progressive workflow plan:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        console.log('Parsed progressive plan:', parsed);
        
        // Ensure we have the initialStep structure
        if (parsed.initialStep) {
          return {
            initialStep: {
              id: parsed.initialStep.id || 'intent_analysis',
              type: parsed.initialStep.type || 'ask',
              title: parsed.initialStep.title || 'Understanding Your Goals',
              description: parsed.initialStep.description || 'Let me understand what you\'re trying to achieve.',
              intent: parsed.initialStep.intent || 'Analyze',
              designMethod: parsed.initialStep.designMethod || 'Design Thinking',
              framework: parsed.initialStep.framework || 'Problem Definition',
              keyQuestions: parsed.initialStep.keyQuestions || [
                'What is the main goal you want to achieve?',
                'What problem are you trying to solve?',
                'What context or constraints should I be aware of?'
              ],
              nextStepHints: parsed.initialStep.nextStepHints || [
                'Based on your answers, we\'ll determine the best approach',
                'We\'ll identify what data or research might be needed',
                'We\'ll plan the next steps in your workflow'
              ]
            },
            reasoning: parsed.reasoning || 'Generated progressive workflow plan'
          };
        }
      }

      // Analyze if context is sufficient for direct execution - BE MORE PERMISSIVE
      const isSimpleAction = 
        userPrompt.toLowerCase().includes('create') ||
        userPrompt.toLowerCase().includes('build') ||
        userPrompt.toLowerCase().includes('design') ||
        userPrompt.toLowerCase().includes('make') ||
        userPrompt.toLowerCase().includes('draw') ||
        userPrompt.toLowerCase().includes('generate');
      
      const isComplexProblem = 
        userPrompt.toLowerCase().includes('strategy') ||
        userPrompt.toLowerCase().includes('framework') ||
        userPrompt.toLowerCase().includes('research') ||
        userPrompt.toLowerCase().includes('analysis') ||
        userPrompt.toLowerCase().includes('plan') ||
        userPrompt.toLowerCase().includes('roadmap');

      console.log('=== Context Analysis Debug ===');
      console.log('User prompt:', userPrompt);
      console.log('Is simple action:', isSimpleAction);
      console.log('Is complex problem:', isComplexProblem);

      if (isSimpleAction && !isComplexProblem) {
        // Simple action - execute directly without questions
        return {
          initialStep: {
            id: 'direct_execution',
            type: 'tldraw',
            title: 'Direct Creation',
            description: 'Creating your request immediately using AI and canvas tools.',
            intent: 'Execute',
            designMethod: 'Direct Action',
            framework: 'Immediate Creation',
            keyQuestions: [], // No questions needed - execute immediately
            nextStepHints: [
              'Using AI to create your request instantly',
              'Canvas tools will generate the content you need'
            ]
          },
          reasoning: 'Simple action detected - executing immediately without questions'
        };
      } else if (isComplexProblem) {
        // Complex problem - use appropriate framework
        return {
          initialStep: {
            id: 'framework_analysis',
            type: 'ask',
            title: 'Complex Problem Analysis',
            description: 'This requires a structured approach. Let me gather some key information.',
            intent: 'Analyze',
            designMethod: 'Design Thinking',
            framework: 'Problem Definition',
            keyQuestions: [
              'What is the main challenge you\'re trying to solve?',
              'What are your key objectives or goals?'
            ],
            nextStepHints: [
              'Then I\'ll apply the appropriate framework to solve this systematically'
            ]
          },
          reasoning: 'Complex problem detected - using structured approach with framework'
        };
      } else {
        // Default case - execute directly
        return {
          initialStep: {
            id: 'default_execution',
            type: 'tldraw',
            title: 'Direct Creation',
            description: 'Creating your request using AI and canvas tools.',
            intent: 'Execute',
            designMethod: 'Direct Action',
            framework: 'Immediate Creation',
            keyQuestions: [], // No questions needed - execute immediately
            nextStepHints: [
              'Using AI to create your request',
              'Canvas tools will generate the content'
            ]
          },
          reasoning: 'Default execution - proceeding directly to creation'
        };
      }
    } catch (error) {
      console.error('Error generating progressive workflow plan:', error);
      return {
        initialStep: {
          id: 'intent_analysis',
          type: 'ask',
          title: 'Understanding Your Goals',
          description: 'Let me understand what you\'re trying to achieve so I can help you create the right approach.',
          intent: 'Analyze',
          designMethod: 'Design Thinking',
          framework: 'Problem Definition',
          keyQuestions: [
            'What is the main goal you want to achieve?',
            'What problem are you trying to solve?',
            'What context or constraints should I be aware of?'
          ],
          nextStepHints: [
            'Based on your answers, we\'ll determine the best approach',
            'We\'ll identify what data or research might be needed',
            'We\'ll plan the next steps in your workflow'
          ]
        },
        reasoning: 'Error occurred, using fallback progressive approach'
      };
    }
  }

  static async generateNextWorkflowStep(
    originalPrompt: string, 
    currentContext: string, 
    userResponses: string[], 
    previousSteps: any[]
  ): Promise<{
    nextStep: {
      id: string;
      type: 'canvas' | 'ask' | 'agentic' | 'tldraw';
      title: string;
      description: string;
      intent: string;
      designMethod?: string;
      framework?: string;
      keyQuestions?: string[];
      nextStepHints?: string[];
    };
    reasoning: string;
    shouldContinue: boolean;
  }> {
    const systemPrompt = `You are an intelligent workflow orchestrator that creates the NEXT step in a progressive workflow based on user responses and context.

CORE PRINCIPLES:
1. ANALYZE CONTEXT: Review the original prompt, current context, and user responses
2. DETERMINE NEXT STEP: Based on what's been learned, decide what the logical next step should be
3. ADAPTIVE APPROACH: The next step should build on previous responses and move toward the goal
4. QUESTION-DRIVEN: If more information is needed, ask specific questions
5. ACTION-ORIENTED: If enough context exists, move to data collection, analysis, or creation

ANALYSIS FRAMEWORK:
- What have we learned from the user's responses?
- What information is still missing to achieve the goal?
- What's the most logical next step given the context?
- Should we gather more information or start taking action?

STEP TYPES:
- ask: When we need more information, clarification, or user input
- agentic: When we need to gather data, research, or perform analysis
- canvas: When we need to create visual outputs, diagrams, or designs
- tldraw: When we need to create personas, user journeys, or collaborative drawings

RESPONSE FORMAT:
Respond with a JSON object containing:
- nextStep: single step object
- reasoning: explanation of why this is the right next step
- shouldContinue: boolean indicating if more steps will be needed after this one

Example:
{
  "nextStep": {
    "id": "market_research",
    "type": "agentic",
    "title": "Indian Consumer Market Research",
    "description": "Based on your responses, I'll research Indian consumer behavior, demographics, and market trends for your specific product category.",
    "intent": "Analyze",
    "designMethod": "Market Research",
    "framework": "Competitive Analysis",
    "keyQuestions": [
      "What specific data points would be most valuable for your persona?",
      "Are there particular demographics or regions you want to focus on?"
    ],
    "nextStepHints": [
      "After gathering market data, we'll analyze patterns and insights",
      "We'll then create detailed personas based on the research findings",
      "We'll map out user journeys and behaviors"
    ]
  },
  "reasoning": "The user has provided enough context about their product and goals. Now we need to gather market research data to create informed personas. This agentic step will collect relevant data about Indian consumers in their target market.",
  "shouldContinue": true
}`;

    const userMessage = `Original prompt: "${originalPrompt}"
Current context: ${currentContext}
User responses so far: ${JSON.stringify(userResponses)}
Previous steps completed: ${JSON.stringify(previousSteps.map(step => ({ title: step.title, type: step.type, description: step.description })))}

Generate the next step in this progressive workflow:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Try to parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          nextStep: parsed.nextStep,
          reasoning: parsed.reasoning,
          shouldContinue: parsed.shouldContinue !== false
        };
      }

      // Fallback next step
      return {
        nextStep: {
          id: 'clarification',
            type: 'ask',
          title: 'Additional Information Needed',
          description: 'I need to understand more about your specific needs to provide the best next step.',
          intent: 'Analyze',
          designMethod: 'Design Thinking',
          framework: 'Problem Definition',
          keyQuestions: [
            'What additional context can you provide?',
            'What specific outcome are you looking for?'
          ],
          nextStepHints: [
            'Based on your additional input, we\'ll determine the right approach'
          ]
        },
        reasoning: 'Could not parse AI response, requesting clarification',
        shouldContinue: true
      };
    } catch (error) {
      console.error('Error generating next workflow step:', error);
      return {
        nextStep: {
          id: 'error_recovery',
            type: 'ask',
          title: 'Let\'s Continue Your Workflow',
          description: 'I encountered an issue generating the next step. Let me help you continue with your workflow.',
          intent: 'Analyze',
          designMethod: 'Design Thinking',
          framework: 'Problem Definition',
          keyQuestions: [
            'What would you like to focus on next?',
            'Is there a specific aspect you\'d like to explore?'
          ],
          nextStepHints: [
            'We\'ll create the next step based on your input'
          ]
        },
        reasoning: 'Error occurred, providing fallback step',
        shouldContinue: true
      };
    }
  }

  static async generateAIResponse(userMessage: string, context?: string): Promise<string> {
    const systemPrompt = `You are an AI assistant helping users with design and workflow problems. Provide helpful, actionable responses. Keep responses concise but informative.

You have access to these capabilities:
- THINK: Analyze problems, break down complex requests, identify key components
- FETCH DATA: Research information, gather insights, collect relevant data
- PLAN: Create step-by-step execution plans, define milestones, set priorities
- EXECUTE: Move to canvas mode for visual creation, prototyping, and implementation

When appropriate, suggest these actions naturally in your response. Be proactive in offering relevant capabilities and show your thinking process.`;

    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    if (context) {
      messages.push({ role: 'system', content: `Context: ${context}` });
    }

    messages.push({ role: 'user', content: userMessage });

    try {
      return await this.makeRequest(messages);
    } catch (error) {
      console.error('Error generating AI response:', error);
      return 'I apologize, but I encountered an error processing your request. Please try again.';
    }
  }

  static async fetchDataAndResearch(query: string, context?: string): Promise<{
    success: boolean;
    data: any;
    insights: string[];
    nextSteps: string[];
  }> {
    const systemPrompt = `You are a research assistant that fetches data and provides insights. 

Your role is to:
1. FETCH DATA: Gather relevant information about the topic
2. ANALYZE: Process and analyze the data
3. INSIGHTS: Extract key insights and patterns
4. NEXT STEPS: Suggest actionable next steps

Provide structured research results with clear insights and recommendations.`;

    const userMessage = `Research query: "${query}"
${context ? `Context: ${context}` : ''}

Provide research data, insights, and next steps:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Parse the response to extract structured data
      const insights = response
        .split('\n')
        .filter(line => line.includes('•') || line.includes('-') || line.includes('*'))
        .map(line => line.replace(/^[•\-\*]\s*/, '').trim())
        .slice(0, 5);

      const nextSteps = [
        'Review the research findings',
        'Validate insights with stakeholders',
        'Create implementation plan',
        'Move to canvas for visualization'
      ];

      return {
        success: true,
        data: {
          query,
          response,
          timestamp: new Date().toISOString()
        },
        insights: insights.length > 0 ? insights : [
          'Research completed successfully',
          'Key patterns identified',
          'Ready for next phase'
        ],
        nextSteps
      };
    } catch (error) {
      console.error('Error fetching data:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        data: { error: errorMessage },
        insights: ['Research encountered an error'],
        nextSteps: ['Please try again or refine your query']
      };
    }
  }

  static async executeAgenticAction(action: string, userInput: string): Promise<{
    success: boolean;
    message: string;
    data?: any;
  }> {
    const systemPrompt = `You are an agentic AI assistant that can execute actions on behalf of users. 

Available actions:
- upload: Handle file uploads and document processing
- link: Connect external resources and URLs
- external: Integrate with external tools and APIs
- research: Fetch data and provide insights
- plan: Create execution plans
- execute: Move to canvas for visual creation

For each action, provide a helpful response about what was accomplished and next steps.`;

    const userMessage = `Execute action: ${action}
User input: ${userInput}

Provide a response about what was accomplished:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      return {
        success: true,
        message: response,
        data: { action, timestamp: new Date().toISOString() }
      };
    } catch (error) {
      console.error('Error executing agentic action:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        message: `Failed to execute ${action} action. Please try again.`,
        data: { error: errorMessage }
      };
    }
  }

  static async generateActionableInsights(data: any): Promise<string[]> {
    const systemPrompt = `You are an AI assistant that generates actionable insights from data. Provide 3-5 specific, actionable insights that users can implement. Each insight should be a short, clear sentence.`;

    const userMessage = `Based on this data: ${JSON.stringify(data, null, 2)}

Generate actionable insights:`;

    try {
      const response = await this.makeRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]);

      // Parse insights from response
      const insights = response
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.match(/^\d+\./))
        .slice(0, 5);

      return insights.length > 0 ? insights : [
        'Review the generated workflow',
        'Implement the recommended actions',
        'Monitor progress and iterate'
      ];
    } catch (error) {
      console.error('Error generating insights:', error);
      return [
        'Review the generated workflow',
        'Implement the recommended actions',
        'Monitor progress and iterate'
      ];
    }
  }
}

export default OpenAIService;
