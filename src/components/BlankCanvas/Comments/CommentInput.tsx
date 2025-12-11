import React, { useState, useRef, useEffect } from 'react';
import { Box, TextField, IconButton } from '@mui/material';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';

interface CommentInputProps {
    position: { x: number; y: number };
    onSend: (comment: string) => void;
    onCancel: () => void;
    placeholder?: string;
}

const CommentInput: React.FC<CommentInputProps> = ({
    position,
    onSend,
    onCancel,
    placeholder = "Add a comment. Use @ to mention."
}) => {
    const [comment, setComment] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleSend = () => {
        if (comment.trim()) {
            onSend(comment.trim());
            setComment('');
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        } else if (event.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <Box
            sx={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'auto',
            }}
        >
            {/* Connection line and dot */}
            <Box
                sx={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#4A4A4A',
                    marginRight: '8px',
                    flexShrink: 0,
                }}
            />
            <Box
                sx={{
                    width: '24px',
                    height: '1px',
                    backgroundColor: '#4A4A4A',
                    flexShrink: 0,
                }}
            />

            {/* Comment input box */}
            <Box
                sx={{
                    position: 'relative',
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #E0E0E0',
                    minWidth: '300px',
                    maxWidth: '400px',
                }}
            >
                <TextField
                    ref={inputRef}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder={placeholder}
                    variant="outlined"
                    multiline
                    maxRows={4}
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
                            padding: '12px 16px 12px 16px',
                            fontSize: '14px',
                            lineHeight: '1.4',
                        },
                        '& .MuiInputBase-input': {
                            padding: 0,
                            fontSize: '14px',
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
                                        padding: '4px',
                                        color: '#666',
                                        '&:hover': {
                                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                        },
                                    }}
                                >
                                    <EmojiEmotionsIcon sx={{ fontSize: '18px' }} />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    onClick={handleSend}
                                    disabled={!comment.trim()}
                                    sx={{
                                        padding: '4px',
                                        color: comment.trim() ? '#1976d2' : '#ccc',
                                        '&:hover': {
                                            backgroundColor: 'rgba(25, 118, 210, 0.04)',
                                        },
                                    }}
                                >
                                    <SendIcon sx={{ fontSize: '18px' }} />
                                </IconButton>
                            </Box>
                        ),
                    }}
                />
            </Box>
        </Box>
    );
};

export default CommentInput;
