// ImageNode.tsx
import React, { memo, useRef, useState } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import {
  Typography,
  IconButton,
  Box,
  Modal,
  Backdrop,
  Chip,
  Avatar,
  Button,
  Divider,
  Portal,
  TextField,
  Menu,
  MenuItem,
  ListItemText,
} from "@mui/material";
import {
  Close,
  Download,
  Fullscreen,
  PictureAsPdf,
  Description,
  VideoFile,
  Image,
  ArrowUpward,
  KeyboardArrowLeft,
  KeyboardArrowRight
} from "@mui/icons-material";
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LinkIcon from '@mui/icons-material/Link';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import { BookmarkAddOutlined } from '@mui/icons-material';
import CheckIcon from '@mui/icons-material/Check';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

interface ImageData {
  file: File;
  url: string;
  name: string;
  type?: string;
}

interface ImageNodeData {
  title?: string;
  images: ImageData[];
  onDelete: (id: string) => void;
  onDeleteFile?: (fileIndex: number) => void;
  onTitleChange?: (title: string) => void;
  onShare?: (file: ImageData | null) => void;
  onCopyLink?: () => void;
  onReplace?: (file: ImageData) => void;
  onAddComment?: () => void;
  onWrapSection?: () => void;
  onSaveTemplate?: () => void;
  onReset?: () => void;
  onDuplicate?: (id: string, data: ImageNodeData, position: { x: number; y: number }) => void;
  onBlockTypeChange?: (id: string, blockType: 'canvas' | 'ask' | 'agentic') => void;
  isUploading?: boolean;
  uploadProgress?: number;
  state?: string;
  aiContent?: string;
  isBatch?: boolean;
}

