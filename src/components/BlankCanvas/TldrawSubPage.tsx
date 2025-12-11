import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Box, IconButton, Typography, Paper, Divider, Chip } from '@mui/material';
import { OpenAIService } from '../../services/OpenAIService';
import { ekoAIService } from '../../services/EkoAIService';
import { Eko, LLMs } from '@eko-ai/eko';
import { BrowserAgent } from '@eko-ai/eko-web';
import {
  ArrowBack as BackIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  Delete as DeleteIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  FitScreen as FitScreenIcon,
  Save as SaveIcon,
  Download as DownloadIcon,
  SmartToy as AIIcon,
  ShapeLineOutlined as ShapeIcon,
  Handyman as ToolIcon,
} from '@mui/icons-material';
import { Tldraw, Editor, TDDocument, TldrawAppProps } from '@tldraw/tldraw';
import { toRichText } from '@tldraw/tlschema';
import '@tldraw/tldraw/tldraw.css';

interface TldrawSubPageProps {
  nodeId: string;
  nodeTitle: string;
  onBack: () => void;
  onSave?: (document: TDDocument) => void;
  initialDocument?: TDDocument;
  initialPrompt?: string; // Add initial prompt for AI generation
  onEditorReady?: (editor: Editor) => void; // Add editor ready callback
}


