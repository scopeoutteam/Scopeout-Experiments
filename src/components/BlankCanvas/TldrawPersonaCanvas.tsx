import React, { useState, useRef, useEffect } from 'react';
import './TldrawPersonaCanvas.css';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  TextField,
} from '@mui/material';
import {
  Visibility,
  Fullscreen,
  Close,
  MoreVert,
  Psychology,
  ArrowForwardRounded,
} from '@mui/icons-material';
import { Handle, Position } from '@xyflow/react';

interface TldrawPersonaData {
  id: string;
  title: string;
  onDelete: (id: string) => void;
  onTitleChange?: (title: string) => void;
  onOpenTldrawCanvas?: (nodeId: string, nodeTitle: string, originalPrompt?: string) => void;
  originalPrompt?: string;
  researchResults?: string;
  llmResults?: string;
}

interface TldrawPersonaProps {
  id: string;
  data: TldrawPersonaData;
  selected?: boolean;
  isHovered?: boolean;
  isClicked?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  onFloatingElementMouseEnter?: () => void;
  onFloatingElementMouseLeave?: () => void;
}

const TldrawPersonaCanvas: React.FC<TldrawPersonaProps> = ({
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
}) => {
  const [title, setTitle] = useState(data.title || 'Research Canvas');

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = event.target.value;
    setTitle(newTitle);
    if (data.onTitleChange) {
      data.onTitleChange(newTitle);
    }
  };


  return (
    <>
      <Box
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={onClick}
        sx={{
          width: 800,
          height: 600,
          backgroundColor: '#fff',
          borderRadius: '12px',
          border: selected ? '2px solid #1976d2' : '1px solid #e0e0e0',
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
              if (data.onOpenTldrawCanvas) {
                data.onOpenTldrawCanvas(id, title, data.originalPrompt);
              }
            }}
          >
            <ArrowForwardRounded sx={{ fontSize: 14 }} />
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
            padding: '12px 16px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px 8px 0 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <TextField
            value={title}
            onChange={handleTitleChange}
            variant="standard"
            InputProps={{
              disableUnderline: true,
              sx: {
                fontSize: '16px',
                fontWeight: 600,
                color: '#333',
                backgroundColor: 'transparent',
              },
            }}
            sx={{ flex: 1 }}
          />
          <Chip
            label="Research Visualization"
            size="small"
            sx={{
              backgroundColor: '#e3f2fd',
              color: '#1976d2',
              fontWeight: 500,
            }}
          />
        </Box>

        {/* Research Status */}
        <Box
          sx={{
            padding: '12px 16px',
            backgroundColor: '#fafafa',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
            Research & Analysis Node
          </Typography>
          <Chip
            label="Ready for Visualization"
            size="small"
            sx={{
              backgroundColor: '#e8f5e8',
              color: '#2e7d32',
              fontWeight: 500,
            }}
          />
        </Box>

        {/* Research Results Preview */}
        {(data.researchResults || data.llmResults) && (
          <Box
            sx={{
              padding: '16px',
              backgroundColor: '#fff',
              borderBottom: '1px solid #e0e0e0',
              maxHeight: '400px',
              overflowY: 'auto',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: '#1976d2',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Psychology sx={{ fontSize: 18 }} />
              Research Analysis Completed
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: '#666',
                lineHeight: 1.6,
                whiteSpace: 'pre-line',
              }}
            >
              {(data.researchResults || data.llmResults)?.substring(0, 500)}...
            </Typography>
            <Button
              variant="contained"
              size="small"
              endIcon={<ArrowForwardRounded />}
              onClick={(e) => {
                e.stopPropagation();
                if (data.onOpenTldrawCanvas) {
                  data.onOpenTldrawCanvas(id, title, data.originalPrompt);
                }
              }}
              sx={{
                marginTop: '12px',
                textTransform: 'none',
                borderRadius: '8px',
              }}
            >
              Open Full Research in Visual Canvas
            </Button>
          </Box>
        )}

        {/* Canvas Preview Area */}
        <Box 
          sx={{ 
            flex: 1, 
            position: 'relative',
            backgroundColor: '#f8f9fa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed #e0e0e0',
            borderRadius: '8px',
            margin: '16px',
          }}
        >
          <Box sx={{ textAlign: 'center', color: '#666' }}>
            <Psychology sx={{ fontSize: 48, color: '#1976d2', marginBottom: 2 }} />
            <Typography variant="h6" sx={{ marginBottom: 1, fontWeight: 500 }}>
              Visual Canvas Ready
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: 3, color: '#888' }}>
              Click the arrow button above to open the full visual canvas
            </Typography>
            <Button
              variant="contained"
              endIcon={<ArrowForwardRounded />}
              onClick={(e) => {
                e.stopPropagation();
                if (data.onOpenTldrawCanvas) {
                  data.onOpenTldrawCanvas(id, title, data.originalPrompt);
                }
              }}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: 3,
              }}
            >
              Open Visual Canvas
            </Button>
          </Box>
        </Box>
      </Box>

    </>
  );
};

export default TldrawPersonaCanvas;