const ImageNode: React.FC<NodeProps> = ({ data, id, positionAbsoluteX, positionAbsoluteY }) => {
  const typedData = data as unknown as ImageNodeData;

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(typedData.title || 'Untitled');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [nodeState, setNodeState] = useState(typedData.state || 'default');
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [currentBlockType, setCurrentBlockType] = useState(data.blockType || 'canvas');
  const [modeMenuAnchor, setModeMenuAnchor] = useState<null | HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  // Update nodeState when data.state changes
  React.useEffect(() => {
    if (typedData.state && typedData.state !== nodeState) {
      setNodeState(typedData.state);
    }
  }, [typedData.state, nodeState]);

  // Cleanup effect to re-enable canvas zoom when component unmounts
  React.useEffect(() => {
    return () => {
      const canvasElement = document.querySelector('.react-flow__pane') as HTMLElement;
      if (canvasElement) {
        canvasElement.style.pointerEvents = 'auto';
      }
    };
  }, []);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  // Add click outside handler for menu
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (anchorEl && !(event.target as Element).closest('[data-context-menu="true"]') &&
        !(event.target as Element).closest('button')) {
        handleMenuClose();
      }
    };

    if (anchorEl) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [anchorEl]);


  // Add useEffect for escape key handling
  React.useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && modalOpen) {
        handleCloseModal();
      }
    };

    document.addEventListener('keydown', handleEscapeKey);

    // Cleanup listener when component unmounts
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [modalOpen]); // Only re-run effect if modalOpen changes


  const uploadProgress = typedData.uploadProgress || 0;
  const isUploading = typedData.isUploading || false;

  const nodeRef = useRef<HTMLDivElement>(null);

  const handleDelete = () => {
    typedData.onDelete(id);
  };

  const handleDuplicate = () => {
    if (typedData.onDuplicate) {
      const currentPosition = {
        x: positionAbsoluteX || 100,
        y: positionAbsoluteY || 100
      };
      typedData.onDuplicate(id, typedData, currentPosition);
    }
  };

  const handleTitleEdit = () => {
    setIsEditing(true);
  };

  const handleTitleSave = () => {
    setIsEditing(false);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);

    // Calculate position to appear beside the button
    const rect = event.currentTarget.getBoundingClientRect();
    const position = {
      top: rect.top + window.scrollY - 10,
      left: rect.right + window.scrollX + 14 // 8px gap from the button
    };
    setMenuPosition(position);

    // Ensure this node is selected when opening its menu
    try { window.dispatchEvent(new CustomEvent('selectNode', { detail: { nodeId: id } })); } catch { }

    setIsClicked(true);
    setNodeState('menu-open');
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPosition(null);
    setNodeState('default');
  };

  const handleMouseEnter = () => {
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
    const relatedTarget = (event.relatedTarget as (Node | null)) || null;
    const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
    let isMovingToFloatingElement = false;

    if (relatedTarget) {
      floatingElements.forEach(element => {
        if (element.contains(relatedTarget)) {
          isMovingToFloatingElement = true;
        }
      });
    }

    if (!isMovingToFloatingElement) {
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
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
    setIsHovered(true);
    if (nodeState === 'default') {
      setNodeState('hover');
    }
  };

  const handleFloatingElementMouseLeave = (event: React.MouseEvent) => {
    const relatedTarget = (event.relatedTarget as (Node | null)) || null;
    const isMovingToNode = relatedTarget ? (nodeRef.current?.contains(relatedTarget) ?? false) : false;

    if (!isMovingToNode) {
      const timeout = setTimeout(() => {
        setIsHovered(false);
        if (nodeState === 'hover') {
          setNodeState('default');
        }
      }, 100);
      setHoverTimeout(timeout);
    }
  };

  const handleClick = (event: React.MouseEvent) => {
    // Allow multi-select modifiers to be handled by React Flow natively
    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      return; // do not stop propagation; let RF toggle selection
    }

    // Single-select this node via CanvasArea listener
    try {
      const selectEvent = new CustomEvent('selectNode', { detail: { nodeId: id } });
      window.dispatchEvent(selectEvent);
    } catch { }

    setIsClicked(true);
    setNodeState('clicked');

    // Keep canvas interactions enabled; do not change pointer-events on the pane

    // Deselect when clicking outside the node/floating elements
    setTimeout(() => {
      const handleGlobalClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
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
          setNodeState('default');
          document.removeEventListener('click', handleGlobalClick);
        }
      };

      document.addEventListener('click', handleGlobalClick);
    }, 0);
  };

  const handleSummarize = () => {
    setNodeState('ai-generated');
  };

  const handleEyeButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(!isVisible);
  };

  const triggerCanvasAction = (action: 'copy' | 'cut' | 'paste' | 'delete' | 'addComment' | 'wrapInSection') => {
    try { window.dispatchEvent(new CustomEvent(`canvas${action[0].toUpperCase()}${action.slice(1)}`)); } catch { }
  };

  const handleReplacePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const imageData: ImageData = { file, url, name: file.name, type: file.type };
    if (typedData.onReplace) {
      typedData.onReplace(imageData);
    }
    // cleanup value so the same file can be picked again
    if (replaceInputRef.current) replaceInputRef.current.value = '';
    handleMenuClose();
  };

  const handleMenuAction = (label: string) => {
    switch (label) {
      case 'Copy':
        triggerCanvasAction('copy');
        break;
      case 'Cut':
        triggerCanvasAction('cut');
        break;
      case 'Paste':
        triggerCanvasAction('paste');
        break;
      case 'Copy link to node': {
        try {
          const u = new URL(window.location.href);
          u.hash = id;
          navigator.clipboard?.writeText(u.toString());
        } catch { }
        break;
      }
      case 'Delete':
        typedData.onDelete && typedData.onDelete(id);
        break;
      case 'Replace':
        if (replaceInputRef.current) replaceInputRef.current.click();
        return; // menu closes after file selection
      case 'Add comment':
        if (typedData.onAddComment) typedData.onAddComment(); else triggerCanvasAction('addComment');
        break;
      case 'Wrap in a section':
        if (typedData.onWrapSection) typedData.onWrapSection(); else triggerCanvasAction('wrapInSection');
        break;
      case 'Save as template':
        if (typedData.onSaveTemplate) typedData.onSaveTemplate();
        break;
      case 'Reset Node':
        if (typedData.onReset) typedData.onReset();
        break;
    }
    handleMenuClose();
  };

  const menuItems = [
    { text: 'Copy', shortcut: 'cmd+c', icon: <ContentCopyIcon /> },
    { text: 'Cut', shortcut: 'cmd+x', icon: <ContentCopyIcon /> },
    { text: 'Paste', shortcut: 'cmd+v', icon: <ContentCopyIcon /> },
    { text: 'Copy link to node', shortcut: '', icon: <LinkIcon /> },
    { text: 'Delete', shortcut: 'backspace', icon: <CloseIcon /> },
    { text: 'Replace', shortcut: '', icon: <CloseIcon /> },
    { text: 'Add comment', shortcut: '', icon: <AddIcon /> },
    { text: 'Wrap in a section', shortcut: '', icon: <AddIcon /> },
    { text: 'Save as template', shortcut: '', icon: <ContentCopyIcon /> },
    { text: 'Reset Node', shortcut: '', icon: <RefreshIcon /> },
  ];

  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedImage(null);
  };

  const handleDownload = (image: ImageData, event: React.MouseEvent) => {
    event.stopPropagation();
    const link = document.createElement("a");
    link.href = image.url;
    link.download = image.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleModeMenuOpen = (event: React.MouseEvent<SVGSVGElement>) => {
    event.stopPropagation();
    setModeMenuAnchor(event.currentTarget as any);
  };

  const handleModeMenuClose = () => {
    setModeMenuAnchor(null);
  };

  const handleModeSelect = (mode: 'canvas' | 'ask' | 'agentic') => {
    handleBlockTypeChange(mode);
    handleModeMenuClose();
  };

  const handleBlockTypeChange = (newBlockType: 'canvas' | 'ask' | 'agentic') => {
    setCurrentBlockType(newBlockType);
    if (typedData.onBlockTypeChange) {
      typedData.onBlockTypeChange(id, newBlockType);
    }
  };

  const getFileType = (file: ImageData) => {
    if (!file) return "image";

    const fileType = file.file?.type || file.type;
    if (fileType?.includes("pdf")) return "pdf";
    if (
      fileType?.includes("document") ||
      fileType?.includes("word") ||
      file.name?.endsWith(".doc") ||
      file.name?.endsWith(".docx")
    )
      return "document";
    if (fileType?.includes("text")) return "text";
    if (fileType?.includes("video")) return "video";
    return "image";
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case "pdf":
        return <PictureAsPdf sx={{ fontSize: 18, color: "#d32f2f" }} />;
      case "document":
        return <Description sx={{ fontSize: 18, color: "#1976d2" }} />;
      case "video":
        return <VideoFile sx={{ fontSize: 18, color: "#9c27b0" }} />;
      default:
        return <Image sx={{ fontSize: 18, color: "#4caf50" }} />;
    }
  };

  const getFileExtension = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toUpperCase();
    return extension || "FILE";
  };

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

  const renderThumbnail = (file: ImageData) => {
    if (!file) return null;

    const fileType = getFileType(file);

    if (fileType === "image") {
      return (
        <Box
          sx={{
            width: 48,
            height: 48,
            maxHeight: 50,
            borderRadius: 2,
            overflow: "hidden",
            backgroundColor: "#f5f5f5",
          }}
        >
          <img
            src={file.url}
            alt={file.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </Box>
      );
    }

    return (
      <Box
        sx={{
          width: 18,
          height: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {getFileIcon(fileType)}
      </Box>
    );
  };

  const renderFileContent = (file: ImageData) => {
    if (!file) return null;

    const fileType = getFileType(file);

    if (fileType === "image") {
      return (
        <Box sx={{ position: 'relative' }}>
          <img
            src={file.url}
            alt={file.name}
            style={{
              width: "100%",
              height: "auto",
              maxWidth: "100%",
              display: "block",
              opacity: isVisible ? 1 : 0, // Reduce opacity when not visible
              backgroundColor: isVisible ? 'transparent' : '#C7CACD' // Light gray background when not visible
            }}
          />
          {/* Add VisibilityOff watermark when image is not visible */}
          {!isVisible && (
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2
              }}
            >
              <VisibilityOffIcon
                sx={{
                  fontSize: 48,
                  color: '#D2D5D9',
                }}
              />
            </Box>
          )}
        </Box>
      );
    }

    if (fileType === "pdf") {
      return (
        <Box
          sx={{
            height: "400px",
            width: "100%",
            border: "1px solid #e0e0e0",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <iframe
            src={file.url}
            width="100%"
            height="100%"
            style={{ border: "none" }}
            title={`PDF: ${file.name}`}
          />
        </Box>
      );
    }

    if (fileType === "video") {
      return (
        <video
          controls
          style={{
            width: "100%",
            height: "auto",
            maxHeight: "400px",
            borderRadius: "12px",
          }}
        >
          <source src={file.url} type={file.file?.type || file.type} />
          Your browser does not support the video tag.
        </video>
      );
    }

    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "12px",
          backgroundColor: "#f8f9fa",
          borderRadius: 2,
          border: "2px dashed #e0e0e0",
        }}
      >
        {getFileIcon(fileType)}
        <Typography variant="h6" sx={{ mt: 2, mb: 1, textAlign: "center" }}>
          {file.name}
        </Typography>
        <Chip label={fileType.toUpperCase()} size="small" sx={{ mb: 2 }} />
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          Click download to view this file
        </Typography>
      </Box>
    );
  };

  const getFileLabel = (file: ImageData) => {
    const t = (file.file?.type || file.type || '').toLowerCase();
    const n = (file.name || '').toLowerCase();
    if (t.includes('pdf') || n.endsWith('.pdf')) return 'PDF';
    if (t.includes('word') || t.includes('document') || n.endsWith('.doc') || n.endsWith('.docx')) return 'Word Document';
    if (t.includes('sheet') || t.includes('excel') || n.endsWith('.xls') || n.endsWith('.xlsx')) return 'Excel';
    if (t.includes('image') || /(png|jpe?g|gif|webp|svg)$/.test(n)) return 'Image';
    if (t.includes('video') || /(mp4|mov|webm|avi|mkv)$/.test(n)) return 'Video';
    if (t.includes('text') || n.endsWith('.txt') || n.endsWith('.md')) return 'Text';
    return 'Document';
  };

  const handleAddIconClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  // Add a file upload handler
  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages = Array.from(files).map(file => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      type: file.type
    }));

    // Ask CanvasArea to append these files to this node
    try {
      window.dispatchEvent(new CustomEvent('imageNodeAddFiles', { detail: { nodeId: id, images: newImages } }));
    } catch { }

    // Reset input value
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isSingleImage = typedData.images && typedData.images.length === 1;

  return (
    <>
      <Box
        ref={nodeRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        sx={{
          width: 250,
          minHeight: 250,
          backgroundColor: 'rgba(255, 255, 255, 1)',
          borderRadius: '16px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          position: 'relative',
          cursor: 'pointer',
          // Do NOT draw a border here; rely on React Flow's selected state styles to avoid double borders
          border: 'none',
          transition: 'border 0.2s ease',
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
              gap: 1.5,
              zIndex: 1000,
              borderRadius: '20px',
              padding: '2px',

            }}
          >
            {isSingleImage && typedData.images?.[0] && <IconButton
              size="small"
              onClick={() =>
                getFileType(typedData.images[0]) === "image" &&
                handleImageClick(typedData.images[0].url)
              }
              sx={{
                backgroundColor: '#D9D9D9',
                width: 24,
                height: 24,
                '&:hover': { backgroundColor: '#D9D9D9' }
              }}>
              <OpenInFullIcon sx={{ fontSize: 12 }} />
            </IconButton>}
            <IconButton
              size="small"
              onClick={handleEyeButtonClick}
              sx={{
                backgroundColor: '#D9D9D9',
                width: 24,
                height: 24,
                '&:hover': { backgroundColor: '#D9D9D9' }
              }}>
              {isVisible ? (
                <VisibilityIcon sx={{ fontSize: 12 }} />
              ) : (
                <VisibilityOffIcon sx={{ fontSize: 12 }} />
              )}
            </IconButton>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleDuplicate();
              }}
              sx={{
                backgroundColor: '#D9D9D9',
                width: 24,
                height: 24,
                '&:hover': { backgroundColor: '#D9D9D9' }
              }}>
              <ContentCopyIcon sx={{ fontSize: 12 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              sx={{
                backgroundColor: '#D9D9D9',
                width: 24,
                height: 24,
                '&:hover': { backgroundColor: '#D9D9D9' }
              }}>
              <CloseIcon sx={{ fontSize: 12 }} />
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
            width: 16,
            height: 16,
            border: '3px solid #fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            top: '50%',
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
            width: 16,
            height: 16,
            border: '3px solid #fff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 1000,
            cursor: 'crosshair',
          }}
        />

        {/* Action Bar - Visible when eye button is clicked and in appropriate state */}
        {isClicked && (nodeState === 'uploading' || nodeState === 'uploaded' || nodeState === 'ai-generated') && (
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
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              backgroundColor: '#fff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              borderRadius: '6px',
              position: 'relative',
              '&:hover': { backgroundColor: '#f8f9fa' }
            }}>
              {nodeState === 'uploaded' && (
                <>
                  {/* Show Design review only if the node contains images only (or single image) */}
                  {Array.isArray(typedData.images) && typedData.images.length > 0 && typedData.images.every((f: any) => getFileType(f) === 'image') && (
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSummarize();
                      }}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, color: '#000', whiteSpace: 'nowrap' }}
                    >
                      Design review
                    </Button>
                  )}
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSummarize();
                    }}
                    sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, color: '#000' }}
                  >
                    Summarize
                  </Button>
                </>
              )}
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 24,
                height: 24,
              }} onClick={(e) => handleDownload(typedData.images[0], e)}>
                <DownloadIcon sx={{ fontSize: 16, fontWeight: 600, color: '#000' }} />
              </IconButton>
              <IconButton sx={{
                width: 24,
                height: 24,
              }} onClick={(e) => e.stopPropagation()}>
                <BookmarkAddOutlined sx={{ fontSize: 16, fontWeight: 600, color: '#000' }} />
              </IconButton>
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 24,
                height: 24,
                position: "relative"
              }} onClick={(e) => {
                e.stopPropagation();
                handleMenuOpen(e);
              }}>
                <MoreVertIcon sx={{ fontSize: 16, fontWeight: 600, color: '#000' }} />
              </IconButton>
            </Box>
          </Box>
        )}

        {/* Menu Button - Visible when clicked and not in upload states */}
        {isClicked && !(nodeState === 'uploading' || nodeState === 'uploaded' || nodeState === 'ai-generated') && (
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
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                handleMenuOpen(e);
              }}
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
            </IconButton>
          </Box>
        )}

        {/* Header */}
        <Box sx={{
          padding: "12px",
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 0,
        }}>
          <Box sx={{ width: "100%", background: "#EDEFF0", borderRadius: "8px", p: 1 }}>
            {isEditing ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <input
                  ref={(input) => {
                    if (input && isEditing) {
                      input.focus();
                      // Force selection on next tick to ensure it works consistently
                      setTimeout(() => {
                        if (!input.dataset.focused) {
                          input.select();
                          input.dataset.focused = 'true';
                        }
                      }, 0);
                    }
                  }}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (typedData.onTitleChange) {
                      typedData.onTitleChange(e.target.value);
                    }
                  }}
                  style={{
                    border: 'none',
                    outline: 'none',
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                    fontSize: '12px',
                    background: "#EDEFF0",
                    width: '100%'
                  }}
                  onClick={(e) => {
                    const input = e.currentTarget;
                    if (input.dataset.focused) {
                      input.setSelectionRange(input.value.length, input.value.length);
                    }
                  }}
                  onBlur={(e) => {
                    e.target.dataset.focused = '';
                    handleTitleSave();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleTitleSave();
                    }
                  }}
                />
              </Box>
            ) : (
              <Typography
                variant="body2"
                onClick={handleTitleEdit}
                sx={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 400,
                  fontSize: '12px',
                  color: '#9DA1A4',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontStyle: 'italic',
                  whiteSpace: 'nowrap',
                  '&:hover': { cursor: 'pointer' }
                }}
              >
                {title}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Content Area */}
        <Box
          sx={{
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            height: isSingleImage ? 'auto' : '250px',
            overflowY: isSingleImage ? 'visible' : 'auto',
            overflowX: 'hidden',
            '&::-webkit-scrollbar': {
              width: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: '#f1f1f1',
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: '#c1c1c1',
              borderRadius: '3px',
              '&:hover': {
                background: '#a8a8a8',
              },
            },
          }}
        >
          {isUploading ? (
            <Box sx={{
              width: '100%',
              height: 8,
              backgroundColor: 'rgba(240, 240, 240, 0.3)',
              borderRadius: '12px',
              overflow: 'hidden',
              position: 'relative',
              zIndex: 2
            }}>
              <Box sx={{
                width: `${uploadProgress}%`,
                height: isSingleImage ? 250 : 341,
                background: 'linear-gradient(90deg, rgba(70, 169, 158, 0.4) 0%, rgba(93, 106, 221, 0.4) 100%)',
                borderRadius: 4,
                transition: 'width 0.1s ease-out',
                position: 'fixed',
                left: 0,
                top: 0
              }} />
            </Box>
          ) : (typedData.images && typedData.images.length > 0 && typedData.images.every((f: any) => getFileType(f) === 'image')) ? (
            // Internal carousel viewer inside the node (only images)
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#f5f5f5',
              }}
            >
              {/* counter */}
              {typedData.images && typedData.images.length > 1 && (
                <Box sx={{ position: 'absolute', top: 6, left: 8, zIndex: 2, display: 'flex', alignItems: 'center', gap: 0.5, color: '#000' }}>
                  <IconButton
                    size='small'
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(i => Math.max(0, i - 1)); }}
                    sx={{ color: '#000' }}>
                    <KeyboardArrowLeft sx={{ fontSize: 12, fontWeight: 700 }} />
                  </IconButton>
                  <Typography variant='body2' sx={{ fontSize: 10, fontWeight: 700 }}>{`${selectedImageIndex + 1} / ${typedData.images.length}`}</Typography>
                  <IconButton
                    size='small'
                    onClick={() => setSelectedImageIndex(i => Math.min(typedData.images.length - 1, i + 1))}
                    sx={{ color: '#000' }}>
                    <KeyboardArrowRight sx={{ fontSize: 12, fontWeight: 700 }} />
                  </IconButton>
                </Box>
              )}
              {/* {typedData.images.length > 1 && (
                <Box sx={{ position: 'absolute', top: 6, left: 8, zIndex: 2, color: '#fff', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant='body2' sx={{ fontSize: 12, fontWeight: 700 }}>{`${selectedImageIndex + 1} / ${typedData.images.length}`}</Typography>
                </Box>
              )} */}

              {/* left/right arrows */}
              {/* {typedData.images.length > 1 && (
                <>
                  <IconButton
                    size='small'
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(i => Math.max(0, i - 1)); }}
                    sx={{ position: 'absolute', top: '50%', left: 6, transform: 'translateY(-50%)', zIndex: 2, backgroundColor: 'rgba(0,0,0,0.4)', color: '#fff', '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' } }}
                  >
                    <KeyboardArrowLeft />
                  </IconButton>
                  <IconButton
                    size='small'
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(i => Math.min(typedData.images.length - 1, i + 1)); }}
                    sx={{ position: 'absolute', top: '50%', right: 6, transform: 'translateY(-50%)', zIndex: 2, backgroundColor: 'rgba(0,0,0,0.4)', color: '#fff', '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' } }}
                  >
                    <KeyboardArrowRight />
                  </IconButton>
                </>
              )} */}

              {/* current file surface */}
              <Box
                onClick={() => {
                  const f = typedData.images[selectedImageIndex];
                  if (getFileType(f) === 'image') {
                    setSelectedImage(f.url);
                    setModalOpen(true);
                  }
                }}
                sx={{ cursor: getFileType(typedData.images[selectedImageIndex]) === 'image' ? 'pointer' : 'default' }}
              >
                {renderFileContent(typedData.images[selectedImageIndex])}
              </Box>

              {/* non-image download button */}
              {getFileType(typedData.images[selectedImageIndex]) !== 'image' && (
                <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}>
                  <IconButton onClick={(e) => handleDownload(typedData.images[selectedImageIndex], e)} sx={{ backgroundColor: 'rgba(255,255,255,0.9)', '&:hover': { backgroundColor: 'rgba(255,255,255,1)' } }}>
                    <Download />
                  </IconButton>
                </Box>
              )}
            </Box>
          ) : (typedData.images && typedData.images.length > 0) ? (
            // Mixed files list view (images + docs, or docs only)
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {typedData.images.map((file: ImageData, index: number) => {
                const fileType = getFileType(file);
                const label = getFileLabel(file);
                return (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: '1px solid #e0e0e0',
                      borderRadius: '12px',
                      backgroundColor: '#fff',
                      px: 1.5,
                      py: 1,
                    }}
                  >
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', flex: 1, minWidth: 0 }}
                      onClick={(e) => {
                        if (fileType === 'image') {
                          setSelectedImage(file.url);
                          setSelectedImageIndex(index);
                          setModalOpen(true);
                        } else {
                          handleDownload(file, e as any);
                        }
                      }}
                    >
                      <Avatar sx={{ width: 32, height: 32, backgroundColor: '#f5f5f5' }}>{getFileIcon(fileType)}</Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 14, color: '#000', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                          {file.name || 'Untitled Document'}
                        </Typography>
                        <Typography sx={{ fontSize: 13, color: '#7b7b7b' }}>{label}</Typography>
                      </Box>
                    </Box>
                    <IconButton
                      aria-label="delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (typedData.onDeleteFile) typedData.onDeleteFile(index);
                      }}
                      sx={{ color: '#000' }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Box>
                );
              })}
            </Box>
          ) : (
            <Box sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "200px",
              color: "#666"
            }}>
              <Typography variant="body2">No files to display</Typography>
            </Box>
          )}
        </Box>

        <Box sx={{
          p: 2,
          pt: 1,
        }}>
          {currentBlockType === 'canvas' && (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
              >
                <AddIcon sx={{ fontSize: 16 }} onClick={handleAddIconClick} />
                {/* Add hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,application/pdf,video/*,.doc,.docx,.txt"
                  style={{ display: 'none' }}
                  onChange={handleAddImage}
                  multiple
                />
                <Box onClick={(e: React.MouseEvent<HTMLDivElement>) => handleModeMenuOpen(e as any)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>Canvas</Typography>
                  <KeyboardArrowDownIcon sx={{ fontSize: 16 }} />
                </Box>
              </Box>
              {/* <IconButton
                size="small"
                sx={{
                  backgroundColor: '#f5f5f5',
                  width: 28,
                  height: 28,
                  '&:hover': {
                    backgroundColor: '#f0f0f0',
                  },
                }}
              >
                <ArrowForwardRounded sx={{ fontSize: 22, color: '#000' }} />
              </IconButton> */}
            </Box>
          )}

          {(currentBlockType === 'ask' || currentBlockType === 'agentic') && (
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              width: '100%',
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mb: 1,
              }}>
                <AddIcon sx={{ fontSize: 16, color: '#666' }} />
                <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>
                  {currentBlockType === 'ask' ? 'Ask' : 'Agent'}
                </Typography>
                <KeyboardArrowDownIcon
                  sx={{ fontSize: 16, cursor: 'pointer', color: '#666' }}
                  onClick={handleModeMenuOpen}
                />
              </Box>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}>
                <TextField
                  placeholder="Enter or ask your query..."
                  variant="outlined"
                  size="small"
                  sx={{
                    flex: 1,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '20px',
                      backgroundColor: '#f8f9fa',
                      '& fieldset': {
                        border: 'none',
                      },
                      '&:hover fieldset': {
                        border: 'none',
                      },
                      '&.Mui-focused fieldset': {
                        border: 'none',
                      },
                    },
                    '& .MuiInputBase-input': {
                      padding: '8px 12px',
                      fontSize: '14px',
                    },
                  }}
                />
                <IconButton
                  size="small"
                  sx={{
                    backgroundColor: '#000',
                    color: '#fff',
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    '&:hover': {
                      backgroundColor: '#333',
                    },
                  }}
                >
                  <ArrowUpward sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            </Box>
          )}
        </Box>
      </Box >

      {/* Custom Context Menu with Portal */}
      <Portal>
        {
          Boolean(anchorEl) && menuPosition && (
            <Box
              data-context-menu="true"
              sx={{
                position: 'fixed',
                top: menuPosition.top,
                left: menuPosition.left,
                zIndex: 9999,
                backgroundColor: '#fff',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                minWidth: 200,
                overflow: 'hidden'
              }}
            >
              {menuItems.map((item, index) => (
                <React.Fragment key={item.text}>
                  <Box
                    onClick={() => {
                      handleMenuAction(item.text);
                    }}
                    sx={{
                      py: 1.5,
                      px: 2,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: '#f5f5f5'
                      },
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minHeight: 40,
                      borderTop: item.text === 'Add comment' || item.text === 'Reset Node' ? '1px solid #e0e0e0' : 'none',
                      borderBottom: item.text === 'Add comment' ? '1px solid #e0e0e0' : 'none',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontSize: '14px' }}>
                      {item.text}
                    </Typography>
                    {item.shortcut && (
                      <Typography variant="caption" sx={{ color: '#666' }}>
                        {item.shortcut}
                      </Typography>
                    )}
                  </Box>
                  {index === 4 && (
                    <Box sx={{ height: 1, backgroundColor: '#e0e0e0', mx: 1 }} />
                  )}
                </React.Fragment>
              ))}
            </Box>
          )
        }
      </Portal >

      {/* Hidden file input for Replace */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*,application/pdf,video/*,.doc,.docx,.txt"
        style={{ display: 'none' }}
        onChange={handleReplacePick}
      />

      {/* Full Screen Modal */}
      < Modal
        open={modalOpen}
        onClose={handleCloseModal}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
          sx: { backgroundColor: "rgba(0, 0, 0, 0.9)" },
        }}
      >
        <>
          <IconButton
            onClick={handleCloseModal}
            sx={{
              position: "fixed",
              top: 20,
              right: 20,
              color: "white",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              zIndex: 3,
              "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.7)",
              },
            }}
          >
            <Close />
          </IconButton>

          {/* Counter and arrows */}
          {typedData.images && typedData.images.length > 1 && (
            <Box sx={{ position: 'fixed', top: 16, left: 20, zIndex: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#fff' }}>
              <IconButton onClick={() => setSelectedImageIndex(i => Math.max(0, i - 1))} sx={{ color: '#fff' }}>
                <KeyboardArrowLeft />
              </IconButton>
              <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>{`${Math.min(typedData.images.length, selectedImageIndex + 1)} / ${typedData.images.length}`}</Typography>
              <IconButton onClick={() => setSelectedImageIndex(i => Math.min(typedData.images.length - 1, i + 1))} sx={{ color: '#fff' }}>
                <KeyboardArrowRight />
              </IconButton>
            </Box>
          )}

          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              maxWidth: "90vw",
              maxHeight: "90vh",
              outline: "none",
              zIndex: 2,
            }}
          >
            {typedData.images && typedData.images[selectedImageIndex] && (
              getFileType(typedData.images[selectedImageIndex]) === 'image' ? (
                <img
                  src={typedData.images[selectedImageIndex].url}
                  alt="Full size"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    borderRadius: "8px",
                  }}
                />
              ) : (
                <Box sx={{ width: '80vw', height: '80vh', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {renderFileContent(typedData.images[selectedImageIndex])}
                </Box>
              )
            )}
          </Box>
        </>
      </Modal >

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
    </>
  );
};

export default memo(ImageNode);
