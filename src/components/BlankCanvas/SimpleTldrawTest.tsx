import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { ArrowBack as BackIcon } from '@mui/icons-material';

interface SimpleTldrawTestProps {
  nodeId: string;
  nodeTitle: string;
  onBack: () => void;
}

const SimpleTldrawTest: React.FC<SimpleTldrawTestProps> = ({
  nodeId,
  nodeTitle,
  onBack,
}) => {
  const [testMessage, setTestMessage] = useState('Canvas test loaded successfully!');

  const handleTestClick = () => {
    setTestMessage(`Test clicked at ${new Date().toLocaleTimeString()}`);
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#f8f9fa',
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            onClick={onBack}
            startIcon={<BackIcon />}
            variant="outlined"
            size="small"
          >
            Back to Scopeout
          </Button>
          
          <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}>
            Test Canvas - {nodeTitle}
          </Typography>
        </Box>
      </Box>

      {/* Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
        }}
      >
        <Typography variant="h4" sx={{ fontFamily: 'Poppins, sans-serif', mb: 4 }}>
          {testMessage}
        </Typography>
        
        <Button
          variant="contained"
          onClick={handleTestClick}
          sx={{ mb: 2 }}
        >
          Test Button
        </Button>

        <Typography variant="body1" sx={{ fontFamily: 'Poppins, sans-serif', textAlign: 'center', maxWidth: 600 }}>
          This is a test canvas to verify that the sub-page navigation is working correctly. 
          If you can see this, the canvas rendering is working properly.
        </Typography>
      </Box>
    </Box>
  );
};

export default SimpleTldrawTest;
