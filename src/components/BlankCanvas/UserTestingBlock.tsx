import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import {
  Science,
  Psychology,
  RecordVoiceOver,
  SmartToy,
  Launch,
} from '@mui/icons-material';

interface UserTestingBlockProps {
  onDragStart: (event: React.DragEvent) => void;
}

const UserTestingBlock: React.FC<UserTestingBlockProps> = ({ onDragStart }) => {
  return (
    <Paper
      sx={{
        p: 2,
        cursor: 'grab',
        '&:active': { cursor: 'grabbing' },
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        backgroundColor: 'white',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          border: '1px solid #1976d2',
          boxShadow: '0 2px 8px rgba(25, 118, 210, 0.15)',
        },
      }}
      draggable
      onDragStart={onDragStart}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Science sx={{ mr: 1, color: '#1976d2', fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          User Testing Node
        </Typography>
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        AI-powered user testing with persona creation, research planning, and real-time moderation
      </Typography>
      
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
          <Launch sx={{ fontSize: 14, color: '#666', mr: 0.5 }} />
          <Typography variant="caption" color="text.secondary">
            Live/Prototype
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
          <Psychology sx={{ fontSize: 14, color: '#666', mr: 0.5 }} />
          <Typography variant="caption" color="text.secondary">
            Persona AI
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
          <RecordVoiceOver sx={{ fontSize: 14, color: '#666', mr: 0.5 }} />
          <Typography variant="caption" color="text.secondary">
            AI Moderated
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <SmartToy sx={{ fontSize: 14, color: '#666', mr: 0.5 }} />
          <Typography variant="caption" color="text.secondary">
            Simulated
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default UserTestingBlock;
