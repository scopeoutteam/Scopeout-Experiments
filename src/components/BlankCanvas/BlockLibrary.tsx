import React, { useState, useMemo } from 'react';
import {
    Drawer,
    Box,
    Typography,
    Button,
    Tabs,
    Tab,
    TextField,
    InputAdornment,
    IconButton,
    Chip,
    Collapse,
    Grid2 as Grid, // Using Grid2 as Grid for MUI v6
    Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { BlockItem } from './types';
import BlockTypeModal from './BlockTypeModal';
import { alpha } from '@mui/material/styles';

// Icons
import UploadIcon from '@mui/icons-material/Upload';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import ViewQuiltIcon from '@mui/icons-material/ViewQuilt';
import CodeIcon from '@mui/icons-material/Code';
import PublicIcon from '@mui/icons-material/Public';
import GitHubIcon from '@mui/icons-material/GitHub';
import StorageIcon from '@mui/icons-material/Storage';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmailIcon from '@mui/icons-material/Email';
import GroupIcon from '@mui/icons-material/Group';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LockIcon from '@mui/icons-material/Lock';

// --- Dummy Data ---
const DUMMY_BLOCKS: BlockItem[] = [
    // Quick Access
    { id: 'qa1', name: 'Upload', description: 'Upload files', category: 'Quick Access', icon: <UploadIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'qa2', name: 'Download', description: 'Download assets', category: 'Quick Access', icon: <DownloadIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'qa3', name: 'Preview', description: 'Preview content', category: 'Quick Access', icon: <VisibilityIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'qa4', name: 'AI Chat', description: 'Chat with AI', category: 'Quick Access', icon: <ChatBubbleOutlineIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'qa5', name: 'Use In-app', description: 'Use within app', category: 'Quick Access', icon: <ExitToAppIcon fontSize="large" sx={{ color: '#2B776E' }} /> },

    // Workspaces
    { id: 'ws1', name: 'Canvas', description: 'Visual canvas', category: 'Workspaces', icon: <ViewQuiltIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'ws2', name: 'Code', description: 'Code editor', category: 'Workspaces', icon: <CodeIcon fontSize="large" sx={{ color: '#2B776E' }} /> },
    { id: 'ws3', name: 'Browser', description: 'Web browser', category: 'Workspaces', icon: <PublicIcon fontSize="large" sx={{ color: '#2B776E' }} /> },

    // Integrations - Code
    { id: 'int_c1', name: 'Cursor', description: 'AI Code Editor', category: 'Integrations', group: 'Code', icon: <SmartToyIcon sx={{ color: '#2B776E' }} /> },
    { id: 'int_c2', name: 'Github', description: 'Version Control', category: 'Integrations', group: 'Code', icon: <GitHubIcon sx={{ color: '#2B776E' }} /> },

    // Integrations - Analytics
    { id: 'int_a1', name: 'Google Analytics', description: 'Web Analytics', category: 'Integrations', group: 'Analytics', icon: <BarChartIcon sx={{ color: '#F4B400' }} /> },
    { id: 'int_a2', name: 'Mix Panel', description: 'Product Analytics', category: 'Integrations', group: 'Analytics', icon: <BarChartIcon sx={{ color: '#7856FF' }} /> },
    { id: 'int_a3', name: 'Tableau', description: 'Data Viz', category: 'Integrations', group: 'Analytics', icon: <BarChartIcon sx={{ color: '#E97627' }} /> },
    { id: 'int_a4', name: 'Power BI', description: 'Business Analytics', category: 'Integrations', group: 'Analytics', icon: <BarChartIcon sx={{ color: '#F2C811' }} /> },

    // Integrations - Databases
    { id: 'int_d1', name: 'Mongo DB', description: 'NoSQL Database', category: 'Integrations', group: 'Databases', icon: <StorageIcon sx={{ color: '#47A248' }} /> },
    { id: 'int_d2', name: 'MY SQL', description: 'Relational Database', category: 'Integrations', group: 'Databases', icon: <StorageIcon sx={{ color: '#00758F' }} /> },

    // Integrations - Marketing
    { id: 'int_m1', name: 'HubSpot', description: 'CRM', category: 'Integrations', group: 'Marketing', icon: <GroupIcon sx={{ color: '#FF7A59' }} /> },
    { id: 'int_m2', name: 'Mailchimp', description: 'Email Marketing', category: 'Integrations', group: 'Marketing', icon: <EmailIcon sx={{ color: '#FFE01B' }} /> },
    { id: 'int_m3', name: 'Linear', description: 'Issue Tracking', category: 'Integrations', group: 'Marketing', icon: <ViewQuiltIcon sx={{ color: '#5E6AD2' }} /> }, // Linear is usually project management but following image 3
    { id: 'int_m4', name: 'Intercom', description: 'Messaging', category: 'Integrations', group: 'Marketing', icon: <ChatBubbleOutlineIcon sx={{ color: '#1F8CED' }} /> },

    // Integrations - Management
    { id: 'int_mg1', name: 'Asana', description: 'Project Management', category: 'Integrations', group: 'Management', icon: <ViewQuiltIcon sx={{ color: '#F06A6A' }} /> },
    { id: 'int_mg2', name: 'Atlassian', description: 'Collaboration', category: 'Integrations', group: 'Management', icon: <ViewQuiltIcon sx={{ color: '#0052CC' }} /> },
    { id: 'int_mg3', name: 'Notion', description: 'Workspace', category: 'Integrations', group: 'Management', icon: <ViewQuiltIcon sx={{ color: '#000000' }} /> },
    { id: 'int_mg4', name: 'Linear', description: 'Issue Tracking', category: 'Integrations', group: 'Management', icon: <ViewQuiltIcon sx={{ color: '#5E6AD2' }} /> },
];

interface BlockLibraryProps {
    open: boolean;
    onClose: () => void;
    onAddNode: (blockData: { id: string, name: string, description: string }) => void;
    onAddMagicalBlock: (blockType: string, title: string) => void;
    setIsAssistantOpen: (val: boolean) => void
}

const BlockLibrary: React.FC<BlockLibraryProps> = ({ open, onClose, onAddNode, onAddMagicalBlock, setIsAssistantOpen }) => {
    const [tabValue, setTabValue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [isBlockTypeModalOpen, setIsBlockTypeModalOpen] = useState(false);

    // Expanded states for categories
    const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
        'Quick Access': true,
        'Workspaces': true,
        'Integrations': true,
        'Tools': true
    });

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const handleNewMagicalBlock = () => {
        setIsBlockTypeModalOpen(true);
    };

    const handleBlockTypeSelect = (blockType: string, title?: string) => {
        onAddMagicalBlock(blockType, title || 'Untitled');
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };

    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // Filter and group blocks
    const groupedBlocks = useMemo(() => {
        const filtered = DUMMY_BLOCKS.filter((block) =>
            block.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            block.description.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const grouped: { [key: string]: { [key: string]: BlockItem[] } | BlockItem[] } = {};

        filtered.forEach((block) => {
            if (block.category === 'Integrations' && block.group) {
                if (!grouped['Integrations']) grouped['Integrations'] = {};
                const integrations = grouped['Integrations'] as { [key: string]: BlockItem[] };
                if (!integrations[block.group]) integrations[block.group] = [];
                integrations[block.group].push(block);
            } else {
                if (!grouped[block.category]) grouped[block.category] = [];
                (grouped[block.category] as BlockItem[]).push(block);
            }
        });
        return grouped;
    }, [searchTerm]);

    const renderBlockCard = (block: BlockItem) => (
        <Grid size={{ xs: 6 }} key={block.id}>
            <Paper
                elevation={0}
                draggable
                onDragStart={(e) => {
                    e.dataTransfer.setData('application/reactflow', JSON.stringify(block));
                    e.dataTransfer.effectAllowed = 'move';
                }}
                sx={{
                    p: 2,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '12px',
                    cursor: 'grab',
                    transition: 'all 0.2s',
                    border: '1px solid transparent',
                    '&:hover': {
                        backgroundColor: '#F3F4F6',
                        borderColor: '#E5E7EB',
                        transform: 'translateY(-2px)'
                    },
                    '&:active': {
                        cursor: 'grabbing'
                    }
                }}
                onClick={() => onAddNode(block)}
            >
                <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 40 }}>
                    {block.icon}
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8rem', textAlign: 'center' }}>
                    {block.name}
                </Typography>
            </Paper>
        </Grid>
    );

    return (
        <Drawer
            variant="persistent"
            anchor="left"
            open={open}
            sx={{
                mr: open ? 5 : 0,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    boxSizing: 'border-box',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    overflowY: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    top: '70px',
                    height: 'calc(100vh - 90px)',
                    left: '20px',
                    position: 'fixed',
                    width: '320px',
                    backgroundColor: '#FFFFFF'
                },
            }}
        >
            {/* Header */}
            <Box sx={{ p: 2, pb: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem" }}>Library</Typography>
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        backgroundColor: '#F3F4F6',
                        color: '#6B7280',
                        '&:hover': { backgroundColor: '#E5E7EB' }
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>

            {/* Tabs */}
            <Box sx={{ px: 2, mt: 1 }}>
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    sx={{
                        minHeight: '40px',
                        '& .MuiTabs-indicator': { backgroundColor: '#2B776E' },
                        '& .MuiTab-root': {
                            textTransform: 'none',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            minHeight: '40px',
                            p: 1,
                            mr: 2
                        },
                        '& .Mui-selected': { color: '#2B776E' }
                    }}
                >
                    <Tab label="Blocks" />
                    <Tab
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                Workflows
                                <Chip
                                    label="Coming Soon"
                                    size="small"
                                    icon={<LockIcon style={{ fontSize: 10 }} />}
                                    sx={{
                                        height: '20px',
                                        fontSize: '0.65rem',
                                        bgcolor: '#FEF3C7',
                                        color: '#D97706',
                                        '& .MuiChip-label': { px: 1 }
                                    }}
                                />
                            </Box>
                        }
                        disabled
                    />
                </Tabs>
            </Box>

            {/* Search Bar */}
            <Box sx={{ p: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search for blocks"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    variant="outlined"
                    size="small"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: '#9CA3AF' }} />
                            </InputAdornment>
                        ),
                        sx: {
                            backgroundColor: '#F3F4F6',
                            borderRadius: '8px',
                            '& fieldset': { border: 'none' },
                            fontSize: '0.9rem'
                        }
                    }}
                />
            </Box>

            {/* Content Area */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2, pb: 10 }}>
                {tabValue === 0 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                        {/* Quick Access */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ color: '#4B5563', fontWeight: 600, mb: 1.5 }}>
                                Quick Access
                            </Typography>
                            <Grid container spacing={2}>
                                {(groupedBlocks['Quick Access'] as BlockItem[] || []).map(renderBlockCard)}
                            </Grid>
                        </Box>

                        {/* Workspaces */}
                        <Box>
                            <Box
                                onClick={() => toggleSection('Workspaces')}
                                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mb: 1.5, justifyContent: 'space-between' }}
                            >
                                <Typography variant="subtitle2" sx={{ color: '#4B5563', fontWeight: 600 }}>
                                    Workspaces
                                </Typography>
                                <AddIcon fontSize="small" sx={{ color: '#6B7280' }} />
                            </Box>
                            <Collapse in={expandedSections['Workspaces']}>
                                <Grid container spacing={2}>
                                    {(groupedBlocks['Workspaces'] as BlockItem[] || []).map(renderBlockCard)}
                                </Grid>
                            </Collapse>
                        </Box>

                        {/* Integrations */}
                        <Box>
                            <Box
                                onClick={() => toggleSection('Integrations')}
                                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mb: 1.5, justifyContent: 'space-between' }}
                            >
                                <Typography variant="subtitle2" sx={{ color: '#4B5563', fontWeight: 600 }}>
                                    Integrations
                                </Typography>
                                <AddIcon fontSize="small" sx={{ color: '#6B7280' }} />
                            </Box>
                            <Collapse in={expandedSections['Integrations']}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    {Object.entries(groupedBlocks['Integrations'] || {}).map(([groupName, blocks]) => (
                                        <Box key={groupName}>
                                            <Typography variant="caption" sx={{ color: '#6B7280', fontWeight: 500, mb: 1, display: 'block' }}>
                                                {groupName}
                                            </Typography>
                                            <Grid container spacing={2}>
                                                {(blocks as BlockItem[]).map(renderBlockCard)}
                                            </Grid>
                                        </Box>
                                    ))}
                                </Box>
                            </Collapse>
                        </Box>

                        {/* Tools (Coming Soon) */}
                        <Box>
                            <Box
                                sx={{ display: 'flex', alignItems: 'center', mb: 1.5, gap: 1 }}
                            >
                                <Typography variant="subtitle2" sx={{ color: '#4B5563', fontWeight: 600 }}>
                                    Tools
                                </Typography>
                                <Chip
                                    label="Coming Soon"
                                    size="small"
                                    icon={<LockIcon style={{ fontSize: 10 }} />}
                                    sx={{
                                        height: '20px',
                                        fontSize: '0.65rem',
                                        bgcolor: '#FEF3C7',
                                        color: '#D97706',
                                        '& .MuiChip-label': { px: 1 }
                                    }}
                                />
                            </Box>
                        </Box>

                    </Box>
                )}
            </Box>

            {/* Footer Button */}
            <Box sx={{
                p: 2,
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: '#fff',
                borderTop: '1px solid #e0e0e0'
            }}>
                <Button
                    fullWidth
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleNewMagicalBlock}
                    sx={{
                        textTransform: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#2C7566',
                        color: '#fff',
                        py: 1,
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        '&:hover': {
                            backgroundColor: alpha('#2C7566', 0.9),
                        },
                    }}
                >
                    Add AI Block
                </Button>
            </Box>

            {/* Block Type Modal */}
            <BlockTypeModal
                open={isBlockTypeModalOpen}
                onClose={() => setIsBlockTypeModalOpen(false)}
                onSelectBlockType={handleBlockTypeSelect}
            />
        </Drawer>
    );
};

export default BlockLibrary;