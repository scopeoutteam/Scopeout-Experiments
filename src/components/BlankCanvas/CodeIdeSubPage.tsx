import React, { useState } from 'react';
import { Box, IconButton, Typography, Paper, TextField, Button, Divider, Tabs, Tab, Breadcrumbs, Link, Menu, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import {
    ArrowBack as BackIcon,
    PlayArrow as RunIcon,
    Save as SaveIcon,
    AutoAwesome as AIIcon,
    Folder as FolderIcon,
    InsertDriveFile as FileIcon,
    Search as SearchIcon,
    KeyboardArrowDown as ArrowDownIcon,
    KeyboardArrowRight as ArrowRightIcon,
    Close as CloseIcon,
    Add as AddIcon,
    Share as ShareIcon,
    Publish as PublishIcon,
    Refresh as RefreshIcon,
    Download as DownloadIcon,
    PhoneIphone as PhoneIcon,
    TabletAndroid as TabletIcon,
    Laptop as LaptopIcon,
    DesktopWindows as DesktopIcon,
    ZoomIn as ZoomInIcon,
    ZoomOut as ZoomOutIcon,
    ChatBubbleOutline as ChatIcon,
    SmartToy as RobotIcon,
    MoreHoriz as MoreIcon,
    CheckCircle as CheckIcon,
    ContentCopy as CopyIcon
} from '@mui/icons-material';
import Editor from '@monaco-editor/react';
import { styled } from '@mui/material/styles';

interface CodeIdeSubPageProps {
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
    backgroundColor: '#F9FAFB',
    zIndex: 1300,
    display: 'flex',
    flexDirection: 'column',
    color: '#333',
}));

const TopBarContainer = styled(Box)(({ theme }) => ({
    height: 60,
    backgroundColor: '#fff',
    borderBottom: '1px solid #E5E7EB',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    flexShrink: 0,
}));

const AssistantSidebar = styled(Box)(({ theme }) => ({
    width: 320,
    backgroundColor: '#fff',
    borderRight: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
}));

const FileExplorerSidebar = styled(Box)(({ theme }) => ({
    width: 240,
    backgroundColor: '#fff',
    borderRight: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
}));

const ContentArea = styled(Box)(({ theme }) => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    position: 'relative',
}));

const TerminalPanel = styled(Box)(({ theme }) => ({
    height: 200,
    backgroundColor: '#fff',
    borderTop: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
}));

