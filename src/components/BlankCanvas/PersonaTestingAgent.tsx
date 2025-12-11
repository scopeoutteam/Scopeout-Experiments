import React, { useState, useRef, useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Card,
  CardContent,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  LinearProgress,
  Fab,
  Tooltip,
} from '@mui/material';
import {
  PersonAdd,
  Upload,
  Psychology,
  Visibility,
  ShoppingCart,
  Accessibility,
  Palette,
  Analytics,
  PlayArrow,
  Stop,
  Download,
  Share,
  Edit,
  Delete,
  Add,
  Image,
  Description,
  DataUsage,
  Science,
  Assessment,
  TrendingUp,
  People,
  SmartToy,
} from '@mui/icons-material';

interface PersonaTestingAgentProps extends NodeProps {
  data: {
    id: string;
    title: string;
    description?: string;
    persona?: any;
    testResults?: any[];
    isActive?: boolean;
    onUpdate?: (data: any) => void;
    onDelete?: (id: string) => void;
  };
}

interface PersonaData {
  id: string;
  name: string;
  age: number;
  occupation: string;
  demographics: string;
  goals: string[];
  painPoints: string[];
  behaviors: string[];
  image?: string;
  description: string;
  createdBy: 'ai' | 'human' | 'data';
  createdAt: Date;
}

interface TestResult {
  id: string;
  testType: 'usability' | 'sales' | 'accessibility' | 'perception' | 'strategy';
  title: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  score?: number;
  insights: string[];
  recommendations: string[];
  data?: any;
  createdAt: Date;
}

