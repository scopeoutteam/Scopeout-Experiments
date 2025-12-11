import React, { useState } from 'react';
import { Box, IconButton, Typography, Paper, InputBase, Divider, Button, Menu, MenuItem, TextField } from '@mui/material';
import { styled } from '@mui/material/styles';
import {
    ArrowBack as BackIcon,
    ArrowForward as ForwardIcon,
    Refresh as RefreshIcon,
    Close as CloseIcon,
    Add as AddIcon,
    MoreVert as MoreIcon,
    Public as PublicIcon,
    Lock as LockIcon,
    AutoAwesome as AIIcon,
    RadioButtonChecked as RecordIcon,
    CropFree as ScreenshotIcon,
    KeyboardArrowDown as ArrowDownIcon,
    CheckCircle as CheckIcon,
    SmartToy as RobotIcon,
    Google as GoogleIcon,
    Search as SearchIcon
} from '@mui/icons-material';

interface BrowserSubPageProps {
    nodeId: string;
    nodeTitle: string;
    onBack: () => void;
}

// --- Styled Components ---

const MainContainer = styled(Box)(({ theme }) => ({
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    zIndex: 1300,
    display: 'flex',
    flexDirection: 'column',
    color: '#333',
}));

const TopBar = styled(Box)(({ theme }) => ({
    height: 64,
    backgroundColor: '#fff',
    borderBottom: '1px solid #E5E7EB',
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    gap: 16,
}));

const AddressBar = styled(Paper)(({ theme }) => ({
    height: 36,
    backgroundColor: '#F3F4F6',
    borderRadius: 18,
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px',
    boxShadow: 'none',
    border: '1px solid transparent',
    flex: 1,
    maxWidth: 600,
    '&:focus-within': {
        backgroundColor: '#fff',
        border: '1px solid #3B82F6',
        boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.2)',
    }
}));

const TabItem = styled(Box)<{ active?: boolean }>(({ theme, active }) => ({
    height: 36,
    padding: '0 12px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    backgroundColor: active ? '#F3F4F6' : 'transparent',
    cursor: 'pointer',
    maxWidth: 160,
    '&:hover': {
        backgroundColor: active ? '#F3F4F6' : '#F9FAFB',
    }
}));

const AssistantSidebar = styled(Box)(({ theme }) => ({
    width: 320,
    backgroundColor: '#fff',
    borderRight: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
}));

const MediaSidebar = styled(Box)(({ theme }) => ({
    width: 300,
    backgroundColor: '#fff',
    borderLeft: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
}));

const BrowserContent = styled(Box)<{ isAIControlling?: boolean }>(({ theme, isAIControlling }) => ({
    flex: 1,
    backgroundColor: '#fff',
    position: 'relative',
    display: 'flex',
    transition: 'all 0.3s ease',
    ...(isAIControlling && {
        boxShadow: 'inset 0 0 60px rgba(45, 212, 191, 0.2)', // Teal/Cyan soft gradient
        border: '4px solid rgba(45, 212, 191, 0.3)',
    })
}));

// --- Helper Components ---

const Chip = ({ label, size, sx, variant, color }: any) => (
    <Box sx={{
        px: 1.5,
        py: 0.5,
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 600,
        border: variant === 'outlined' ? '1px solid #E5E7EB' : 'none',
        bgcolor: color === 'primary' ? '#EFF6FF' : (variant === 'outlined' ? 'transparent' : '#F3F4F6'),
        color: color === 'primary' ? '#2563EB' : '#374151',
        ...sx
    }}>
        {label}
    </Box>
);

const ChatMessage = ({ role, content }: { role: 'user' | 'assistant', content: React.ReactNode }) => (
    <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        mb: 3,
        alignItems: role === 'user' ? 'flex-end' : 'flex-start'
    }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: role === 'user' ? 'row-reverse' : 'row' }}>
            <Box sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: role === 'user' ? '#E5E7EB' : '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: role === 'user' ? '#4B5563' : '#16A34A'
            }}>
                {role === 'user' ? <Typography variant="caption">U</Typography> : <RobotIcon sx={{ fontSize: 14 }} />}
            </Box>
            <Typography variant="caption" fontWeight={600} color="text.secondary">
                {role === 'user' ? 'You' : 'Scopeout Assistant'}
            </Typography>
        </Box>
        <Paper elevation={0} sx={{
            p: 2,
            bgcolor: role === 'user' ? '#F3F4F6' : '#fff',
            border: '1px solid',
            borderColor: role === 'user' ? 'transparent' : '#E5E7EB',
            borderRadius: 2,
            maxWidth: '90%'
        }}>
            {content}
        </Paper>
    </Box>
);

