import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Science,
  Delete,
  ArrowBack,
  ArrowForward,
} from '@mui/icons-material';

interface UserTestingNodeProps extends NodeProps {
  data: {
    id: string;
    title: string;
    description?: string;
    onDelete?: (id: string) => void;
  };
}

const UserTestingNode: React.FC<UserTestingNodeProps> = ({ data, id }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    'Test Setup',
    'Persona Creation', 
    'Research Planning',
    'Scope Review',
    'Script Generation',
    'Testing Execution',
    'Results & Analysis'
  ];

  const handleDelete = () => {
    if (data.onDelete) {
      data.onDelete(id);
    }
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  return (
    <Box
      sx={{
        width: 400,
        minHeight: 300,
        backgroundColor: 'white',
        border: '2px solid #1976d2',
        borderRadius: 2,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        position: 'relative',
      }}
    >
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        backgroundColor: '#1976d2', 
        color: 'white',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Science sx={{ mr: 1 }} />
          <Typography variant="h6">User Testing Node</Typography>
        </Box>
        <IconButton 
          size="small" 
          sx={{ color: 'white' }}
          onClick={handleDelete}
        >
          <Delete />
        </IconButton>
      </Box>

      {/* Progress Stepper */}
      <Box sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      {/* Content */}
      <Box sx={{ p: 2 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {data.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {data.description || 'AI-powered user testing with persona creation, research planning, and real-time moderation'}
            </Typography>
            
            <Typography variant="body1" sx={{ mb: 2 }}>
              Step {activeStep + 1}: {steps[activeStep]}
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              This is a simplified version of the User Testing Node. The full implementation will be available soon.
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Navigation */}
      <Box sx={{ 
        p: 2, 
        backgroundColor: '#f5f5f5',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Button
          onClick={handleBack}
          disabled={activeStep === 0}
          startIcon={<ArrowBack />}
        >
          Back
        </Button>
        
        <Typography variant="caption" color="text.secondary">
          Step {activeStep + 1} of {steps.length}
        </Typography>
        
        <Button
          onClick={handleNext}
          disabled={activeStep === steps.length - 1}
          endIcon={<ArrowForward />}
          variant="contained"
        >
          {activeStep === steps.length - 1 ? 'Complete' : 'Next'}
        </Button>
      </Box>
    </Box>
  );
};

export default UserTestingNode;