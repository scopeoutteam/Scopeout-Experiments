import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Box, IconButton, Typography, Paper, TextField, InputAdornment, Divider, Chip } from '@mui/material';
import {
  Close as CloseIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  Delete as DeleteIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  FitScreen as FitScreenIcon,
  Save as SaveIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  SmartToy as AIIcon,
  Palette as PaletteIcon,
  ShapeLineOutlined as ShapeIcon,
  TextFields as TextIcon,
  Image as ImageIcon,
  Handyman as ToolIcon,
} from '@mui/icons-material';
import { Tldraw, TldrawApp, TDDocument, TldrawAppProps, TLUiOverrides, TLComponents } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';

interface InlineDrawingCanvasProps {
  nodeId: string;
  nodeTitle: string;
  onClose: () => void;
  onSave?: (document: TDDocument) => void;
  initialDocument?: TDDocument;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

const InlineDrawingCanvas: React.FC<InlineDrawingCanvasProps> = ({
  nodeId,
  nodeTitle,
  onClose,
  onSave,
  initialDocument,
}) => {
  const [app, setApp] = useState<TldrawApp | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLDivElement>(null);
  
  // AI Agent state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [showAiPanel, setShowAiPanel] = useState(true);

  const handleMount = (tldrawApp: TldrawApp) => {
    setApp(tldrawApp);
    setIsReady(true);
    
    // Set initial zoom
    tldrawApp.zoomToFit();
    
    // Load initial document if provided
    if (initialDocument) {
      tldrawApp.loadDocument(initialDocument);
    }
  };

  // AI Agent functionality
  const handleAiPrompt = useCallback(async () => {
    if (!aiPrompt.trim() || !app || isAiProcessing) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: aiPrompt,
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    setAiPrompt('');
    setIsAiProcessing(true);

    try {
      // Create AI response
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `I'll help you create "${aiPrompt}" on the canvas. Let me use the available tools to draw this for you.`,
        timestamp: new Date(),
      };

      setChatHistory(prev => [...prev, aiMessage]);

      // Simulate AI processing and canvas manipulation
      setTimeout(() => {
        // Here we would integrate with actual AI service to manipulate the canvas
        // For now, we'll create a simple example based on the prompt
        if (aiPrompt.toLowerCase().includes('persona')) {
          createPersonaOnCanvas();
        } else if (aiPrompt.toLowerCase().includes('rectangle') || aiPrompt.toLowerCase().includes('box')) {
          createRectangle();
        } else if (aiPrompt.toLowerCase().includes('circle') || aiPrompt.toLowerCase().includes('oval')) {
          createCircle();
        } else if (aiPrompt.toLowerCase().includes('text') || aiPrompt.toLowerCase().includes('label')) {
          createText();
        } else {
          createGenericShape();
        }

        const completionMessage: ChatMessage = {
          id: (Date.now() + 2).toString(),
          type: 'ai',
          content: `Done! I've created the requested elements on the canvas. You can now modify them using the drawing tools.`,
          timestamp: new Date(),
        };

        setChatHistory(prev => [...prev, completionMessage]);
        setIsAiProcessing(false);
      }, 2000);

    } catch (error) {
      console.error('AI processing error:', error);
      setIsAiProcessing(false);
    }
  }, [aiPrompt, app, isAiProcessing]);

  const createPersonaOnCanvas = () => {
    if (!app) return;
    
    // Create persona card structure
    const personaCard = app.createShape({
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
        align: 'start',
        verticalAlign: 'start',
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
        align: 'start',
        verticalAlign: 'start',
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
        align: 'start',
        verticalAlign: 'start',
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

  const handleChange = (app: TldrawApp, document: TDDocument) => {
    // Handle document changes if needed
    if (onSave) {
      onSave(document);
    }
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
      a.download = `${nodeTitle}-persona.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Box
      ref={canvasRef}
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#f8f9fa',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header with tools */}
      <Paper
        elevation={2}
        sx={{
          p: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
            Level 2 Canvas - {nodeTitle}
          </Typography>
          <Chip 
            icon={<AIIcon />} 
            label="AI Powered" 
            size="small" 
            color="primary" 
            variant="outlined"
          />
          <Typography variant="caption" sx={{ color: '#666' }}>
            Zoom: {Math.round(zoom * 100)}%
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {/* AI Panel Toggle */}
          <IconButton 
            size="small" 
            onClick={() => setShowAiPanel(!showAiPanel)}
            title={showAiPanel ? "Hide AI Panel" : "Show AI Panel"}
            color={showAiPanel ? "primary" : "default"}
          >
            <AIIcon fontSize="small" />
          </IconButton>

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

          {/* Close Button */}
          <IconButton size="small" onClick={onClose} title="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Paper>

      {/* Main Content Area */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Tldraw Canvas */}
        <Box
          sx={{
            flex: showAiPanel ? 0.7 : 1,
            position: 'relative',
            overflow: 'hidden',
            transition: 'flex 0.3s ease',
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

        {/* AI Panel */}
        {showAiPanel && (
          <Paper
            elevation={1}
            sx={{
              flex: 0.3,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'white',
              borderLeft: '1px solid #e0e0e0',
            }}
          >
            {/* AI Panel Header */}
            <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
              <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600, mb: 1 }}>
                AI Assistant
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Describe what you want to create and I'll draw it for you!
              </Typography>
            </Box>

            {/* Chat History */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
              {chatHistory.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AIIcon sx={{ fontSize: 48, color: '#ccc', mb: 2 }} />
                  <Typography variant="body2" sx={{ color: '#999' }}>
                    Start by asking me to create something!
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#ccc', display: 'block', mt: 1 }}>
                    Try: "Create a persona", "Draw a rectangle", "Add some text"
                  </Typography>
                </Box>
              ) : (
                chatHistory.map((message) => (
                  <Box
                    key={message.id}
                    sx={{
                      mb: 2,
                      display: 'flex',
                      justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <Box
                      sx={{
                        maxWidth: '80%',
                        p: 2,
                        borderRadius: 2,
                        backgroundColor: message.type === 'user' ? '#e3f2fd' : '#f5f5f5',
                        border: `1px solid ${message.type === 'user' ? '#bbdefb' : '#e0e0e0'}`,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontFamily: 'Poppins, sans-serif' }}>
                        {message.content}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999', display: 'block', mt: 0.5 }}>
                        {message.timestamp.toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
                ))
              )}
              {isAiProcessing && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontFamily: 'Poppins, sans-serif', fontStyle: 'italic' }}>
                      AI is creating your design...
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>

            {/* AI Prompt Input */}
            <Box sx={{ p: 2, borderTop: '1px solid #e0e0e0' }}>
              <TextField
                fullWidth
                placeholder="Describe what you want to create..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAiPrompt();
                  }
                }}
                disabled={isAiProcessing}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleAiPrompt}
                        disabled={!aiPrompt.trim() || isAiProcessing}
                        color="primary"
                      >
                        <SendIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  },
                }}
              />
            </Box>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default InlineDrawingCanvas;
