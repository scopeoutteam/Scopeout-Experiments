import React, { memo, useRef, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Box, Typography, IconButton, Paper, InputBase, Button } from '@mui/material';
import UploadIcon from '@mui/icons-material/Upload';
import CloseIcon from '@mui/icons-material/Close';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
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

const DropZone = styled(Box)(() => ({
    border: '2px dashed #E5E7EB',
    borderRadius: 12,
    height: 160,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: '#F9FAFB',
    '&:hover': {
        borderColor: '#2B776E',
        backgroundColor: '#F0FDFA',
    },
}));

const LinkInput = styled(Box)(() => ({
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: '8px 12px',
    gap: 8,
}));

const UploadNode: React.FC<NodeProps> = () => {
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const newFiles = Array.from(e.dataTransfer.files);
            setFiles((prev) => [...prev, ...newFiles]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);
            setFiles((prev) => [...prev, ...newFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const renderFilePreview = (file: File, index: number) => {
        const isImage = file.type.startsWith('image/');
        const url = URL.createObjectURL(file);

        return (
            <Box
                key={index}
                sx={{
                    position: 'relative',
                    width: '100%',
                    height: 160,
                    borderRadius: 12,
                    overflow: 'hidden',
                    mb: 1,
                    border: '1px solid #E5E7EB',
                }}
            >
                {isImage ? (
                    <img
                        src={url}
                        alt={file.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: '#F3F4F6',
                            flexDirection: 'column',
                            p: 2,
                        }}
                    >
                        <Typography variant="body2" noWrap sx={{ maxWidth: '100%' }}>
                            {file.name}
                        </Typography>
                    </Box>
                )}
                <IconButton
                    size="small"
                    onClick={(e) => {
                        e.stopPropagation();
                        removeFile(index);
                    }}
                    sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(255,255,255,0.8)',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>
        );
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle2" fontWeight={600} color="text.primary">
                        Upload
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#E5E7EB' }} />
                    </Box>
                </Box>

                {files.length > 0 ? (
                    <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                        {files.map((file, index) => renderFilePreview(file, index))}
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<UploadIcon />}
                            onClick={() => fileInputRef.current?.click()}
                            sx={{ mt: 1, textTransform: 'none', borderColor: '#E5E7EB', color: '#6B7280' }}
                        >
                            Add more files
                        </Button>
                    </Box>
                ) : (
                    <DropZone
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        sx={{
                            borderColor: isDragOver ? '#2B776E' : '#E5E7EB',
                            backgroundColor: isDragOver ? '#F0FDFA' : '#F9FAFB',
                        }}
                    >
                        <UploadIcon sx={{ fontSize: 32, color: '#2B776E', mb: 1 }} />
                        <Typography variant="caption" color="text.secondary" align="center">
                            Drag & drop or click to upload
                        </Typography>
                    </DropZone>
                )}

                <input
                    type="file"
                    multiple
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                />

                <LinkInput>
                    <InsertLinkIcon sx={{ color: '#9CA3AF', fontSize: 20 }} />
                    <InputBase
                        placeholder="Paste a file link"
                        fullWidth
                        sx={{ fontSize: '0.875rem' }}
                    />
                </LinkInput>
            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(UploadNode);
