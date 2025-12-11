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
  SmartToy,
  PersonAdd,
  TestTube,
  TrendingUp,
} from '@mui/icons-material';

interface PersonaTestingBlockProps {
  onDragStart: (event: React.DragEvent, nodeType: string, nodeData: any) => void;
}

const PersonaTestingBlock: React.FC<PersonaTestingBlockProps> = ({ onDragStart }) => {
  const handleDragStart = (event: React.DragEvent) => {
    const nodeData = {
      type: 'personaTestingAgent',
      title: 'Persona Testing Agent',
      description: 'AI-powered persona creation and testing platform',
      capabilities: [
        'Persona Definition',
        'Usability Testing',
        'Sales Strategy Testing',
        'Accessibility Testing',
        'Design Perception Testing',
        'Strategy Validation',
      ],
      features: [
        'Upload images for persona analysis',
        'Describe personas with AI generation',
        'Collect data from multiple sources',
        'Run comprehensive user tests',
        'Generate actionable insights',
        'Export and share results',
      ],
    };

    onDragStart(event, 'personaTestingAgent', nodeData);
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
            <SmartToy sx={{ color: 'white', fontSize: 28 }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              Persona Testing Agent
            </Typography>
            <Typography variant="body2" color="text.secondary">
              AI-powered persona creation and comprehensive testing platform
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 600 }}>
            Core Capabilities:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            <Chip
              label="Persona Definition"
              size="small"
              icon={<PersonAdd />}
              color="primary"
              variant="outlined"
            />
            <Chip
              label="Usability Testing"
              size="small"
              icon={<TestTube />}
              color="secondary"
              variant="outlined"
            />
            <Chip
              label="Strategy Validation"
              size="small"
              icon={<TrendingUp />}
              color="success"
              variant="outlined"
            />
            <Chip
              label="AI Analysis"
              size="small"
              sx={{ backgroundColor: '#f3e5f5', color: '#7b1fa2' }}
            />
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
            Key Features:
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', lineHeight: 1.4 }}>
            • Upload images for persona analysis<br/>
            • Describe personas with AI generation<br/>
            • Collect data from multiple sources<br/>
            • Run comprehensive user tests<br/>
            • Generate actionable insights<br/>
            • Export and share results
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Chip label="AI-Powered" size="small" color="primary" />
            <Chip label="Testing" size="small" color="secondary" />
            <Chip label="Analytics" size="small" color="success" />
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

export default PersonaTestingBlock;
