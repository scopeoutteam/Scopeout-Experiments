import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Box, Typography, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';

const StyledPaper = styled(Paper)(() => ({
    width: 280,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#fff',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    transition: 'all 0.2s ease',
    '&:hover': {
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        transform: 'translateY(-2px)',
    }
}));

const CanvasPreview = styled(Box)(() => ({
    width: '100%',
    height: 140,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px dashed #E5E7EB',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
    '&:hover': {
        borderColor: '#3B82F6',
        backgroundColor: '#EFF6FF',
    }
}));

const CanvasNode: React.FC<NodeProps> = ({ id, data }) => {
    const handleOpenCanvas = () => {
        if (data.onOpenTldrawCanvas && typeof data.onOpenTldrawCanvas === 'function') {
            data.onOpenTldrawCanvas(id, data.title || 'Canvas');
        } else {
            console.warn('onOpenTldrawCanvas not provided to CanvasNode');
        }
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{
                            p: 0.5,
                            borderRadius: 1,
                            bgcolor: '#EFF6FF',
                            color: '#3B82F6',
                            display: 'flex'
                        }}>
                            <DashboardCustomizeIcon fontSize="small" />
                        </Box>
                        <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                            Canvas
                        </Typography>
                    </Box>
                </Box>

                <CanvasPreview onClick={handleOpenCanvas}>
                    <Box sx={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 0.1,
                        backgroundImage: 'radial-gradient(#9CA3AF 1px, transparent 1px)',
                        backgroundSize: '10px 10px'
                    }} />

                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        zIndex: 1
                    }}>
                        <Box sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            bgcolor: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}>
                            <ArrowForwardRoundedIcon color="primary" />
                        </Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                            Click to open canvas
                        </Typography>
                    </Box>
                </CanvasPreview>

            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(CanvasNode);
