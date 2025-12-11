import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Box,
    Typography,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface BlockTypeModalProps {
    open: boolean;
    onClose: () => void;
    onSelectBlockType: (blockType: string, title?: string) => void;
}

interface BlockTypeOption {
    id: string;
    title: string;
    description: string;
    color: string;
}

const blockTypeOptions: BlockTypeOption[] = [
    {
        id: 'browser',
        title: 'Browser',
        description: 'Web research & automation',
        color: '#2B776E'
    },
    {
        id: 'code',
        title: 'Code',
        description: 'Execute code & transform data',
        color: '#2B776E'
    },
    {
        id: 'canvas',
        title: 'Canvas',
        description: 'Visual workspace for ideas',
        color: '#2B776E'
    },
    {
        id: 'aiChat',
        title: 'AI Chat',
        description: 'AI-powered analysis & reasoning',
        color: '#2B776E'
    },
    {
        id: 'upload',
        title: 'Upload',
        description: 'Upload & process files',
        color: '#2B776E'
    },
    {
        id: 'download',
        title: 'Download',
        description: 'Export & download content',
        color: '#2B776E'
    },
    {
        id: 'preview',
        title: 'Preview',
        description: 'Display & visualize results',
        color: '#2B776E'
    }
];

const BlockTypeModal: React.FC<BlockTypeModalProps> = ({ open, onClose, onSelectBlockType }) => {
    const [selectedType, setSelectedType] = useState<string>('browser'); // Default to browser

    const handleTypeSelect = (typeId: string) => {
        setSelectedType(typeId);
        onSelectBlockType(typeId, 'Untitled');
        handleClose();
    };

    const handleClose = () => {
        setSelectedType('browser');
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    maxWidth: '600px',
                }
            }}
        >
            <IconButton
                onClick={handleClose}
                size="small"
                sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    backgroundColor: '#f5f5f5',
                    '&:hover': { backgroundColor: '#e0e0e0' },
                    zIndex: 1000
                }}
            >
                <CloseIcon />
            </IconButton>
            <DialogTitle sx={{
                pb: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
            }}>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                        Add AI Block
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                        Choose a block type for your workflow
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ pt: 3, pb: 2 }}>
                {/* Block Type Options - Grid Layout */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 2
                }}>
                    {blockTypeOptions.map((option) => (
                        <Box
                            key={option.id}
                            onClick={() => handleTypeSelect(option.id)}
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                p: 2,
                                borderRadius: '12px',
                                border: selectedType === option.id ? '2px solid' : '1px solid #e0e0e0',
                                borderColor: selectedType === option.id ? option.color : '#e0e0e0',
                                backgroundColor: selectedType === option.id ? option.color : '#fff',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                minHeight: '100px',
                                justifyContent: 'center',
                                '&:hover': {
                                    borderColor: option.color,
                                    backgroundColor: selectedType === option.id ? '#1a5a52' : '#f8f9fa',
                                },
                            }}
                        >
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 600,
                                    mb: 0.5,
                                    fontSize: '1rem',
                                    color: selectedType === option.id ? '#fff' : '#000'
                                }}
                            >
                                {option.title}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: selectedType === option.id ? '#fff' : '#666',
                                    lineHeight: 1.4,
                                    fontSize: '0.85rem'
                                }}
                            >
                                {option.description}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default BlockTypeModal;
