import React from 'react';
import { Box } from '@mui/material';

interface CommentPinProps {
    position: { x: number; y: number };
    onClick: () => void;
    avatarUrl?: string;
    userName?: string;
    commentCount?: number;
}

const CommentPin: React.FC<CommentPinProps> = ({
    position,
    onClick,
    avatarUrl,
    userName = "Md Tarvez Ansari",
    commentCount = 1
}) => {
    // Default avatar fallback - you can replace with actual avatar logic
    const defaultAvatar = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiM2MzY2RjEiLz4KPGNpcmNsZSBjeD0iMTIiIGN5PSI5IiByPSI0IiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNNiAyMGMwLTQgNi00IDEyIDB2NEg2VjIwWiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==";

    return (
        <Box
            onClick={onClick}
            sx={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                zIndex: 100,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'auto',
                transition: 'transform 0.2s ease',
                '&:hover': {
                    transform: 'scale(1.1)',
                },
            }}
        >
            {/* Speech bubble with avatar */}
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
                    src={avatarUrl || defaultAvatar}
                    alt={userName}
                    sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '50%',
                    }}
                />
            </Box>

            {/* Comment count badge (if more than 1 comment) */}
            {commentCount > 1 && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        borderRadius: '50%',
                        width: '16px',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        border: '2px solid white',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                    }}
                >
                    {commentCount}
                </Box>
            )}
        </Box>
    );
};

export default CommentPin;
