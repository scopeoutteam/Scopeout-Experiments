import React from 'react';
import { Box, Typography } from '@mui/material';

interface CommentHoverProps {
    position: { x: number; y: number };
    onClick: () => void;
    comment: {
        id: string;
        text: string;
        author: {
            name: string;
            avatar?: string;
        };
        timestamp: string;
    };
}

const CommentHover: React.FC<CommentHoverProps> = ({
    position,
    onClick,
    comment
}) => {
    // Default avatar fallback
    const defaultAvatar = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiM2MzY2RjEiLz4KPGNpcmNsZSBjeD0iMTIiIGN5PSI5IiByPSI0IiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNNiAyMGMwLTQgNi00IDEyIDB2NEg2VjIwWiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==";

    return (
        <Box
            onClick={onClick}
            sx={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                zIndex: 1000,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'flex-start',
                pointerEvents: 'auto',
                transition: 'transform 0.2s ease',
                '&:hover': {
                    transform: 'scale(1.02)',
                },
            }}
        >
            {/* Small comment pin */}
            <Box
                sx={{
                    position: 'relative',
                    width: '32px',
                    height: '32px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    border: '1px solid #E0E0E0',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                    '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: '-4px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '0',
                        height: '0',
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '6px solid white',
                        filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))',
                    },
                }}
            >
                <Box
                    component="img"
                    src={comment.author.avatar || defaultAvatar}
                    alt={comment.author.name}
                    sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '50%',
                    }}
                />
            </Box>

            {/* Comment preview bubble */}
            <Box
                sx={{
                    marginLeft: '8px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #E0E0E0',
                    padding: '12px 16px',
                    maxWidth: '280px',
                    position: 'relative',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: '-8px',
                        top: '12px',
                        width: '0',
                        height: '0',
                        borderTop: '8px solid transparent',
                        borderBottom: '8px solid transparent',
                        borderRight: '8px solid white',
                        filter: 'drop-shadow(-1px 0 1px rgba(0, 0, 0, 0.1))',
                    },
                }}
            >
                {/* Header with avatar, name and timestamp */}
                <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                    <Box
                        component="img"
                        src={comment.author.avatar || defaultAvatar}
                        alt={comment.author.name}
                        sx={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            marginRight: '8px',
                        }}
                    />
                    <Typography
                        sx={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#333',
                            marginRight: '8px',
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {comment.author.name}
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: '12px',
                            color: '#666',
                            flexShrink: 0,
                        }}
                    >
                        {comment.timestamp}
                    </Typography>
                </Box>

                {/* Comment text */}
                <Typography
                    sx={{
                        fontSize: '13px',
                        color: '#333',
                        lineHeight: '1.4',
                        wordBreak: 'break-word',
                    }}
                >
                    {comment.text}
                </Typography>
            </Box>
        </Box>
    );
};

export default CommentHover;
