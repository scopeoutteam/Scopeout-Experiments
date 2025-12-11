import React, { useState, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Box,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemText,
  Divider,
  Button,
  TextField,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LinkIcon from '@mui/icons-material/Link';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckIcon from '@mui/icons-material/Check';
import { ArrowForwardRounded, ArrowUpward, BookmarkAddOutlined, DriveFolderUploadOutlined, HubOutlined } from '@mui/icons-material';
import FullScreenTldraw from './FullScreenTldraw';
import InlineDrawingCanvas from './InlineDrawingCanvas';
import TldrawSubPage from './TldrawSubPage';
import SimpleTldrawTest from './SimpleTldrawTest';

interface BlankNodeData {
  id: string;
  title: string;
  blockType: 'canvas' | 'ask' | 'agentic';
  onDelete: (nodeId: string) => void;
  onReplaceWithImageNode?: (nodeId: string, imageData: unknown[], position: { x: number; y: number }) => void;
  onCopyNode?: (nodeData: BlankNodeData, position: { x: number; y: number }) => void;
  onCutNode?: (nodeData: BlankNodeData) => void;
  onPasteNode?: (position: { x: number; y: number }) => void;
  onTitleChange?: (title: string) => void;
  onBlockTypeChange?: (nodeId: string, blockType: 'canvas' | 'ask' | 'agentic') => void;
  onOpenTldrawCanvas?: (nodeId: string, nodeTitle: string, originalPrompt?: string) => void;
  originalPrompt?: string;
  isExpanded?: boolean;
  state?: 'default' | 'hover' | 'clicked' | 'menu-open' | 'uploading' | 'uploaded' | 'ai-generated';
  uploadedFiles?: Array<{ name: string; type: string; id: string }>;
  aiContent?: string;
  clipboardContent?: any;
  isCut?: boolean;
}

const BlankNode: React.FC<NodeProps<any>> = (props) => {
  const { data, id } = props as { data: BlankNodeData; id: string };
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(data.title || 'Untitled');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [nodeState, setNodeState] = useState(data.state || 'default');
  const [aiContent, setAiContent] = useState(data.aiContent || '');
  const [currentBlockType, setCurrentBlockType] = useState(data.blockType || data.currentBlockType || 'canvas');
  const [modeMenuAnchor, setModeMenuAnchor] = useState<null | HTMLElement>(null);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showFullScreenTldraw, setShowFullScreenTldraw] = useState(false);
  const [showInlineDrawing, setShowInlineDrawing] = useState(false);

  const nodeRef = useRef<HTMLDivElement>(null);

  const handleDelete = () => {
    data.onDelete(id);
  };

  const handleTitleEdit = () => {
    setIsEditing(true);
  };

  const handleTitleSave = () => {
    setIsEditing(false);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setIsClicked(true);
    setNodeState('menu-open');
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setIsClicked(false);
    setNodeState('default');
  };

  const handleMouseEnter = () => {
    // Clear any pending timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }

    setIsHovered(true);
    if (nodeState === 'default') {
      setNodeState('hover');
    }
  };

  const handleMouseLeave = (event: React.MouseEvent) => {
    // Check if the mouse is moving to a floating element
    const relatedTarget = event.relatedTarget as HTMLElement;
    const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
    let isMovingToFloatingElement = false;

    floatingElements.forEach(element => {
      if (element.contains(relatedTarget)) {
        isMovingToFloatingElement = true;
      }
    });

    // Only hide hover state if not moving to a floating element
    if (!isMovingToFloatingElement) {
      // Add a small delay to prevent flickering
      const timeout = setTimeout(() => {
        setIsHovered(false);
        if (nodeState === 'hover') {
          setNodeState('default');
        }
      }, 100);
      setHoverTimeout(timeout);
    }
  };

  const handleFloatingElementMouseEnter = () => {
    // Clear any pending timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }

    // Keep hover state active when hovering over floating elements
    setIsHovered(true);
    if (nodeState === 'default') {
      setNodeState('hover');
    }
  };

  const handleFloatingElementMouseLeave = (event: React.MouseEvent) => {
    // Check if moving back to the main node
    const relatedTarget = event.relatedTarget as HTMLElement;
    const isMovingToNode = nodeRef.current?.contains(relatedTarget);

    if (!isMovingToNode) {
      // Add a small delay to prevent flickering
      const timeout = setTimeout(() => {
        setIsHovered(false);
        if (nodeState === 'hover') {
          setNodeState('default');
        }
      }, 100);
      setHoverTimeout(timeout);
    }
  };

  const handleClick = () => {
    if (nodeState === 'default' || nodeState === 'hover') {
      setIsClicked(true);
      setNodeState('clicked');
    }

    setTimeout(() => {
      const handleGlobalClick = (event: MouseEvent) => {
        const target = event.target as Node;
        const isClickInsideNode = nodeRef.current?.contains(target);
        const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
        let isClickOnFloatingElement = false;

        floatingElements.forEach(element => {
          if (element.contains(target)) {
            isClickOnFloatingElement = true;
          }
        });

        if (!isClickInsideNode && !isClickOnFloatingElement) {
          setIsClicked(false);
          if (nodeState === 'clicked' || nodeState === 'hover') {
            setNodeState('default');
          }
          document.removeEventListener('click', handleGlobalClick);
        }
      };

      document.addEventListener('click', handleGlobalClick);
    }, 100);
  };

  const handleFileSelect = (event: React.MouseEvent) => {
    event.stopPropagation();
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = '.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.png,.gif';

    fileInput.onchange = async (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        const filesArray = Array.from(target.files);

        const validFiles = filesArray.filter(
          (file) =>
            file.type.startsWith("image/") ||
            file.type.startsWith("video/") ||
            file.type === "application/pdf" ||
            file.type.includes("document") ||
            file.type === "text/plain"
        );

        if (validFiles.length === 0) {
          alert("Please select valid image, video, or document files.");
          return;
        }

        const imageDataPromises = validFiles.map(
          (file): Promise<{
            file: File;
            url: string;
            name: string;
            type: string;
          }> => {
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
          console.log(props);
          const currentPosition = { x: (props as any).positionAbsoluteX || 100, y: (props as any).positionAbsoluteY || 100 };

          if (data.onReplaceWithImageNode) {
            data.onReplaceWithImageNode(id, imageData, currentPosition);
          }
        } catch (error) {
          console.error("Error processing files:", error);
          alert("Error processing files. Please try again.");
        }
      }
    };

    fileInput.click();
  };

  const handleSummarize = () => {
    setNodeState('ai-generated');
    setAiContent('This is a comprehensive Product Requirements Document (PRD) for the Rewards system. The document outlines the key features, user stories, technical requirements, and success metrics for implementing a robust rewards and loyalty program. Key highlights include user engagement strategies, gamification elements, and integration with existing systems.');
  };

  const handleRefresh = () => {
    setAiContent('Updated AI-generated content with refreshed insights and recommendations for the Rewards system implementation.');
  };

  const handleCopyNode = () => {
    if (data.onCopyNode) {
      const currentPosition = {
        x: (props as any).positionAbsoluteX || (props as any).xPos || 100,
        y: (props as any).positionAbsoluteY || (props as any).yPos || 100
      };

      // Create a copy of the current node data
      const nodeDataCopy: BlankNodeData = {
        id: `blank-node-${Date.now()}`,
        title: title,
        blockType: currentBlockType,
        onDelete: data.onDelete,
        onReplaceWithImageNode: data.onReplaceWithImageNode,
        onCopyNode: data.onCopyNode,
        onCutNode: data.onCutNode,
        onPasteNode: data.onPasteNode,
        onBlockTypeChange: data.onBlockTypeChange,
        isExpanded: data.isExpanded,
        state: data.state,
        uploadedFiles: data.uploadedFiles,
        aiContent: data.aiContent,
      };

      data.onCopyNode(nodeDataCopy, currentPosition);
    }
  };

  const handleCutNode = () => {
    if (data.onCutNode) {
      // Create node data for clipboard
      const nodeDataForClipboard: BlankNodeData = {
        id: id,
        title: title,
        blockType: currentBlockType,
        onDelete: data.onDelete,
        onReplaceWithImageNode: data.onReplaceWithImageNode,
        onCopyNode: data.onCopyNode,
        onCutNode: data.onCutNode,
        onPasteNode: data.onPasteNode,
        onBlockTypeChange: data.onBlockTypeChange,
        isExpanded: data.isExpanded,
        state: data.state,
        uploadedFiles: data.uploadedFiles,
        aiContent: data.aiContent,
        isCut: true,
      };

      data.onCutNode(nodeDataForClipboard);
    }
  };

  const handlePasteNode = () => {
    if (data.onPasteNode && data.clipboardContent) {
      const currentPosition = {
        x: (props as any).positionAbsoluteX || (props as any).xPos || 100,
        y: (props as any).positionAbsoluteY || (props as any).yPos || 100
      };
      data.onPasteNode(currentPosition);
    }
  };

  const handleBlockTypeChange = (newBlockType: 'canvas' | 'ask' | 'agentic') => {
    setCurrentBlockType(newBlockType);
    if (data.onBlockTypeChange) {
      data.onBlockTypeChange(id, newBlockType);
    }
  };

  const handleModeMenuOpen = (event: React.MouseEvent<SVGSVGElement>) => {
    event.stopPropagation();
    setModeMenuAnchor(event.currentTarget as any);
  };

  const handleModeMenuClose = () => {
    setModeMenuAnchor(null);
  };

  const handleModeSelect = (mode: 'canvas' | 'ask' | 'agentic') => {
    // If switching to ask or agentic mode, dispatch event to transform to AskMode immediately
    if (mode === 'ask' || mode === 'agentic') {
      console.log('Dispatching createAskModeNode event for node:', id, 'mode:', mode);
      
      // Use setTimeout to ensure the event is dispatched after the current render cycle
      setTimeout(() => {
        const createAskModeEvent = new CustomEvent('createAskModeNode', {
          detail: { 
            nodeId: id,
            title: title,
            mode: mode,
            position: { x: 0, y: 0 } // Will be positioned by the parent
          }
        });
        window.dispatchEvent(createAskModeEvent);
      }, 100);
    }
    
    handleBlockTypeChange(mode);
    handleModeMenuClose();
  };

  const handleArrowClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    console.log('Arrow clicked - triggering Tldraw sub-page with prompt:', data.originalPrompt);
    console.log('Available data keys:', Object.keys(data));
    console.log('onOpenTldrawCanvas callback:', data.onOpenTldrawCanvas);
    console.log('Node ID:', id, 'Title:', title);
    
    // Instead of setting local state, call a callback to the parent
    if (data.onOpenTldrawCanvas) {
      console.log('Calling onOpenTldrawCanvas callback...');
      data.onOpenTldrawCanvas(id, title, data.originalPrompt);
    } else {
      console.error('❌ onOpenTldrawCanvas callback not available!');
    }
  };

  const handleCloseFullScreenTldraw = () => {
    setShowFullScreenTldraw(false);
  };

  const handleCloseInlineDrawing = () => {
    setShowInlineDrawing(false);
  };

  // Add keyboard event listener for copy/cut/paste shortcuts
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isClicked) {
        if ((event.metaKey || event.ctrlKey) && event.key === 'c') {
          event.preventDefault();
          handleCopyNode();
        } else if ((event.metaKey || event.ctrlKey) && event.key === 'x') {
          event.preventDefault();
          handleCutNode();
        } else if ((event.metaKey || event.ctrlKey) && event.key === 'v') {
          event.preventDefault();
          handlePasteNode();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isClicked]);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  const menuItems = [
    {
      text: 'Copy',
      shortcut: 'cmd+c',
      icon: <ContentCopyIcon />,
      action: handleCopyNode,
      disabled: false
    },
    {
      text: 'Cut',
      shortcut: 'cmd+x',
      icon: <ContentCopyIcon />,
      action: handleCutNode,
      disabled: false
    },
    {
      text: 'Paste',
      shortcut: 'cmd+v',
      icon: <ContentCopyIcon />,
      action: handlePasteNode,
      disabled: !data.clipboardContent
    },
    { text: 'Duplicate', shortcut: 'cmd+d', icon: <ContentCopyIcon />, action: handleCopyNode, disabled: false },
    { text: 'Copy link to node', shortcut: '', icon: <LinkIcon />, action: null, disabled: false },
    { text: 'Delete', shortcut: 'backspace', icon: <CloseIcon />, action: handleDelete, disabled: false },
    { text: 'Add comment', shortcut: '', icon: <AddIcon />, action: null, disabled: false },
    { text: 'Wrap in a section', shortcut: '', icon: <AddIcon />, action: null, disabled: false },
    { text: 'Save as template', shortcut: '', icon: <ContentCopyIcon />, action: null, disabled: false },
    { text: 'Reset Node', shortcut: '', icon: <RefreshIcon />, action: null, disabled: false },
  ];

  const modeOptions = [
    {
      value: 'canvas' as const,
      label: 'Canvas',
      description: 'Create and organize content'
    },
    {
      value: 'ask' as const,
      label: 'Ask',
      description: 'Ask questions and get answers'
    },
    {
      value: 'agentic' as const,
      label: 'Agent',
      description: 'AI-powered automation'
    },
  ];

  const renderContent = () => {
    // Check if this is an AI-generated canvas node
    const isAIGeneratedCanvas = (data.state === 'ai-generated' || data.aiContent) && currentBlockType === 'canvas';
    
    switch (nodeState) {
      case 'ai-generated':
        // For AI-generated canvas nodes, show canvas preview instead of text content
        if (isAIGeneratedCanvas) {
          return (
            <Box sx={{ p: 2 }}>
              {/* Canvas Preview */}
              <Box 
                onClick={handleArrowClick}
                sx={{
                  width: '100%',
                  height: '120px',
                  backgroundColor: '#f8f9fa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: '#f0f8ff',
                    border: '1px solid #1976d2',
                  }
                }}
              >
                {/* Canvas Preview Content */}
                <Box sx={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                  backgroundSize: '20px 20px',
                  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 1
                }}>
                  {/* Canvas Icon */}
                  <Box sx={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#e3f2fd',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ArrowForwardRounded sx={{ fontSize: 24, color: '#1976d2' }} />
                  </Box>
                  
                  {/* Canvas Text */}
                  <Typography variant="body2" sx={{
                    color: '#666',
                    fontSize: '12px',
                    textAlign: 'center',
                    fontWeight: 500
                  }}>
                    Canvas Ready
                  </Typography>
                  
                  {/* AI Content Preview */}
                  {data.aiContent && (
                    <Typography variant="caption" sx={{
                      color: '#999',
                      fontSize: '10px',
                      textAlign: 'center',
                      maxWidth: '90%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {data.aiContent.substring(0, 50)}...
                    </Typography>
                  )}
                </Box>
                
                {/* Click to Open Button */}
                <Box 
                  onClick={handleArrowClick}
                  sx={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    backgroundColor: '#1976d2',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: '#1565c0',
                    }
                  }}
                >
                  Click to open
                </Box>
              </Box>
            </Box>
          );
        }
        
        // For non-canvas AI-generated nodes, show text content
        return (
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" sx={{
              lineHeight: 1.6,
              color: '#333',
              whiteSpace: 'pre-line'
            }}>
              {aiContent}
            </Typography>
          </Box>
        );

      case 'clicked':
      default:
        // Show canvas preview for AI-generated canvas nodes instead of the three options
        if (isAIGeneratedCanvas) {
          return (
            <Box sx={{ p: 2 }}>
              {/* Canvas Preview */}
              <Box sx={{
                width: '100%',
                height: '120px',
                backgroundColor: '#f8f9fa',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {/* Canvas Preview Content */}
                <Box sx={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                  backgroundSize: '20px 20px',
                  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 1
                }}>
                  {/* Canvas Icon */}
                  <Box sx={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#e3f2fd',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ArrowForwardRounded sx={{ fontSize: 24, color: '#1976d2' }} />
                  </Box>
                  
                  {/* Canvas Text */}
                  <Typography variant="body2" sx={{
                    color: '#666',
                    fontSize: '12px',
                    textAlign: 'center',
                    fontWeight: 500
                  }}>
                    Canvas Ready
                  </Typography>
                  
                  {/* AI Content Preview */}
                  {data.aiContent && (
                    <Typography variant="caption" sx={{
                      color: '#999',
                      fontSize: '10px',
                      textAlign: 'center',
                      maxWidth: '90%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {data.aiContent.substring(0, 50)}...
                    </Typography>
                  )}
                </Box>
                
                {/* Click to Open Button */}
                <Box 
                  onClick={handleArrowClick}
                  sx={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    backgroundColor: '#1976d2',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: '#1565c0',
                    }
                  }}
                >
                  Click to open
                </Box>
              </Box>
            </Box>
          );
        }
        
        return (
          <Box sx={{ p: 2 }}>
            {/* Common content options for all block types */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Button
                variant="text"
                startIcon={<DriveFolderUploadOutlined />}
                onClick={handleFileSelect}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Upload files
              </Button>
              <Button
                variant="text"
                startIcon={<LinkIcon />}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Link
              </Button>
              <Button
                variant="text"
                startIcon={<HubOutlined />}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Connect external tools
              </Button>
            </Box>

            {/* Block type specific bottom section */}
            <Box sx={{
              borderTop: "1px solid #eee",
              ml: -2,
              mr: -2,
              mt: 4,
            }}>
              {currentBlockType === 'canvas' && (
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1,
                  pb: 0,
                }}>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}>
                    <AddIcon sx={{ fontSize: 16 }} />
                    <Box onClick={(e: React.MouseEvent<HTMLDivElement>) => handleModeMenuOpen(e as any)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                      <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>Canvas</Typography>
                      <KeyboardArrowDownIcon
                        sx={{ fontSize: 16, cursor: 'pointer' }}
                      />
                    </Box>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={handleArrowClick}
                    sx={{
                      mt: 0.5,
                      backgroundColor: '#f5f5f5',
                      width: 28,
                      height: 28,
                      '&:hover': {
                        backgroundColor: '#f0f0f0',
                      },
                    }}
                  >
                    <ArrowForwardRounded sx={{ fontSize: 22, color: '#000' }} />
                  </IconButton>
                </Box>
              )}

              {(currentBlockType === 'ask' || currentBlockType === 'agentic') && (
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  width: '100%',
                  p: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '100px'
                }}>
                  <Typography variant="body2" sx={{ color: '#666', textAlign: 'center' }}>
                    Transforming to {currentBlockType === 'ask' ? 'Ask' : 'Agentic'} mode...
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        );
    }
  };


  // If inline drawing should be shown, render it (fallback)
  if (showInlineDrawing) {
    return (
      <InlineDrawingCanvas
        nodeId={id}
        nodeTitle={title}
        onClose={handleCloseInlineDrawing}
      />
    );
  }

  // If full-screen tldraw should be shown, render it (fallback)
  if (showFullScreenTldraw) {
    return (
      <FullScreenTldraw
        nodeId={id}
        nodeTitle={title}
        onClose={handleCloseFullScreenTldraw}
      />
    );
  }

  return (
    <Box
      ref={nodeRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      sx={{
        width: 250,
        minHeight: 250,
        backgroundColor: data.isCut ? '#f5f5f5' : '#fff',
        borderRadius: '12px',
        border: data.isCut ? '1px dashed #999' : '1px solid #e0e0e0',
        boxShadow: data.isCut ? '0 6px 24px rgba(110, 110, 110, 0.12), 0 2px 8px rgba(0, 0, 0, 0.05)' : '0 2px 8px rgba(0, 0, 0, 0.1)',
        overflow: 'visible',
        position: 'relative',
        cursor: 'pointer',
        opacity: data.isCut ? 0.7 : 1,
      }}
    >
      {/* Floating Action Icons - Visible on hover/click */}
      {(isHovered || isClicked) && (
        <Box
          data-floating-element="true"
          onMouseEnter={handleFloatingElementMouseEnter}
          onMouseLeave={handleFloatingElementMouseLeave}
          sx={{
            position: 'absolute',
            top: -40,
            right: 0,
            display: 'flex',
            gap: 0.5,
            zIndex: 1000,
            borderRadius: '20px',
            padding: '2px',
            border: '1px solid #e0e0e0'
          }}
        >
          <IconButton size="small" sx={{
            backgroundColor: '#f8f9fa',
            width: 28,
            height: 28,
            '&:hover': { backgroundColor: '#e9ecef' }
          }}>
            <VisibilityIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={handleCopyNode}
            sx={{
              backgroundColor: '#f8f9fa',
              width: 28,
              height: 28,
              '&:hover': { backgroundColor: '#e9ecef' }
            }}
          >
            <ContentCopyIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <IconButton size="small" onClick={handleDelete} sx={{
            backgroundColor: '#f8f9fa',
            width: 28,
            height: 28,
            '&:hover': { backgroundColor: '#e9ecef' }
          }}>
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      )}


      {/* Left Handle - Target (receives connections) */}
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-left-target`}
        style={{
          background: '#2B776E',
          left: -8,
          top: '50%',
          width: 16,
          height: 16,
          border: '3px solid #fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          opacity: (isHovered || isClicked) ? 1 : 0.8,
          transform: 'translateY(-50%)',
          zIndex: 1000,
          cursor: 'crosshair',
        }}
      />

      {/* Right Handle - Source (initiates connections) */}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-right-source`}
        style={{
          background: '#2B776E',
          right: -8,
          top: '50%',
          width: 16,
          height: 16,
          border: '3px solid #fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          opacity: (isHovered || isClicked) ? 1 : 0.8,
          transform: 'translateY(-50%)',
          zIndex: 1000,
          cursor: 'crosshair',
        }}
      />

      {/* Menu Button - Visible when clicked */}
      {isClicked && (
        <Box
          data-floating-element="true"
          onMouseEnter={handleFloatingElementMouseEnter}
          onMouseLeave={handleFloatingElementMouseLeave}
          sx={{
            position: 'absolute',
            top: -110,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000
          }}
        >
          {(nodeState === 'uploading' || nodeState === 'uploaded' || nodeState === 'ai-generated') ? (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              backgroundColor: '#fff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              borderRadius: 1,
              border: '1px solid #e0e0e0',
              '&:hover': { backgroundColor: '#f8f9fa' }
            }}>
              {nodeState === 'uploaded' && (
                <Button
                  size="small"
                  onClick={handleSummarize}
                  sx={{ textTransform: 'none', fontSize: '0.75rem', color: '#666' }}
                >
                  Summarize
                </Button>
              )}
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 36,
                height: 30,
              }}>
                <DownloadIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton sx={{
                width: 36,
                height: 30,
              }}>
                <BookmarkAddOutlined sx={{ fontSize: 16 }} />
              </IconButton>
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 36,
                height: 30,
              }} onClick={handleMenuOpen}>
                <MoreVertIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          ) : <IconButton
            onClick={handleMenuOpen}
            sx={{
              backgroundColor: '#fff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              width: 36,
              height: 36,
              borderRadius: 1,
              border: '1px solid #e0e0e0',
              '&:hover': { backgroundColor: '#f8f9fa' }
            }}
          >
            <MoreVertIcon sx={{ fontSize: 20 }} />
          </IconButton>}
        </Box>
      )}

      {/* Header */}
      <Box sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pb: 0,
      }}>
        <Box sx={{ display: 'flex', justifyContent: "space-between", alignItems: 'center', gap: 1, flex: 1, background: "#EDEFF0", borderRadius: "4px", p: 1 }}>
          {isEditing ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  // Trigger auto-save on title change
                  if (data.onTitleChange) {
                    data.onTitleChange(e.target.value);
                  }
                }}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  background: "#EDEFF0",
                  width: '100%'
                }}
                onBlur={handleTitleSave}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleTitleSave();
                  }
                }}
                autoFocus
              />
            </Box>
          ) : (
            <Typography
              variant="body2"
              onClick={handleTitleEdit}
              sx={{
                fontWeight: 400,
                width: '100%',
                color: '#666',
                cursor: 'pointer',
                fontStyle: "italic",
                '&:hover': { textDecoration: 'underline' }
              }}
            >
              {title}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Content */}
      {renderContent()}

      {/* AI Generated Content Footer */}
      {nodeState === 'ai-generated' && (
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderTop: '1px solid #e0e0e0',
          backgroundColor: '#f8f9fa'
        }}>
          <IconButton size="small" onClick={handleRefresh}>
            <RefreshIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flex: 1
          }}>
            <AddIcon sx={{ fontSize: 16 }} />
            <Typography variant="body2">
              {currentBlockType === 'ask' ? 'Ask' :
                currentBlockType === 'agentic' ? 'Agent' : 'Canvas'}
            </Typography>
          </Box>
          <KeyboardArrowRightIcon sx={{ fontSize: 16 }} />
        </Box>
      )}

      {/* Mode Selection Dropdown */}
      <Menu
        anchorEl={modeMenuAnchor}
        open={Boolean(modeMenuAnchor)}
        onClose={handleModeMenuClose}
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            minWidth: 200,
            backgroundColor: '#fff',
            color: '#333',
            border: '1px solid #e0e0e0',
          }
        }}
      >
        <Box sx={{ p: 1 }}>
          {modeOptions.map((option) => (
            <MenuItem
              key={option.value}
              onClick={() => handleModeSelect(option.value)}
              sx={{
                borderRadius: '6px',
                mb: 0.5,
                backgroundColor: currentBlockType === option.value ? '#f0f0f0' : 'transparent',
                '&:hover': {
                  backgroundColor: currentBlockType === option.value ? '#f0f0f0' : '#f8f9fa',
                },
                color: '#333',
              }}
            >
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ color: '#333', fontWeight: currentBlockType === option.value ? 600 : 400 }}>
                      {option.label}
                    </Typography>
                    {currentBlockType === option.value && (
                      <CheckIcon sx={{ fontSize: 16, color: '#4CAF50' }} />
                    )}
                  </Box>
                }
                secondary={
                  <Typography variant="caption" sx={{ color: '#666', fontSize: '11px' }}>
                    {option.description}
                  </Typography>
                }
              />
            </MenuItem>
          ))}
        </Box>
      </Menu>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            minWidth: 200
          }
        }}
      >
        {menuItems.map((item, index) => (
          <MenuItem
            key={item.text}
            onClick={() => {
              if (item.action) {
                item.action();
              }
              handleMenuClose();
            }}
            disabled={item.disabled}
            sx={{
              opacity: item.disabled ? 0.5 : 1,
              '&:hover': {
                backgroundColor: item.disabled ? 'transparent' : '#f5f5f5'
              }
            }}
          >
            <ListItemText
              primary={item.text}
              sx={{
                color: item.disabled ? '#999' : '#333',
                '& .MuiListItemText-primary': {
                  fontWeight: item.disabled ? 400 : 500
                }
              }}
            />
            {item.shortcut && (
              <Typography variant="caption" sx={{ color: '#666', ml: 2 }}>
                {item.shortcut}
              </Typography>
            )}
          </MenuItem>
        ))}
        {menuItems.length > 5 && <Divider />}
      </Menu>
    </Box>
  );
};

export default BlankNode;
