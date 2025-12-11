import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Card,
  CardContent,
} from '@mui/material';
import {
  Science,
  Delete,
} from '@mui/icons-material';

interface AITestingNodeProps extends NodeProps {
  data: {
    id: string;
    title: string;
    description?: string;
    onDelete?: (id: string) => void;
  };
}

const AITestingNode: React.FC<AITestingNodeProps> = ({ data, id }) => {
  const [isActive, setIsActive] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [prototypeLink, setPrototypeLink] = useState('');
  const [testType, setTestType] = useState<'usability' | 'accessibility' | 'strategy'>('usability');

  const handleConfigure = () => {
    setShowConfig(!showConfig);
  };

  const handleStartTesting = () => {
    if (!prototypeLink.trim()) {
      alert('Please enter a prototype link first');
      return;
    }
    setIsActive(true);
    console.log('Starting AI testing with:', { prototypeLink, testType });
    // Simulate testing process
    setTimeout(() => {
      setIsActive(false);
      alert('Testing completed! Check results.');
    }, 3000);
  };

  return (
    <Box
      sx={{
        width: 400,
        minHeight: showConfig ? 500 : 300,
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
          <Typography variant="h6">AI Testing</Typography>
        </Box>
        <IconButton 
          size="small" 
          sx={{ color: 'white' }}
          onClick={() => data.onDelete?.(id)}
        >
          <Delete />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ p: 2 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {data.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {data.description || 'AI-powered testing node for prototypes and designs'}
            </Typography>
            
            {!showConfig ? (
              <Box>
                <Button
                  variant="contained"
                  onClick={handleStartTesting}
                  disabled={isActive}
                  sx={{ mr: 1 }}
                >
                  {isActive ? 'Testing...' : 'Start Testing'}
                </Button>
                
                <Button variant="outlined" onClick={handleConfigure}>
                  Configure
                </Button>
              </Box>
            ) : (
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Testing Configuration
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Prototype Link:
                  </Typography>
                  <input
                    type="text"
                    placeholder="https://figma.com/file/abc123 or https://your-website.com"
                    value={prototypeLink}
                    onChange={(e) => setPrototypeLink(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                      fontSize: '14px'
                    }}
                  />
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Test Type:
                  </Typography>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value as any)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="usability">Usability Testing</option>
                    <option value="accessibility">Accessibility Testing</option>
                    <option value="strategy">Strategy Testing</option>
                  </select>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    onClick={handleStartTesting}
                    disabled={isActive}
                    size="small"
                  >
                    {isActive ? 'Testing...' : 'Start Test'}
                  </Button>
                  
                  <Button 
                    variant="outlined" 
                    onClick={handleConfigure}
                    size="small"
                  >
                    Close Config
                  </Button>
                </Box>
              </Box>
            )}
            
            {isActive && (
              <Box sx={{ mt: 2, p: 2, backgroundColor: '#f0f8ff', borderRadius: 1 }}>
                <Typography variant="body2" color="primary">
                  🔄 Running {testType} test on: {prototypeLink}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default AITestingNode;