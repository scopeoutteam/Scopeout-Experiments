import React, { memo } from 'react';
import { Handle, Position, NodeProps, useHandleConnections, useNodesData } from '@xyflow/react';
import { Box, Typography, Paper, Button, Chip } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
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

const DownloadNode: React.FC<NodeProps> = ({ id }) => {
    // Get connections to the target handle (left side)
    const connections = useHandleConnections({
        type: 'target',
    });

    // Get data from the connected source node
    // We assume only one connection for simplicity, or take the first one
    const sourceNodeData = useNodesData(connections[0]?.source);

    const hasConnection = connections.length > 0;
    const hasDownloadableContent = sourceNodeData && (
        (sourceNodeData.data as any)?.images?.length > 0 ||
        (sourceNodeData.data as any)?.files?.length > 0 ||
        (sourceNodeData.data as any)?.url
    );

    const handleDownload = (format: string) => {
        console.log(`Downloading as ${format} from node ${connections[0]?.source}`);
        // In a real app, this would trigger the actual download logic based on sourceNodeData
        // For now, we'll just alert or log
        alert(`Downloading content as ${format}`);
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                        Download
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                    </Box>
                </Box>

                <Box sx={{
                    p: 2,
                    bgcolor: hasConnection && hasDownloadableContent ? '#F0FDFA' : '#F3F4F6',
                    borderRadius: 2,
                    border: '1px dashed',
                    borderColor: hasConnection && hasDownloadableContent ? '#2B776E' : '#E5E7EB',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 100,
                    gap: 1
                }}>
                    {hasConnection && hasDownloadableContent ? (
                        <>
                            <Typography variant="caption" color="text.secondary">
                                Ready to download
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
                                <Chip label="PNG" size="small" onClick={() => handleDownload('PNG')} clickable color="primary" variant="outlined" />
                                <Chip label="JPG" size="small" onClick={() => handleDownload('JPG')} clickable color="primary" variant="outlined" />
                                <Chip label="PDF" size="small" onClick={() => handleDownload('PDF')} clickable color="primary" variant="outlined" />
                            </Box>
                        </>
                    ) : (
                        <>
                            <DownloadIcon sx={{ color: '#9CA3AF' }} />
                            <Typography variant="caption" color="text.secondary" align="center">
                                {hasConnection ? "No downloadable content found" : "Connect a block to download"}
                            </Typography>
                        </>
                    )}
                </Box>

                <Button
                    fullWidth
                    variant="contained"
                    disabled={!hasConnection || !hasDownloadableContent}
                    startIcon={<DownloadIcon />}
                    sx={{
                        textTransform: 'none',
                        bgcolor: '#2B776E',
                        '&:hover': { bgcolor: '#236052' }
                    }}
                >
                    Download All
                </Button>

            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(DownloadNode);
