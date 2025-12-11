import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Box, Typography, Paper, IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PublicIcon from '@mui/icons-material/Public';

const StyledPaper = styled(Paper)(() => ({
    width: 300,
    borderRadius: 20,
    padding: 0,
    backgroundColor: '#fff',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    border: '2px solid #E0E0E0',
    overflow: 'hidden',
    transition: 'all 0.2s ease',
    '&:hover': {
        borderColor: '#3B82F6',
        boxShadow: '0 8px 30px rgba(59, 130, 246, 0.15)',
    }
}));

const Header = styled(Box)(() => ({
    padding: '12px 16px',
    backgroundColor: '#F8F9FA',
    borderBottom: '1px solid #E0E0E0',
    display: 'flex',
    alignItems: 'center',
    gap: 8
}));

const PreviewArea = styled(Box)(() => ({
    height: 160,
    backgroundColor: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    cursor: 'pointer',
    position: 'relative',
    '&:hover .overlay': {
        opacity: 1,
    }
}));

const Footer = styled(Box)(() => ({
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #E0E0E0',
}));

const BrowserNode: React.FC<NodeProps> = ({ id, data }) => {
    const handleOpenBrowser = () => {
        if (data.onOpenBrowser && typeof data.onOpenBrowser === 'function') {
            data.onOpenBrowser(id, data.title || 'Browser');
        }
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <Header>
                    <PublicIcon sx={{ color: '#3B82F6', fontSize: 20 }} />
                    <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                        Browser
                    </Typography>
                </Header>

                <PreviewArea onClick={handleOpenBrowser}>
                    {/* Placeholder for the Browser preview image */}
                    <Box
                        component="img"
                        src="https://placehold.co/260x140/f0f9ff/3b82f6?text=Browser+Preview"
                        alt="Browser Preview"
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: 2,
                            border: '1px solid #eee'
                        }}
                    />

                    <Box className="overlay" sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        opacity: 0,
                        transition: 'opacity 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }} />
                </PreviewArea>

                <Footer>
                    <IconButton size="small" sx={{ color: '#3B82F6' }}>
                        <RefreshIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={handleOpenBrowser}
                        sx={{
                            bgcolor: '#1E1E1E',
                            color: '#fff',
                            '&:hover': { bgcolor: '#000' }
                        }}
                    >
                        <ArrowForwardIcon fontSize="small" />
                    </IconButton>
                </Footer>

            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(BrowserNode);
