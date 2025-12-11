import React, { useState, useRef, useEffect } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Switch,
    TextField,
    Avatar,
    Divider
} from '@mui/material';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface CommentDetailProps {
    position: { x: number; y: number };
    comment: {
        id: string;
        text: string;
        author: {
            name: string;
            avatar?: string;
        };
        timestamp: string;
        isResolved?: boolean;
    };
    onClose: () => void;
    onReply: (reply: string) => void;
    onResolve: (resolved: boolean) => void;
    onMention: (user: string) => void;
}

const CommentDetail: React.FC<CommentDetailProps> = ({
    position,
    comment,
    onClose,
    onReply,
    onResolve,
    onMention // Will be used for future mention functionality
}) => {
    const [reply, setReply] = useState('');
    const [isResolved, setIsResolved] = useState(comment.isResolved || false);
    const replyInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (replyInputRef.current) {
            replyInputRef.current.focus();
        }
    }, []);

    const handleReply = () => {
        if (reply.trim()) {
            onReply(reply.trim());
            setReply('');
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleReply();
        } else if (event.key === 'Escape') {
            onClose();
        }
    };

    const handleResolveChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const resolved = event.target.checked;
        setIsResolved(resolved);
        onResolve(resolved);
    };

    // Default avatar fallback
    const defaultAvatar = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiM2MzY2RjEiLz4KPGNpcmNsZSBjeD0iMTIiIGN5PSI5IiByPSI0IiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNNiAyMGMwLTQgNi00IDEyIDB2NEg2VjIwWiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cg==";

    return (
        <Box
            sx={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                zIndex: 1000,
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
                border: '1px solid #E0E0E0',
                width: '320px',
                maxWidth: '400px',
                pointerEvents: 'auto',
            }}
        >
            {/* Header with resolve toggle, color dots, notification, and more */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px 8px 16px',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Resolve toggle */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Switch
                            checked={isResolved}
                            onChange={handleResolveChange}
                            size="small"
                            sx={{
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                    color: '#4A4A4A',
                                    '& + .MuiSwitch-track': {
                                        backgroundColor: '#4A4A4A',
                                    },
                                },
                            }}
                        />
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#4A4A4A' }}>
                            Resolve
                        </Typography>
                    </Box>

                    {/* Color dots */}
                    <Box sx={{ display: 'flex', gap: '4px' }}>
                        {['#4A4A4A', '#4CAF50', '#F44336', '#2196F3', '#000000'].map((color, index) => (
                            <Box
                                key={index}
                                sx={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    backgroundColor: color,
                                    border: color === '#000000' ? '1px solid #ccc' : 'none',
                                    cursor: 'pointer',
                                    opacity: index === 0 ? 1 : 0.6,
                                    '&:hover': {
                                        opacity: 1,
                                    },
                                }}
                            />
                        ))}
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: '8px' }}>
                    <IconButton
                        size="small"
                        sx={{
                            padding: '4px',
                            color: '#666',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                    >
                        <NotificationsIcon sx={{ fontSize: '16px' }} />
                    </IconButton>
                    <IconButton
                        size="small"
                        sx={{
                            padding: '4px',
                            color: '#666',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                    >
                        <MoreVertIcon sx={{ fontSize: '16px' }} />
                    </IconButton>
                </Box>
            </Box>

            {/* Comment content */}
            <Box sx={{ padding: '0 16px 12px 16px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                    <Avatar
                        src={comment.author.avatar || defaultAvatar}
                        sx={{
                            width: '20px',
                            height: '20px',
                            marginRight: '8px',
                        }}
                    />
                    <Typography
                        sx={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#333',
                            marginRight: '8px',
                        }}
                    >
                        {comment.author.name}
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: '12px',
                            color: '#666',
                        }}
                    >
                        {comment.timestamp}
                    </Typography>
                    <Box sx={{ marginLeft: 'auto' }}>
                        <IconButton
                            size="small"
                            sx={{
                                padding: '2px',
                                color: '#999',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                            }}
                        >
                            <EmojiEmotionsIcon sx={{ fontSize: '14px' }} />
                        </IconButton>
                    </Box>
                </Box>

                <Typography
                    sx={{
                        fontSize: '13px',
                        color: '#333',
                        lineHeight: '1.4',
                        marginBottom: '8px',
                    }}
                >
                    {comment.text}
                </Typography>
            </Box>

            <Divider />

            {/* Reply input */}
            <Box sx={{ padding: '12px 16px' }}>
                <TextField
                    ref={replyInputRef}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Leave a reply. Use @ to mention."
                    variant="outlined"
                    multiline
                    maxRows={3}
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            border: 'none',
                            '& fieldset': {
                                border: 'none',
                            },
                            '&:hover fieldset': {
                                border: 'none',
                            },
                            '&.Mui-focused fieldset': {
                                border: 'none',
                            },
                            padding: '8px 12px',
                            fontSize: '13px',
                            lineHeight: '1.4',
                        },
                        '& .MuiInputBase-input': {
                            padding: 0,
                            fontSize: '13px',
                            lineHeight: '1.4',
                            color: '#333',
                        },
                        '& .MuiInputBase-input::placeholder': {
                            color: '#999',
                            opacity: 1,
                        },
                    }}
                    InputProps={{
                        endAdornment: (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '8px' }}>
                                <IconButton
                                    size="small"
                                    sx={{
                                        padding: '2px',
                                        color: '#999',
                                        '&:hover': {
                                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                        },
                                    }}
                                >
                                    <EmojiEmotionsIcon sx={{ fontSize: '14px' }} />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    onClick={handleReply}
                                    disabled={!reply.trim()}
                                    sx={{
                                        padding: '2px',
                                        color: reply.trim() ? '#1976d2' : '#ccc',
                                        '&:hover': {
                                            backgroundColor: 'rgba(25, 118, 210, 0.04)',
                                        },
                                    }}
                                >
                                    <SendIcon sx={{ fontSize: '14px' }} />
                                </IconButton>
                            </Box>
                        ),
                    }}
                />
            </Box>
        </Box>
    );
};

export default CommentDetail;
