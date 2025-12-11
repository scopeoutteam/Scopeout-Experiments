import React, { memo } from 'react';
import { Handle, Position, NodeProps, useHandleConnections, useNodesData } from '@xyflow/react';
import { Box, Typography, Paper } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { styled } from '@mui/material/styles';

const StyledPaper = styled(Paper)(() => ({
    width: 280,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#fff',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
}));

const PreviewNode: React.FC<NodeProps> = ({ id }) => {
    // Get connections to the target handle (left side)
    const connections = useHandleConnections({
        type: 'target',
    });

    // Get data from the connected source node
    const sourceNodeData = useNodesData(connections[0]?.source);

    const hasConnection = connections.length > 0;
    const sourceData = sourceNodeData?.data as any;

    // Extract content to preview
    const images = sourceData?.images || [];
    const files = sourceData?.files || [];
    const hasContent = images.length > 0 || files.length > 0;

    const renderPreviewContent = () => {
        if (images.length > 0) {
            // Show first image
            const img = images[0];
            return (
                <Box sx={{ width: '100%', height: 180, borderRadius: 2, overflow: 'hidden', border: '1px solid #E5E7EB' }}>
                    <img src={img.url} alt={img.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Box>
            );
        }

        if (files.length > 0) {
            // Show first file preview if it's an image
            const file = files[0];
            if (file.type && file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file);
                return (
                    <Box sx={{ width: '100%', height: 180, borderRadius: 2, overflow: 'hidden', border: '1px solid #E5E7EB' }}>
                        <img src={url} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Box>
                );
            }
            // Generic file preview
            return (
                <Box sx={{
                    width: '100%', height: 180, borderRadius: 2,
                    bgcolor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid #E5E7EB', flexDirection: 'column', p: 2
                }}>
                    <Typography variant="body2" fontWeight={500} noWrap sx={{ maxWidth: '100%' }}>
                        {file.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Preview not available
                    </Typography>
                </Box>
            );
        }

        return null;
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                        Preview
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                    </Box>
                </Box>

                <Box sx={{
                    minHeight: 180,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: hasConnection && hasContent ? 'transparent' : '#F9FAFB',
                    borderRadius: 2,
                    border: hasConnection && hasContent ? 'none' : '1px dashed #E5E7EB',
                }}>
                    {hasConnection && hasContent ? (
                        renderPreviewContent()
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, p: 2 }}>
                            <VisibilityIcon sx={{ color: '#9CA3AF', fontSize: 32 }} />
                            <Typography variant="caption" color="text.secondary" align="center">
                                {hasConnection ? "No content to preview" : "Connect a block to preview"}
                            </Typography>
                        </Box>
                    )}
                </Box>

            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(PreviewNode);
