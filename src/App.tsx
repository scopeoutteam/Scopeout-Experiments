import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Home from './pages/home';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Profile from './pages/auth/Profile';
import Templates from './pages/templates';
import KnowledgeBase from './pages/knowledge-base';
import Integrations from './pages/integrations';
import KnowledgeBaseDetails from './pages/knowledge-base/knowledge-base-details';
import StartWithAi from './pages/home/start-with-ai';
import BlankCanvasPage from './pages/blank-canvas';
import ThinkingDemoPage from './pages/thinking-demo';
import AgenticDemoPage from './pages/agentic-demo';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { theme } from './theme';
import 'remixicon/fonts/remixicon.css'


export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Direct to dashboard - authentication disabled */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Navigate to="/home" replace />} />
          <Route path="/signin" element={<Navigate to="/home" replace />} />
          {/* Dashboard */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute> <Home /> </ProtectedRoute>} />
          <Route path="/home/start-with-ai/:id" element={<ProtectedRoute> <StartWithAi /> </ProtectedRoute>} />
          <Route path="/templates" element={<ProtectedRoute> <Templates /> </ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute> <Integrations /> </ProtectedRoute>} />
          <Route path="/knowledge-base" element={<ProtectedRoute> <KnowledgeBase /> </ProtectedRoute>} />
          <Route path="/knowledge-base/:id" element={<ProtectedRoute> <KnowledgeBaseDetails /> </ProtectedRoute>} />
          <Route path="/blank-canvas" element={<ProtectedRoute><BlankCanvasPage /></ProtectedRoute>} />
          <Route path="/thinking-demo" element={<ProtectedRoute><ThinkingDemoPage /></ProtectedRoute>} />
          <Route path="/agentic-demo" element={<ProtectedRoute><AgenticDemoPage /></ProtectedRoute>} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}