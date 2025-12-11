import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
} from '@mui/material';
import {
  Science,
  Psychology,
  People,
  RecordVoiceOver,
  Launch,
} from '@mui/icons-material';

interface AITestingBlockProps {
  onDragStart: (event: React.DragEvent, nodeType: string, nodeData: any) => void;
}

const AITestingBlock: React.FC<AITestingBlockProps> = ({ onDragStart }) => {
  const handleDragStart = (event: React.DragEvent) => {
    const nodeData = {
      type: 'aiTestingNode',
      title: 'AI Testing',
      description: 'Run AI-powered usability, strategy, accessibility, and experience tests instantly with personas or real users',
      capabilities: [
        'Usability Testing',
        'Accessibility Testing',
        'Strategy Validation',
        'Idea Validation',
        'Placement Testing',
      ],
      features: [
        'Prototype link testing (Figma, Web, App)',
        'AI persona simulation',
        'Real user voice testing',
        'Comprehensive test reports',
        'Session transcripts',
        'Emotional tone analysis',
        'Export and share results',
      ],
    };

    onDragStart(event, 'aiTestingNode', nodeData);
  };

  return (
    <Card
      draggable
      onDragStart={handleDragStart}
      sx={{
        cursor: 'grab',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out',
        },
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        mb: 2,
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              backgroundColor: '#1976d2',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 2,
            }}
          >
            <TestTube sx={{ color: 'white', fontSize: 28 }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              AI Testing
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Run instant AI-driven testing with personas or real users on any prototype
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 600 }}>
            Testing Capabilities:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            <Chip
              label="Usability"
              size="small"
              icon={<Psychology />}
              color="primary"
              variant="outlined"
            />
            <Chip
              label="Accessibility"
              size="small"
              icon={<Launch />}
              color="secondary"
              variant="outlined"
            />
            <Chip
              label="Strategy"
              size="small"
              color="success"
              variant="outlined"
            />
            <Chip
              label="Real Users"
              size="small"
              icon={<RecordVoiceOver />}
              sx={{ backgroundColor: '#f3e5f5', color: '#7b1fa2' }}
            />
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
            Key Features:
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', lineHeight: 1.4 }}>
            • Test Figma prototypes, websites, and apps<br/>
            • AI persona simulation with thinking aloud<br/>
            • Real user voice testing with Whisper AI<br/>
            • Comprehensive session transcripts<br/>
            • Emotional tone analysis<br/>
            • Export detailed reports<br/>
            • Shareable test links
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Chip label="AI-Powered" size="small" color="primary" />
            <Chip label="Voice AI" size="small" color="secondary" />
            <Chip label="Prototype Testing" size="small" color="success" />
          </Box>
          <Button
            size="small"
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontSize: '0.75rem',
              borderColor: '#1976d2',
              color: '#1976d2',
              '&:hover': {
                backgroundColor: '#f3f9ff',
                borderColor: '#1565c0',
              },
            }}
          >
            Drag to Canvas
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default AITestingBlock;
