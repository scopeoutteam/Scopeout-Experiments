import React, { useRef } from 'react';
import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';
import { Box, IconButton, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import './FullScreenTldraw.css';

interface FullScreenTldrawProps {
  nodeId: string;
  nodeTitle: string;
  onClose: () => void;
}

const FullScreenTldraw: React.FC<FullScreenTldrawProps> = ({
  nodeId,
  nodeTitle,
  onClose,
}) => {
  const tldrawRef = useRef<any>(null);

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#f8f9fa',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header with back button */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px 20px',
          backgroundColor: '#fff',
          borderBottom: '1px solid #e0e0e0',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          zIndex: 10,
        }}
      >
        <IconButton
          onClick={onClose}
          sx={{
            marginRight: 2,
            backgroundColor: '#f5f5f5',
            '&:hover': {
              backgroundColor: '#e9ecef',
            },
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 500,
            color: '#333',
            flex: 1,
          }}
        >
          {nodeTitle} - Drawing Canvas
        </Typography>
      </Box>

      {/* Full screen tldraw canvas */}
      <Box
        sx={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Tldraw
          ref={tldrawRef}
          persistenceKey={`tldraw-fullscreen-${nodeId}`}
          className="fullscreen-tldraw"
        />
      </Box>
    </Box>
  );
};

export default FullScreenTldraw;