const PersonaTestingAgent: React.FC<PersonaTestingAgentProps> = ({ data, id }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [personaInput, setPersonaInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState<TestResult | null>(null);
  const [personas, setPersonas] = useState<PersonaData[]>(data.persona ? [data.persona] : []);
  const [testResults, setTestResults] = useState<TestResult[]>(data.testResults || []);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const testTypes = [
    {
      id: 'usability',
      name: 'Usability Test',
      icon: <Visibility />,
      description: 'Test how easily users can navigate and complete tasks',
      color: '#4CAF50',
    },
    {
      id: 'sales',
      name: 'Sales Strategy Test',
      icon: <ShoppingCart />,
      description: 'Validate sales approach and conversion strategies',
      color: '#FF9800',
    },
    {
      id: 'accessibility',
      name: 'Accessibility Test',
      icon: <Accessibility />,
      description: 'Ensure design is accessible to all users',
      color: '#9C27B0',
    },
    {
      id: 'perception',
      name: 'Design Perception Test',
      icon: <Palette />,
      description: 'Understand how users perceive visual design',
      color: '#2196F3',
    },
    {
      id: 'strategy',
      name: 'Strategy Validation',
      icon: <TrendingUp />,
      description: 'Test overall product strategy and positioning',
      color: '#F44336',
    },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePersonaFromDescription = async (description: string) => {
    // Simulate AI persona generation
    const persona: PersonaData = {
      id: `persona_${Date.now()}`,
      name: 'AI Generated Persona',
      age: 28,
      occupation: 'Product Manager',
      demographics: 'Urban, Tech-savvy',
      goals: ['Increase productivity', 'Streamline workflows'],
      painPoints: ['Complex interfaces', 'Time-consuming processes'],
      behaviors: ['Prefers mobile-first design', 'Values efficiency'],
      description,
      createdBy: 'ai',
      createdAt: new Date(),
    };
    return persona;
  };

  const generatePersonaFromImage = async (imageData: string) => {
    // Simulate AI persona generation from image
    const persona: PersonaData = {
      id: `persona_${Date.now()}`,
      name: 'Visual Persona',
      age: 32,
      occupation: 'Designer',
      demographics: 'Creative, Visual-focused',
      goals: ['Create beautiful interfaces', 'Improve user experience'],
      painPoints: ['Poor visual hierarchy', 'Inconsistent branding'],
      behaviors: ['Appreciates aesthetics', 'Values user feedback'],
      image: imageData,
      description: 'Generated from uploaded image analysis',
      createdBy: 'ai',
      createdAt: new Date(),
    };
    return persona;
  };

  const collectDataFromSources = async () => {
    // Simulate data collection from various sources
    const persona: PersonaData = {
      id: `persona_${Date.now()}`,
      name: 'Data-Driven Persona',
      age: 35,
      occupation: 'Analyst',
      demographics: 'Data-driven, Analytical',
      goals: ['Make informed decisions', 'Optimize performance'],
      painPoints: ['Lack of insights', 'Poor data visualization'],
      behaviors: ['Relies on metrics', 'Prefers evidence-based design'],
      description: 'Generated from collected user data',
      createdBy: 'data',
      createdAt: new Date(),
    };
    return persona;
  };

  const runTest = async (testType: string, persona: PersonaData) => {
    const test: TestResult = {
      id: `test_${Date.now()}`,
      testType: testType as any,
      title: `${testTypes.find(t => t.id === testType)?.name} for ${persona.name}`,
      status: 'running',
      insights: [],
      recommendations: [],
      createdAt: new Date(),
    };

    setTestResults(prev => [...prev, test]);
    setCurrentTest(test);
    setIsRunning(true);

    // Simulate test execution
    setTimeout(() => {
      const insights = [
        `${persona.name} shows strong preference for ${testType} approach`,
        `Key insight: ${persona.goals[0]} is primary driver`,
        `Recommendation: Focus on ${persona.painPoints[0]} solution`,
      ];
      
      const recommendations = [
        `Optimize for ${persona.behaviors[0]}`,
        `Address ${persona.painPoints[0]}`,
        `Emphasize ${persona.goals[0]} benefits`,
      ];

      setTestResults(prev => prev.map(t => 
        t.id === test.id 
          ? { ...t, status: 'completed' as const, score: Math.floor(Math.random() * 40) + 60, insights, recommendations }
          : t
      ));
      
      setIsRunning(false);
      setCurrentTest(null);
    }, 3000);
  };

  const renderPersonaCard = (persona: PersonaData) => (
    <Card key={persona.id} sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
            {persona.image ? (
              <img src={persona.image} alt={persona.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <PersonAdd />
            )}
          </Avatar>
          <Box>
            <Typography variant="h6">{persona.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {persona.age} • {persona.occupation}
            </Typography>
            <Chip 
              label={persona.createdBy.toUpperCase()} 
              size="small" 
              color={persona.createdBy === 'ai' ? 'primary' : persona.createdBy === 'data' ? 'secondary' : 'default'}
            />
          </Box>
        </Box>
        
        <Typography variant="body2" sx={{ mb: 2 }}>
          {persona.description}
        </Typography>
        
        <Grid container spacing={1}>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="primary">Goals:</Typography>
            {persona.goals.map((goal, index) => (
              <Chip key={index} label={goal} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
            ))}
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="error">Pain Points:</Typography>
            {persona.painPoints.map((pain, index) => (
              <Chip key={index} label={pain} size="small" variant="outlined" sx={{ mr: 0.5, mb: 0.5 }} />
            ))}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderTestResults = () => (
    <Box>
      {testResults.map((test) => (
        <Paper key={test.id} sx={{ p: 2, mb: 2, border: '1px solid #e0e0e0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            {testTypes.find(t => t.id === test.testType)?.icon}
            <Typography variant="h6" sx={{ ml: 1 }}>
              {test.title}
            </Typography>
            <Chip 
              label={test.status} 
              color={test.status === 'completed' ? 'success' : test.status === 'running' ? 'warning' : 'default'}
              size="small"
              sx={{ ml: 'auto' }}
            />
          </Box>
          
          {test.status === 'running' && <LinearProgress sx={{ mb: 2 }} />}
          
          {test.status === 'completed' && (
            <Box>
              <Typography variant="h4" color="primary" sx={{ mb: 2 }}>
                Score: {test.score}/100
              </Typography>
              
              <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                Key Insights:
              </Typography>
              <List dense>
                {test.insights.map((insight, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <Psychology />
                    </ListItemIcon>
                    <ListItemText primary={insight} />
                  </ListItem>
                ))}
              </List>
              
              <Typography variant="subtitle2" color="primary" sx={{ mb: 1, mt: 2 }}>
                Recommendations:
              </Typography>
              <List dense>
                {test.recommendations.map((rec, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <TrendingUp />
                    </ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
              
              <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                <Button size="small" startIcon={<Download />}>Export</Button>
                <Button size="small" startIcon={<Share />}>Share</Button>
              </Box>
            </Box>
          )}
        </Paper>
      ))}
    </Box>
  );

  return (
    <Box
      sx={{
        width: 400,
        minHeight: 500,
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
          <SmartToy sx={{ mr: 1 }} />
          <Typography variant="h6">Persona Testing Agent</Typography>
        </Box>
        <IconButton size="small" sx={{ color: 'white' }}>
          <Delete />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ p: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 2 }}>
          <Tab label="Personas" />
          <Tab label="Tests" />
          <Tab label="Results" />
        </Tabs>

        {/* Personas Tab */}
        {activeTab === 0 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Define Personas
            </Typography>
            
            {/* Persona Creation Methods */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12}>
                <Card sx={{ p: 2, border: '1px dashed #ccc' }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Describe Persona</Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Describe your target user: age, occupation, goals, pain points..."
                    value={personaInput}
                    onChange={(e) => setPersonaInput(e.target.value)}
                  />
                  <Button
                    size="small"
                    startIcon={<Psychology />}
                    onClick={async () => {
                      const persona = await generatePersonaFromDescription(personaInput);
                      setPersonas(prev => [...prev, persona]);
                      setPersonaInput('');
                    }}
                    sx={{ mt: 1 }}
                  >
                    Generate with AI
                  </Button>
                </Card>
              </Grid>
              
              <Grid item xs={6}>
                <Card sx={{ p: 2, border: '1px dashed #ccc', textAlign: 'center' }}>
                  <Upload sx={{ fontSize: 40, color: '#666', mb: 1 }} />
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Upload Image</Typography>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                  <Button
                    size="small"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!uploadedImage}
                  >
                    {uploadedImage ? 'Generate Persona' : 'Select Image'}
                  </Button>
                </Card>
              </Grid>
              
              <Grid item xs={6}>
                <Card sx={{ p: 2, border: '1px dashed #ccc', textAlign: 'center' }}>
                  <DataUsage sx={{ fontSize: 40, color: '#666', mb: 1 }} />
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Collect Data</Typography>
                  <Button
                    size="small"
                    startIcon={<Analytics />}
                    onClick={async () => {
                      const persona = await collectDataFromSources();
                      setPersonas(prev => [...prev, persona]);
                    }}
                  >
                    Gather Insights
                  </Button>
                </Card>
              </Grid>
            </Grid>

            {/* Persona List */}
            {personas.length > 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Created Personas ({personas.length})
                </Typography>
                {personas.map(renderPersonaCard)}
              </Box>
            )}
          </Box>
        )}

        {/* Tests Tab */}
        {activeTab === 1 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Run Tests
            </Typography>
            
            {personas.length === 0 ? (
              <Alert severity="info">
                Create personas first to run tests
              </Alert>
            ) : (
              <Grid container spacing={2}>
                {testTypes.map((testType) => (
                  <Grid item xs={12} key={testType.id}>
                    <Card sx={{ p: 2, border: '1px solid #e0e0e0' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Box sx={{ color: testType.color, mr: 2 }}>
                          {testType.icon}
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6">{testType.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {testType.description}
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          startIcon={<PlayArrow />}
                          onClick={() => runTest(testType.id, personas[0])}
                          disabled={isRunning}
                        >
                          Run Test
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* Results Tab */}
        {activeTab === 2 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Test Results
            </Typography>
            {testResults.length === 0 ? (
              <Alert severity="info">
                No test results yet. Run some tests first.
              </Alert>
            ) : (
              renderTestResults()
            )}
          </Box>
        )}
      </Box>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        sx={{
          position: 'absolute',
          bottom: 16,
          right: 16,
        }}
        onClick={() => setIsDialogOpen(true)}
      >
        <Add />
      </Fab>

      {/* Dialog for Quick Actions */}
      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Quick Actions</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Choose a quick action for your persona testing agent
          </Typography>
          <List>
            <ListItem button onClick={() => { setActiveTab(0); setIsDialogOpen(false); }}>
              <ListItemIcon><PersonAdd /></ListItemIcon>
              <ListItemText primary="Create New Persona" />
            </ListItem>
            <ListItem button onClick={() => { setActiveTab(1); setIsDialogOpen(false); }}>
              <ListItemIcon><Science /></ListItemIcon>
              <ListItemText primary="Run All Tests" />
            </ListItem>
            <ListItem button onClick={() => { setActiveTab(2); setIsDialogOpen(false); }}>
              <ListItemIcon><Assessment /></ListItemIcon>
              <ListItemText primary="View Results" />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PersonaTestingAgent;