const DeviceFrame = styled(Box)(({ theme }) => ({
    backgroundColor: '#fff',
    border: '8px solid #E5E7EB',
    borderRadius: 32,
    overflow: 'hidden',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    position: 'relative',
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

const FileTreeItem = ({ name, level, isFolder, isOpen, onClick }: { name: string, level: number, isFolder?: boolean, isOpen?: boolean, onClick?: () => void }) => (
    <Box
        onClick={onClick}
        sx={{
            display: 'flex',
            alignItems: 'center',
            py: 0.5,
            px: 2,
            pl: 2 + level * 2,
            cursor: 'pointer',
            '&:hover': { bgcolor: '#F3F4F6' },
            color: '#4B5563',
            fontSize: '13px',
            userSelect: 'none'
        }}
    >
        {isFolder && (
            <Box sx={{ mr: 0.5, display: 'flex', alignItems: 'center' }}>
                {isOpen ? <ArrowDownIcon sx={{ fontSize: 16, color: '#9CA3AF' }} /> : <ArrowRightIcon sx={{ fontSize: 16, color: '#9CA3AF' }} />}
            </Box>
        )}
        {!isFolder && <Box sx={{ width: 20 }} />}
        {isFolder ? <FolderIcon sx={{ fontSize: 18, mr: 1, color: '#9CA3AF' }} /> : <FileIcon sx={{ fontSize: 16, mr: 1, color: '#9CA3AF' }} />}
        <Typography variant="body2" sx={{ fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>{name}</Typography>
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

// --- Main Component ---

const CodeIdeSubPage: React.FC<CodeIdeSubPageProps> = ({
    nodeId,
    nodeTitle,
    onBack,
}) => {
    const [viewMode, setViewMode] = useState<'code' | 'preview'>('code');
    const [code, setCode] = useState(`import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// Alert Component Implementation
const alertVariants = cva(
  'relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:pl-7',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground',
        destructive:
          'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

export { Alert, alertVariants };`);

    const [prompt, setPrompt] = useState('');
    const [activeTab, setActiveTab] = useState(0);
    const [terminalTab, setTerminalTab] = useState(0);
    const [device, setDevice] = useState('iPhone 16');
    const [zoom, setZoom] = useState(100);
    const [publishAnchorEl, setPublishAnchorEl] = useState<null | HTMLElement>(null);
    const [isAssistantOpen, setIsAssistantOpen] = useState(false);

    // Mock file tree state
    const [folders, setFolders] = useState({
        scopeout: true,
        client: true,
        components: true,
        pages: false,
    });

    const toggleFolder = (folder: keyof typeof folders) => {
        setFolders(prev => ({ ...prev, [folder]: !prev[folder] }));
    };

    const handlePublishClick = (event: React.MouseEvent<HTMLElement>) => {
        setPublishAnchorEl(event.currentTarget);
    };

    const handlePublishClose = () => {
        setPublishAnchorEl(null);
    };

    return (
        <MainContainer>
            {/* Top Bar */}
            <TopBarContainer>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={onBack} size="small">
                        <BackIcon />
                    </IconButton>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#2563EB', letterSpacing: '-0.5px' }}>
                            Scopeout
                        </Typography>
                        <Chip label="Beta" size="small" variant="filled" />
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 20, alignSelf: 'center' }} />
                    <Breadcrumbs separator="›" aria-label="breadcrumb" sx={{ fontSize: 14 }}>
                        <Link underline="hover" color="inherit" href="/">Untitled</Link>
                        <Typography color="text.primary" fontWeight={500}>Code</Typography>
                    </Breadcrumbs>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ bgcolor: '#F3F4F6', borderRadius: 2, p: 0.5, display: 'flex' }}>
                        <Button
                            size="small"
                            onClick={() => setViewMode('code')}
                            sx={{
                                bgcolor: viewMode === 'code' ? '#fff' : 'transparent',
                                color: viewMode === 'code' ? '#000' : '#6B7280',
                                borderRadius: 1.5,
                                textTransform: 'none',
                                px: 2,
                                boxShadow: viewMode === 'code' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                '&:hover': { bgcolor: viewMode === 'code' ? '#fff' : '#E5E7EB' }
                            }}
                        >
                            Code
                        </Button>
                        <Button
                            size="small"
                            onClick={() => setViewMode('preview')}
                            sx={{
                                bgcolor: viewMode === 'preview' ? '#fff' : 'transparent',
                                color: viewMode === 'preview' ? '#000' : '#6B7280',
                                borderRadius: 1.5,
                                textTransform: 'none',
                                px: 2,
                                boxShadow: viewMode === 'preview' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                '&:hover': { bgcolor: viewMode === 'preview' ? '#fff' : '#E5E7EB' }
                            }}
                        >
                            Preview
                        </Button>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<AIIcon />}
                        onClick={() => setIsAssistantOpen(!isAssistantOpen)}
                        sx={{
                            borderRadius: 5,
                            textTransform: 'none',
                            borderColor: '#E5E7EB',
                            color: isAssistantOpen ? '#2563EB' : '#374151',
                            bgcolor: isAssistantOpen ? '#EFF6FF' : '#fff',
                            borderColor: isAssistantOpen ? '#2563EB' : '#E5E7EB'
                        }}
                    >
                        Ask AI
                    </Button>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton size="small"><DownloadIcon /></IconButton>
                        <Button
                            variant="outlined"
                            endIcon={<ArrowDownIcon />}
                            onClick={handlePublishClick}
                            sx={{ textTransform: 'none', color: '#374151', borderColor: '#E5E7EB' }}
                        >
                            Publish
                        </Button>
                        <Menu
                            anchorEl={publishAnchorEl}
                            open={Boolean(publishAnchorEl)}
                            onClose={handlePublishClose}
                        >
                            <MenuItem onClick={handlePublishClose}>In browser</MenuItem>
                            <MenuItem onClick={handlePublishClose}>Use In-app</MenuItem>
                        </Menu>
                        <Button variant="contained" sx={{ textTransform: 'none', bgcolor: '#111827', '&:hover': { bgcolor: '#000' } }}>
                            Share
                        </Button>
                    </Box>
                </Box>
            </TopBarContainer>

            {/* Main Layout */}
            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* 1. Assistant Sidebar (Conditionally visible) */}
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
                                        The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings...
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
                                />
                                <IconButton color="primary" sx={{ p: '10px', bgcolor: '#111827', color: '#fff', '&:hover': { bgcolor: '#000' } }}>
                                    <AIIcon />
                                </IconButton>
                            </Paper>
                        </Box>
                    </AssistantSidebar>
                )}

                {/* 2. Content Area (Code or Preview) */}
                {viewMode === 'code' ? (
                    <>
                        {/* File Explorer (Only in Code Mode) */}
                        <FileExplorerSidebar>
                            <Box sx={{ p: 2, pb: 1 }}>
                                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                    <Chip label="Files" size="small" sx={{ bgcolor: '#111827', color: '#fff' }} />
                                    <Chip label="Search" size="small" variant="outlined" />
                                </Box>
                            </Box>

                            <Box sx={{ overflowY: 'auto', flex: 1 }}>
                                <FileTreeItem name=".scopeout" level={0} isFolder isOpen={folders.scopeout} onClick={() => toggleFolder('scopeout')} />
                                {folders.scopeout && (
                                    <>
                                        <FileTreeItem name="config.json" level={1} />
                                        <FileTreeItem name="ignore" level={1} />
                                        <FileTreeItem name="prompt" level={1} />
                                    </>
                                )}

                                <FileTreeItem name="Client" level={0} isFolder isOpen={folders.client} onClick={() => toggleFolder('client')} />
                                {folders.client && (
                                    <>
                                        <FileTreeItem name="components" level={1} isFolder isOpen={folders.components} onClick={() => toggleFolder('components')} />
                                        {folders.components && (
                                            <FileTreeItem name="ui" level={2} isFolder isOpen={true} />
                                        )}
                                        <FileTreeItem name="hooks" level={1} isFolder />
                                        <FileTreeItem name="lib" level={1} isFolder />
                                        <FileTreeItem name="pages" level={1} isFolder isOpen={folders.pages} onClick={() => toggleFolder('pages')} />
                                        {folders.pages && (
                                            <>
                                                <FileTreeItem name="App.tsx" level={2} />
                                                <FileTreeItem name="global.css" level={2} />
                                            </>
                                        )}
                                        <FileTreeItem name="vite-env.d.ts" level={1} />
                                    </>
                                )}

                                <FileTreeItem name=".gitignore" level={0} />
                                <FileTreeItem name="components.json" level={0} />
                                <FileTreeItem name="vite.config.js" level={0} />
                            </Box>
                        </FileExplorerSidebar>

                        {/* Code Editor & Terminal */}
                        <ContentArea>
                            {/* File Tab */}
                            <Box sx={{ height: 40, borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', px: 2, bgcolor: '#fff' }}>
                                <Breadcrumbs separator="›" aria-label="breadcrumb" sx={{ fontSize: 13 }}>
                                    <Typography color="text.secondary">src</Typography>
                                    <Typography color="text.secondary">components</Typography>
                                    <Typography color="text.secondary">ui</Typography>
                                    <Typography color="text.primary" sx={{ fontWeight: 500, color: '#059669' }}>&lt;/&gt; alter.tsx</Typography>
                                </Breadcrumbs>
                            </Box>

                            <Box sx={{ flex: 1, position: 'relative' }}>
                                <Editor
                                    height="100%"
                                    defaultLanguage="typescript"
                                    theme="light"
                                    value={code}
                                    onChange={(value) => setCode(value || '')}
                                    options={{
                                        minimap: { enabled: false },
                                        fontSize: 14,
                                        lineNumbers: 'on',
                                        scrollBeyondLastLine: false,
                                        automaticLayout: true,
                                        fontFamily: "'JetBrains Mono', monospace",
                                    }}
                                />
                            </Box>

                            {/* Terminal Panel */}
                            <TerminalPanel>
                                <Box sx={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #E5E7EB', px: 1 }}>
                                    <Tabs value={terminalTab} onChange={(e, v) => setTerminalTab(v)} sx={{ minHeight: 36 }}>
                                        <Tab label="Terminal 1" icon={<Box component="span" sx={{ mr: 1 }}>💻</Box>} iconPosition="start" sx={{ minHeight: 36, textTransform: 'none', fontSize: 13 }} />
                                        <Tab label="Terminal 2" icon={<Box component="span" sx={{ mr: 1 }}>💻</Box>} iconPosition="start" sx={{ minHeight: 36, textTransform: 'none', fontSize: 13 }} />
                                    </Tabs>
                                    <IconButton size="small" sx={{ ml: 1 }}><AddIcon fontSize="small" /></IconButton>
                                </Box>
                                <Box sx={{ p: 2, fontFamily: 'monospace', fontSize: 13, flex: 1, overflowY: 'auto', color: '#333' }}>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                        ~/project $ npm run dev
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#10B981' }}>
                                        &gt; scopeout-app@0.1.0 dev
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#10B981' }}>
                                        &gt; vite
                                    </Typography>
                                    <br />
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#3B82F6' }}>
                                        VITE v4.4.9  ready in 420 ms
                                    </Typography>
                                    <br />
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                        ➜  Local:   http://localhost:5173/
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                        ➜  Network: use --host to expose
                                    </Typography>
                                </Box>
                            </TerminalPanel>
                        </ContentArea>
                    </>
                ) : (
                    /* Preview Mode */
                    <ContentArea sx={{ bgcolor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                        <DeviceFrame sx={{
                            width: device === 'iPhone 16' ? 393 : (device === 'Android compact' ? 410 : '100%'),
                            height: device === 'iPhone 16' ? 852 : (device === 'Android compact' ? 917 : '100%'),
                            maxHeight: '90vh',
                            transform: `scale(${zoom / 100})`,
                        }}>
                            <iframe
                                src="about:blank"
                                style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#fff' }}
                                title="Preview"
                            />
                        </DeviceFrame>

                        {/* Bottom Toolbar for Preview */}
                        <Paper
                            elevation={3}
                            sx={{
                                position: 'absolute',
                                bottom: 24,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 1,
                                borderRadius: 3,
                                bgcolor: '#fff'
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconButton size="small"><PhoneIcon /></IconButton>
                                <Select
                                    value={device}
                                    onChange={(e) => setDevice(e.target.value)}
                                    size="small"
                                    variant="standard"
                                    disableUnderline
                                    sx={{ fontSize: 14, fontWeight: 500, minWidth: 120 }}
                                >
                                    <MenuItem value="Android compact">Android compact (410 x 917)</MenuItem>
                                    <MenuItem value="Android medium">Android medium (700 x 840)</MenuItem>
                                    <Divider />
                                    <MenuItem value="iPhone 16">iPhone 16 (393 x 852)</MenuItem>
                                    <MenuItem value="iPhone 16 pro">iPhone 16 pro (402 x 874)</MenuItem>
                                    <MenuItem value="iPhone 16 pro max">iPhone 16 pro max (440 x 956)</MenuItem>
                                </Select>
                            </Box>
                            <Divider orientation="vertical" flexItem sx={{ height: 20, alignSelf: 'center' }} />
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconButton size="small" onClick={() => setZoom(Math.max(50, zoom - 10))}><ZoomOutIcon /></IconButton>
                                <Typography variant="body2" sx={{ minWidth: 40, textAlign: 'center' }}>{zoom}%</Typography>
                                <IconButton size="small" onClick={() => setZoom(Math.min(150, zoom + 10))}><ZoomInIcon /></IconButton>
                            </Box>
                        </Paper>
                    </ContentArea>
                )}

            </Box>
        </MainContainer>
    );
};

export default CodeIdeSubPage;