const MediaItem = ({ title, time, type }: { title: string, time: string, type: 'recording' | 'screenshot' }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, '&:hover': { bgcolor: '#F9FAFB' }, borderRadius: 2, cursor: 'pointer' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
                width: 32,
                height: 32,
                borderRadius: 1,
                bgcolor: type === 'recording' ? '#FEF2F2' : '#EFF6FF',
                color: type === 'recording' ? '#EF4444' : '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {type === 'recording' ? <RecordIcon sx={{ fontSize: 16 }} /> : <ScreenshotIcon sx={{ fontSize: 16 }} />}
            </Box>
            <Box>
                <Typography variant="body2" fontWeight={500}>{title}</Typography>
                <Typography variant="caption" color="text.secondary">{time}</Typography>
            </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small"><AddIcon fontSize="small" /></IconButton>
            <IconButton size="small"><CloseIcon fontSize="small" /></IconButton>
        </Box>
    </Box>
);

// --- Main Component ---

const BrowserSubPage: React.FC<BrowserSubPageProps> = ({
    nodeId,
    nodeTitle,
    onBack,
}) => {
    const [url, setUrl] = useState('https://www.google.com/');
    const [inputUrl, setInputUrl] = useState('https://www.google.com/');
    const [tabs, setTabs] = useState([
        { id: 1, title: 'New tab', active: false },
        { id: 2, title: 'Google', active: true },
    ]);
    const [isAssistantOpen, setIsAssistantOpen] = useState(false);
    const [isMediaPanelOpen, setIsMediaPanelOpen] = useState(false);
    const [isAIControlling, setIsAIControlling] = useState(false);
    const [prompt, setPrompt] = useState('');

    const handleNavigate = (e: React.FormEvent) => {
        e.preventDefault();
        let targetUrl = inputUrl;
        if (!targetUrl.startsWith('http')) {
            targetUrl = `https://${targetUrl}`;
        }
        setUrl(targetUrl);
    };

    const handleTabClick = (id: number) => {
        setTabs(tabs.map(t => ({ ...t, active: t.id === id })));
    };

    const toggleAIControl = () => {
        setIsAIControlling(!isAIControlling);
    };

    return (
        <MainContainer>
            {/* Top Bar */}
            <TopBar>
                {/* App Nav */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <IconButton onClick={onBack} size="small">
                        <BackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#2563EB', letterSpacing: '-0.5px' }}>
                        Scopeout
                    </Typography>
                    <Chip label="Beta" size="small" variant="filled" />
                    <Divider orientation="vertical" flexItem sx={{ height: 20, alignSelf: 'center', mx: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">Untitled /</Typography>
                    <Typography variant="body2" fontWeight={600}>Browser</Typography>
                    <ArrowDownIcon fontSize="small" sx={{ color: '#6B7280', cursor: 'pointer' }} />
                </Box>

                {/* Browser Controls */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, ml: 2 }}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" disabled><BackIcon fontSize="small" /></IconButton>
                        <IconButton size="small" disabled><ForwardIcon fontSize="small" /></IconButton>
                    </Box>

                    <AddressBar component="form" onSubmit={handleNavigate}>
                        <GoogleIcon sx={{ fontSize: 16, color: '#EA4335', mr: 1 }} />
                        <InputBase
                            sx={{ flex: 1, fontSize: 14 }}
                            value={inputUrl}
                            onChange={(e) => setInputUrl(e.target.value)}
                        />
                        <IconButton size="small" sx={{ p: 0.5 }}>
                            <RefreshIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" sx={{ p: 0.5 }}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </AddressBar>

                    {/* Tabs */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflowX: 'auto' }}>
                        {tabs.map(tab => (
                            <TabItem key={tab.id} active={tab.active} onClick={() => handleTabClick(tab.id)}>
                                {tab.title === 'Google' && <GoogleIcon sx={{ fontSize: 14, color: '#EA4335' }} />}
                                <Typography variant="body2" sx={{ fontSize: 13, fontWeight: tab.active ? 500 : 400 }}>
                                    {tab.title}
                                </Typography>
                                <IconButton size="small" sx={{ p: 0.25, opacity: 0.6, '&:hover': { opacity: 1 } }}>
                                    <CloseIcon sx={{ fontSize: 12 }} />
                                </IconButton>
                            </TabItem>
                        ))}
                        <IconButton size="small">
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>

                {/* Actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                        variant="outlined"
                        startIcon={<AIIcon />}
                        onClick={() => setIsAssistantOpen(!isAssistantOpen)}
                        sx={{
                            borderRadius: 5,
                            textTransform: 'none',
                            borderColor: isAssistantOpen ? '#2563EB' : '#E5E7EB',
                            color: isAssistantOpen ? '#2563EB' : '#374151',
                            bgcolor: isAssistantOpen ? '#EFF6FF' : '#fff',
                            height: 36,
                            whiteSpace: 'nowrap'
                        }}
                    >
                        Ask AI
                    </Button>
                    <IconButton
                        size="small"
                        title="Screen Record"
                        onClick={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
                        sx={{ color: isMediaPanelOpen ? '#2563EB' : 'inherit' }}
                    >
                        <RecordIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        title="Screenshot"
                        onClick={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
                        sx={{ color: isMediaPanelOpen ? '#2563EB' : 'inherit' }}
                    >
                        <ScreenshotIcon fontSize="small" />
                    </IconButton>
                    <Box sx={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', border: '1px solid #E5E7EB' }}>
                        <img src="https://ui-avatars.com/api/?name=User&background=random" alt="Profile" style={{ width: '100%', height: '100%' }} />
                    </Box>
                </Box>
            </TopBar>

            {/* Content Area */}
            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* Left Assistant Sidebar */}
                {isAssistantOpen && (
                    <AssistantSidebar>
                        <Box sx={{ p: 2, borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AIIcon sx={{ color: '#2563EB', fontSize: 20 }} />
                                <Typography variant="subtitle2" fontWeight={600}>Scopeout Assistant</Typography>
                            </Box>
                            <IconButton size="small" onClick={() => setIsAssistantOpen(false)}><CloseIcon fontSize="small" /></IconButton>
                        </Box>

                        <Box sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#F9FAFB' }}>
                            <ChatMessage
                                role="user"
                                content={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284C7' }}>R</Box>
                                        <Typography variant="body2">Generate me a ui of food delivery app</Typography>
                                    </Box>
                                }
                            />

                            <Box sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <CheckIcon sx={{ color: '#10B981', fontSize: 16 }} />
                                    <Typography variant="caption" fontWeight={600} color="text.primary">Thinking</Typography>
                                    <IconButton size="small" sx={{ ml: 'auto' }}><ArrowDownIcon fontSize="small" /></IconButton>
                                </Box>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>Completed in: 2 minutes</Typography>
                                <Box sx={{ pl: 2, borderLeft: '2px solid #10B981' }}>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                                        The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens...
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Box sx={{ p: 2, borderTop: '1px solid #E5E7EB', bgcolor: '#fff' }}>
                            <Box sx={{ display: 'flex', gap: 1, mb: 2, overflowX: 'auto' }}>
                                <Chip label="Improve metrics" variant="outlined" color="warning" sx={{ borderColor: '#FCD34D', color: '#D97706', bgcolor: '#FFFBEB' }} />
                                <Chip label="Download report" variant="outlined" color="warning" sx={{ borderColor: '#FCD34D', color: '#D97706', bgcolor: '#FFFBEB' }} />
                            </Box>
                            <Paper variant="outlined" sx={{ p: '2px 4px', display: 'flex', alignItems: 'center', borderRadius: 3 }}>
                                <IconButton sx={{ p: '10px' }} aria-label="add">
                                    <AddIcon />
                                </IconButton>
                                <TextField
                                    sx={{ ml: 1, flex: 1, '& fieldset': { border: 'none' } }}
                                    placeholder="What would you like to make?"
                                    variant="outlined"
                                    size="small"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            toggleAIControl(); // Simulate AI control on enter
                                        }
                                    }}
                                />
                                <IconButton color="primary" sx={{ p: '10px', bgcolor: '#111827', color: '#fff', '&:hover': { bgcolor: '#000' } }}>
                                    <AIIcon />
                                </IconButton>
                            </Paper>
                        </Box>
                    </AssistantSidebar>
                )}

                {/* Main Browser Content */}
                <BrowserContent isAIControlling={isAIControlling}>
                    <iframe
                        src={url}
                        style={{ width: '100%', height: '100%', border: 'none' }}
                        title="Browser Content"
                        sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                    />
                </BrowserContent>

                {/* Right Media Sidebar */}
                {isMediaPanelOpen && (
                    <MediaSidebar>
                        <Box sx={{ p: 2, borderBottom: '1px solid #E5E7EB' }}>
                            <Paper
                                component="form"
                                sx={{ p: '2px 4px', display: 'flex', alignItems: 'center', bgcolor: '#F3F4F6', boxShadow: 'none' }}
                            >
                                <IconButton sx={{ p: '10px' }} aria-label="search">
                                    <SearchIcon />
                                </IconButton>
                                <InputBase
                                    sx={{ ml: 1, flex: 1 }}
                                    placeholder="Search recordings & Screenshots"
                                    inputProps={{ 'aria-label': 'search recordings' }}
                                />
                            </Paper>
                        </Box>

                        <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>Session Recordings</Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 4 }}>
                                <MediaItem title="Session Recording 1" time="3 mins ago" type="recording" />
                                <MediaItem title="Session Recording 2" time="3 mins ago" type="recording" />
                                <MediaItem title="Session Recording 3" time="3 mins ago" type="recording" />
                            </Box>

                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>Screenshots</Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <MediaItem title="Screenshot 1" time="3 mins ago" type="screenshot" />
                                <MediaItem title="Screenshot 2" time="3 mins ago" type="screenshot" />
                            </Box>
                        </Box>
                    </MediaSidebar>
                )}
            </Box>
        </MainContainer>
    );
};

export default BrowserSubPage;