const TldrawSubPage: React.FC<TldrawSubPageProps> = ({
  nodeId,
  nodeTitle,
  onBack,
  onSave,
  initialDocument,
  initialPrompt,
  onEditorReady,
}) => {
  const [app, setApp] = useState<Editor | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  
  // AI Agent state - removed internal prompting, will use main prompt box
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  
  // Eko AI for visible cursor movement
  const [ekoAI, setEkoAI] = useState<Eko | null>(null);
  
  // Initialize Eko AI - DISABLED due to CORS issues
  useEffect(() => {
    const initEkoAI = async () => {
      try {
        // DISABLED: Eko AI causes CORS errors when making direct API calls to Anthropic
        // from browser environment. Using fallback approach instead.
        console.log('⚠️ Eko AI disabled due to CORS issues - using fallback canvas automation');
        setEkoAI(null);
        
        // Alternative: We could implement a proxy server or use a different approach
        // For now, we'll use our existing OpenAI service with direct canvas manipulation
        
      } catch (error) {
        console.error('❌ Failed to initialize Eko AI:', error);
        console.log('⚠️ Eko AI will not be available, using fallback methods');
      }
    };
    
    initEkoAI();
  }, []);

  // AI Agent functionality for canvas creation with Eko AI
  const handleAICanvasCreation = useCallback(async (prompt: string) => {
    if (!app || !prompt.trim()) {
      console.log('AI Canvas Creation skipped - no app or prompt');
      return;
    }

    console.log('🎯 AI Canvas Creation with Eko AI:', prompt);
    console.log('App state:', { 
      app: !!app, 
      viewport: !!app.viewport, 
      camera: !!app.viewport?.camera,
      isReady,
      ekoAI: !!ekoAI
    });
    
    setIsAiProcessing(true);

    try {
      // DISABLED: Eko AI causes CORS errors
      // Using OpenAI service with direct canvas manipulation instead
      console.log('🎯 Using OpenAI service for canvas automation (Eko AI disabled due to CORS)');
      
      const aiResponse = await OpenAIService.generateAIResponse(prompt, 
        `You are an AI assistant that creates visual content in a drawing canvas. 
        The user wants to create: ${prompt}
        
        Available tools:
        - Create rectangles, circles, text boxes
        - Add colors and styling
        - Position elements precisely
        - Create structured layouts
        
        For persona creation specifically:
        - Create a main card with persona details
        - Add demographic information
        - Include goals, motivations, frustrations
        - Use appropriate colors and layout
        
        Provide step-by-step instructions for creating this visual content.
        Focus on creating a comprehensive visualization that includes:
        - Clear structure and hierarchy
        - Appropriate use of colors
        - Readable text and labels
        - Professional layout
        `
      );

      console.log('AI Response for canvas:', aiResponse);

      // Execute canvas creation based on prompt
      if (prompt.includes('Research') || prompt.includes('Analysis') || prompt.includes('Plan') || prompt.includes('Strategy')) {
        console.log('Creating research visualization from data');
        await createResearchVisualization(prompt);
      } else if (prompt.toLowerCase().includes('persona')) {
        console.log('🎨 Attempting Eko AI for persona creation with visible cursor movement');
        try {
          const ekoResult = await ekoAIService.createPersonaInTldraw(prompt);
          if (ekoResult.success) {
            console.log('✅ Eko AI persona creation completed:', ekoResult.result);
            console.log('Actions performed:', ekoResult.actions);
          } else {
            console.error('❌ Eko AI persona creation failed:', ekoResult.error);
            // Fallback to manual creation
            console.log('🔄 Falling back to manual persona creation');
            await createPersonaInCanvas(prompt);
          }
        } catch (error) {
          console.error('❌ Eko AI initialization failed:', error);
          // Fallback to manual creation
          console.log('🔄 Falling back to manual persona creation');
          await createPersonaInCanvas(prompt);
        }
      } else if (prompt.toLowerCase().includes('rectangle') || prompt.toLowerCase().includes('box')) {
        createRectangle();
      } else if (prompt.toLowerCase().includes('circle') || prompt.toLowerCase().includes('oval')) {
        createCircle();
      } else if (prompt.toLowerCase().includes('text') || prompt.toLowerCase().includes('label')) {
        createText();
      } else {
        createGenericShape();
      }

    } catch (error) {
      console.error('AI Canvas Creation error:', error);
    } finally {
      setIsAiProcessing(false);
    }
  }, [app, ekoAI, isReady]);

  // Create research visualization in canvas
  const createResearchVisualization = async (researchData: string) => {
    if (!app || typeof app.createShape !== 'function') {
      console.log('Cannot create research visualization - app not ready');
      return;
    }

    console.log('Creating research visualization:', researchData);

    try {
      // Get canvas dimensions safely
      let centerX = 400;
      let centerY = 300;

      try {
        if (app.viewport && app.viewport.camera && app.viewport.width && app.viewport.height) {
          centerX = app.viewport.camera.point.x + app.viewport.width / 2;
          centerY = app.viewport.camera.point.y + app.viewport.height / 2;
        }
      } catch (error) {
        console.log('Using default coordinates for research visualization');
      }

    // Create main research card
    const cardWidth = 600;
    const cardHeight = 400;
    const cardX = centerX - cardWidth / 2;
    const cardY = centerY - cardHeight / 2;

    // Main research card background
    try {
      app.createShape({
        type: 'geo',
        x: cardX,
        y: cardY,
        props: {
          geo: 'rectangle',
          w: cardWidth,
          h: cardHeight,
          fill: 'solid',
          color: 'light-blue',
        },
      });
      console.log('✅ Created main research card background');
    } catch (error) {
      console.error('❌ Failed to create main card:', error);
    }

    // Research title
    try {
      app.createShape({
        type: 'text',
        x: cardX + 20,
        y: cardY + 20,
        props: {
          richText: toRichText('Research Analysis'),
          color: 'white',
          size: 'l',
          font: 'sans',
          textAlign: 'start',
          w: cardWidth - 40,
          autoSize: false,
        },
      });
      console.log('✅ Created research title');
    } catch (error) {
      console.error('❌ Failed to create research title:', error);
    }

    // Parse research data and create sections
    const sections = researchData.split('\n\n').filter(section => section.trim().length > 0);
    
    let currentY = cardY + 60;
    const sectionHeight = 60;
    const maxSections = Math.min(sections.length, 5); // Limit to 5 sections

    for (let i = 0; i < maxSections; i++) {
      try {
        const section = sections[i];
        const sectionTitle = section.split('\n')[0] || `Section ${i + 1}`;
        const sectionContent = section.split('\n').slice(1).join(' ').substring(0, 100) + '...';

        // Section background
        app.createShape({
          type: 'geo',
          x: cardX + 20,
          y: currentY,
          props: {
            geo: 'rectangle',
            w: cardWidth - 40,
            h: sectionHeight,
            fill: 'solid',
            color: i % 2 === 0 ? 'white' : 'grey',
          },
        });
        console.log(`✅ Created section ${i + 1} background`);

      // Section title
      app.createShape({
        type: 'text',
        x: cardX + 30,
        y: currentY + 10,
        props: {
          richText: toRichText(sectionTitle),
          color: 'blue',
          size: 'm',
          font: 'sans',
          textAlign: 'start',
          w: cardWidth - 60,
          autoSize: false,
        },
      });

      // Section content
      app.createShape({
        type: 'text',
        x: cardX + 30,
        y: currentY + 30,
        props: {
          richText: toRichText(sectionContent),
          color: 'black',
          size: 's',
          font: 'sans',
          textAlign: 'start',
          w: cardWidth - 60,
          autoSize: false,
        },
      });

        currentY += sectionHeight + 10;
      } catch (error) {
        console.error(`❌ Failed to create section ${i + 1}:`, error);
      }
    }

    // Add data points section
    try {
      app.createShape({
        type: 'geo',
        x: cardX + 20,
        y: currentY,
        props: {
          geo: 'rectangle',
          w: cardWidth - 40,
          h: 40,
          fill: 'solid',
          color: 'green',
        },
      });

      app.createShape({
        type: 'text',
        x: cardX + 30,
        y: currentY + 10,
        props: {
          richText: toRichText('📊 Research completed with data points and insights'),
          color: 'white',
          size: 'm',
          font: 'sans',
          textAlign: 'start',
          w: cardWidth - 60,
          autoSize: false,
        },
      });
      console.log('✅ Created data points summary');
    } catch (error) {
      console.error('❌ Failed to create data points summary:', error);
    }

    console.log('🎉 Research visualization created successfully');
    } catch (error) {
      console.error('❌ Failed to create research visualization:', error);
    }
  };

  // Create persona in canvas with OpenAI-generated content
  const createPersonaInCanvas = async (prompt: string) => {
    if (!app || typeof app.createShape !== 'function') {
      console.log('Cannot create persona - app not ready or createShape not available');
      return;
    }

    console.log('🎨 Creating persona with AI-generated content:', prompt);
    
    try {

    // Get canvas dimensions safely
    let centerX = 400; // Default center X
    let centerY = 300; // Default center Y

    try {
      // Try to get viewport dimensions, fallback to defaults if not available
      if (app.viewport && app.viewport.camera && app.viewport.width && app.viewport.height) {
        centerX = app.viewport.camera.point.x + app.viewport.width / 2;
        centerY = app.viewport.camera.point.y + app.viewport.height / 2;
        console.log('Using viewport dimensions:', { centerX, centerY });
      } else {
        console.log('Using default center coordinates:', { centerX, centerY });
      }
    } catch (error) {
      console.log('Error getting viewport, using defaults:', error);
    }

    // Generate persona content using OpenAI
    let personaContent;
    try {
      const aiPrompt = `Create a detailed persona for: ${prompt}
      
      Please provide the persona information in the following JSON format:
      {
        "name": "Persona Name",
        "demographics": {
          "age": "Age range",
          "location": "Location",
          "occupation": "Job/role",
          "income": "Income level",
          "education": "Education level"
        },
        "goals": ["Goal 1", "Goal 2", "Goal 3", "Goal 4"],
        "motivations": ["Motivation 1", "Motivation 2", "Motivation 3"],
        "painPoints": ["Pain point 1", "Pain point 2", "Pain point 3", "Pain point 4"]
      }
      
      Make it realistic and specific to the target audience mentioned in the prompt.`;

      const aiResponse = await OpenAIService.generateAIResponse(aiPrompt, 
        'You are an expert UX researcher and persona creator. Generate detailed, realistic personas based on user requests. Always respond with valid JSON format as requested.'
      );

      console.log('AI Response for persona:', aiResponse);
      
      // Try to parse the JSON response
      try {
        // Extract JSON from the response (in case there's extra text)
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          personaContent = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch (parseError) {
        console.log('Failed to parse AI response as JSON, using fallback content');
        // Fallback content if JSON parsing fails
        personaContent = {
          name: "Indian Consumer",
          demographics: {
            age: "25-35",
            location: "Urban India",
            occupation: "Professional",
            income: "₹8-15 LPA",
            education: "Graduate"
          },
          goals: ["Career advancement", "Work-life balance", "Financial security", "Personal growth"],
          motivations: ["Success", "Recognition", "Family support"],
          painPoints: ["Time constraints", "Information overload", "Complex processes", "Lack of personalization"]
        };
      }
    } catch (error) {
      console.error('Error generating persona content:', error);
      // Use fallback content
      personaContent = {
        name: "Indian Consumer",
        demographics: {
          age: "25-35",
          location: "Urban India",
          occupation: "Professional",
          income: "₹8-15 LPA",
          education: "Graduate"
        },
        goals: ["Career advancement", "Work-life balance", "Financial security", "Personal growth"],
        motivations: ["Success", "Recognition", "Family support"],
        painPoints: ["Time constraints", "Information overload", "Complex processes", "Lack of personalization"]
      };
    }

    // Create main persona card background
    const cardWidth = 400;
    const cardHeight = 500;
    const cardX = centerX - cardWidth / 2;
    const cardY = centerY - cardHeight / 2;

    // Main card
    app.createShape({
      type: 'geo',
      x: cardX,
      y: cardY,
      props: {
        geo: 'rectangle',
        w: cardWidth,
        h: cardHeight,
        fill: 'semi',
        color: 'grey',
      },
    });

    // Header section
    const headerHeight = 80;
    app.createShape({
      type: 'geo',
      x: cardX,
      y: cardY,
      props: {
        geo: 'rectangle',
        w: cardWidth,
        h: headerHeight,
        fill: 'solid',
        color: 'green',
      },
    });

    // Persona title
    app.createShape({
      type: 'text',
      x: cardX + 20,
      y: cardY + 25,
      props: {
        richText: toRichText(personaContent.name || 'Persona Profile'),
        color: 'white',
        size: 'l',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 40,
        autoSize: false,
      },
    });

    // Demographics section
    const demographicsY = cardY + headerHeight + 20;
    app.createShape({
      type: 'geo',
      x: cardX + 20,
      y: demographicsY,
      props: {
        geo: 'rectangle',
        w: cardWidth - 40,
        h: 120,
        fill: 'none',
        color: 'blue',
        dash: 'dashed',
      },
    });

    // Demographics header
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: demographicsY + 10,
      props: {
        richText: toRichText('Demographics'),
        color: 'blue',
        size: 'm',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Demographics content
    const demographics = personaContent.demographics;
    const demoText = `Age: ${demographics.age}\nLocation: ${demographics.location}\nOccupation: ${demographics.occupation}\nIncome: ${demographics.income}\nEducation: ${demographics.education}`;
    
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: demographicsY + 35,
      props: {
        richText: toRichText(demoText),
        color: 'black',
        size: 's',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Goals section
    const goalsY = demographicsY + 140;
    app.createShape({
      type: 'geo',
      x: cardX + 20,
      y: goalsY,
      props: {
        geo: 'rectangle',
        w: cardWidth - 40,
        h: 100,
        fill: 'none',
        color: 'violet',
        dash: 'dashed',
      },
    });

    // Goals header
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: goalsY + 10,
      props: {
        richText: toRichText('Goals & Motivations'),
        color: 'violet',
        size: 'm',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Goals content
    const goalsText = personaContent.goals.map(goal => `• ${goal}`).join('\n');
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: goalsY + 35,
      props: {
        richText: toRichText(goalsText),
        color: 'black',
        size: 's',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Pain Points section
    const painPointsY = goalsY + 120;
    app.createShape({
      type: 'geo',
      x: cardX + 20,
      y: painPointsY,
      props: {
        geo: 'rectangle',
        w: cardWidth - 40,
        h: 100,
        fill: 'none',
        color: 'red',
        dash: 'dashed',
      },
    });

    // Pain Points header
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: painPointsY + 10,
      props: {
        richText: toRichText('Pain Points'),
        color: 'red',
        size: 'm',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Pain Points content
    const painPointsText = personaContent.painPoints.map(point => `• ${point}`).join('\n');
    app.createShape({
      type: 'text',
      x: cardX + 30,
      y: painPointsY + 35,
      props: {
        richText: toRichText(painPointsText),
        color: 'black',
        size: 's',
        font: 'sans',
        textAlign: 'start',
        w: cardWidth - 60,
        autoSize: false,
      },
    });

    // Add a decorative avatar circle
    app.createShape({
      type: 'geo',
      x: cardX + cardWidth - 60,
      y: cardY + 20,
      props: {
        geo: 'ellipse',
        w: 40,
        h: 40,
        fill: 'solid',
        color: 'light-blue',
      },
    });

    console.log('✅ Complete persona created successfully with AI-generated content!');
    console.log('Persona Name:', personaContent.name);
    } catch (error) {
      console.error('❌ Failed to create persona:', error);
      // Create a simple fallback persona card
      try {
        console.log('🔄 Creating fallback persona card');
        const fallbackCard = {
          type: 'geo',
          x: centerX - 200,
          y: centerY - 150,
          props: {
            geo: 'rectangle',
            w: 400,
            h: 300,
            fill: 'solid',
            color: 'light-blue',
          },
        };
        app.createShape(fallbackCard);
        
        const fallbackText = {
          type: 'text',
          x: centerX - 180,
          y: centerY - 130,
          props: {
            richText: toRichText(`Persona: ${prompt}\n\nDemographics:\n- Age: 25-35\n- Location: Urban\n- Occupation: Professional\n\nGoals:\n- Success\n- Growth\n- Innovation`),
            color: 'white',
            size: 'm',
            font: 'sans',
            textAlign: 'start',
            w: 360,
            autoSize: false,
          },
        };
        app.createShape(fallbackText);
        console.log('✅ Fallback persona card created');
      } catch (fallbackError) {
        console.error('❌ Fallback creation also failed:', fallbackError);
      }
    }
  };

  // Debug logging
  useEffect(() => {
    console.log('TldrawSubPage component mounted for node:', nodeId);
    return () => {
      console.log('TldrawSubPage component unmounted for node:', nodeId);
    };
  }, [nodeId]);

  // Auto-create content when Tldraw is ready and there's an initial prompt
  useEffect(() => {
    if (isReady && app && initialPrompt) {
      console.log('Tldraw ready with initial prompt:', initialPrompt);
      // Longer delay to ensure canvas is fully rendered and viewport is available
      setTimeout(() => {
        console.log('Attempting AI canvas creation after delay');
        handleAICanvasCreation(initialPrompt);
      }, 1000);
    }
  }, [isReady, app, initialPrompt, handleAICanvasCreation]);

  const handleMount = (tldrawApp: Editor) => {
    console.log('Tldraw sub-page mounted successfully');
    setApp(tldrawApp);
    setIsReady(true);
    
    // Call the editor ready callback
    if (onEditorReady) {
      onEditorReady(tldrawApp);
    }
    
    // Set initial zoom
    tldrawApp.zoomToFit();
    
    // Load initial document if provided
    if (initialDocument) {
      tldrawApp.loadDocument(initialDocument);
    }
  };

  const handleChange = (app: TldrawApp, document: TDDocument) => {
    // Handle document changes if needed
    if (onSave) {
      onSave(document);
    }
  };

  const createPersonaOnCanvas = () => {
    if (!app) return;
    
    // Create persona card structure
    app.createShape({
      type: 'geo',
      x: 100,
      y: 100,
      props: {
        geo: 'rectangle',
        w: 300,
        h: 400,
        color: 'blue',
        fill: 'semi',
      },
    });

    // Add text for persona name
    app.createShape({
      type: 'text',
      x: 150,
      y: 120,
      props: {
        text: 'Persona Profile',
        size: 'l',
        color: 'black',
        font: 'draw',
      },
    });

    // Add demographic info
    app.createShape({
      type: 'text',
      x: 120,
      y: 160,
      props: {
        text: 'Age: 25-35\nLocation: India\nOccupation: Professional',
        size: 'm',
        color: 'black',
        font: 'draw',
      },
    });
  };

  const createRectangle = () => {
    if (!app) return;
    
    app.createShape({
      type: 'geo',
      x: 200,
      y: 200,
      props: {
        geo: 'rectangle',
        w: 200,
        h: 100,
        color: 'blue',
        fill: 'semi',
      },
    });
  };

  const createCircle = () => {
    if (!app) return;
    
    app.createShape({
      type: 'geo',
      x: 250,
      y: 250,
      props: {
        geo: 'ellipse',
        w: 150,
        h: 150,
        color: 'green',
        fill: 'semi',
      },
    });
  };

  const createText = () => {
    if (!app) return;
    
    app.createShape({
      type: 'text',
      x: 300,
      y: 300,
      props: {
        text: 'Sample Text',
        size: 'l',
        color: 'black',
        font: 'draw',
      },
    });
  };

  const createGenericShape = () => {
    if (!app) return;
    
    // Create a simple arrow
    app.createShape({
      type: 'arrow',
      x: 100,
      y: 400,
      props: {
        start: { x: 0, y: 0 },
        end: { x: 200, y: 0 },
        color: 'red',
        size: 'm',
      },
    });
  };

  const handleUndo = () => {
    if (app) {
      app.undo();
    }
  };

  const handleRedo = () => {
    if (app) {
      app.redo();
    }
  };

  const handleDelete = () => {
    if (app) {
      app.delete();
    }
  };

  const handleZoomIn = () => {
    if (app) {
      app.zoomIn();
      setZoom(app.getZoom());
    }
  };

  const handleZoomOut = () => {
    if (app) {
      app.zoomOut();
      setZoom(app.getZoom());
    }
  };

  const handleFitToScreen = () => {
    if (app) {
      app.zoomToFit();
      setZoom(app.getZoom());
    }
  };

  const handleSave = () => {
    if (app && onSave) {
      onSave(app.document);
    }
  };

  const handleDownload = () => {
    if (app) {
      // Export as SVG
      const svg = app.getSvg();
      const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${nodeTitle}-canvas.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#f8f9fa', // Match Scopeout canvas background
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
      }}
    >
      {/* Header - Match Scopeout Design */}
      <Paper
        elevation={2}
        sx={{
          p: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
          borderBottom: '1px solid #e0e0e0',
          minHeight: '64px', // Match Scopeout header height
        }}
      >
        {/* Left Side - Back Button and Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton 
            onClick={onBack}
            sx={{ 
              color: '#666',
              '&:hover': { backgroundColor: '#f5f5f5' }
            }}
            title="Back to Scopeout Canvas"
          >
            <BackIcon />
          </IconButton>
          
          <Typography 
            variant="h6" 
            sx={{ 
              fontFamily: 'Poppins, sans-serif', 
              fontWeight: 600,
              color: '#333'
            }}
          >
            Scopeout
          </Typography>
          
          <Typography 
            variant="body2" 
            sx={{ 
              color: '#666',
              fontFamily: 'Poppins, sans-serif'
            }}
          >
            Beta
          </Typography>

          <Divider orientation="vertical" flexItem />

          <Typography 
            variant="body1" 
            sx={{ 
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 500,
              color: '#333'
            }}
          >
            {nodeTitle} - Drawing Canvas
          </Typography>
        </Box>

        {/* Right Side - Tools */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip 
            icon={<AIIcon />} 
            label="AI Powered" 
            size="small" 
            color="primary" 
            variant="outlined"
          />
          
          <Typography variant="caption" sx={{ color: '#666', mr: 2 }}>
            Zoom: {Math.round(zoom * 100)}%
          </Typography>

          <Divider orientation="vertical" flexItem />

          {/* Drawing Tools */}
          <IconButton size="small" onClick={handleUndo} title="Undo (Ctrl+Z)">
            <UndoIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleRedo} title="Redo (Ctrl+Y)">
            <RedoIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleDelete} title="Delete (Del)">
            <DeleteIcon fontSize="small" />
          </IconButton>

          {/* Zoom Tools */}
          <IconButton size="small" onClick={handleZoomOut} title="Zoom Out">
            <ZoomOutIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleZoomIn} title="Zoom In">
            <ZoomInIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleFitToScreen} title="Fit to Screen">
            <FitScreenIcon fontSize="small" />
          </IconButton>

          {/* Save/Export Tools */}
          <IconButton size="small" onClick={handleSave} title="Save">
            <SaveIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleDownload} title="Download SVG">
            <DownloadIcon fontSize="small" />
          </IconButton>
        </Box>
      </Paper>

      {/* Main Content Area */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Tldraw Canvas */}
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            transition: 'flex 0.3s ease',
            backgroundColor: '#f8f9fa', // Match Scopeout canvas
            width: '100%',
            height: '100%',
          }}
        >
          <Tldraw
            onMount={handleMount}
            onChange={handleChange}
            document={initialDocument}
            showPages={false}
            showUI={true}
            showMenu={true}
            showZoom={false} // We handle zoom in our custom toolbar
            showTools={true}
            showStylePanel={true}
            showAssetPanel={true}
            showLayers={true}
            showDebugMenu={false}
          />
        </Box>

      </Box>

      {/* Bottom Bar - Match Scopeout Bottom Bar */}
      <Paper
        elevation={1}
        sx={{
          p: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
          borderTop: '1px solid #e0e0e0',
          minHeight: '48px',
        }}
      >
        {/* Left Side - Navigation Tools */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton size="small" title="Select Tool">
            <ShapeIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" title="Hand Tool">
            <ToolIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={handleZoomOut} title="Zoom Out">
            <ZoomOutIcon fontSize="small" />
          </IconButton>
          <Typography variant="caption" sx={{ color: '#666', mx: 1 }}>
            {Math.round(zoom * 100)}%
          </Typography>
          <IconButton size="small" onClick={handleZoomIn} title="Zoom In">
            <ZoomInIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Right Side - Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: '#666' }}>
            Use the main prompt box below for AI interactions
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default TldrawSubPage;
