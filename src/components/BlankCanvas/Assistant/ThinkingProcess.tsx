import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Collapse,
    LinearProgress,
    Fade,
    Chip
} from "@mui/material";
import {
    ExpandMore,
    ExpandLess,
    CheckCircle,
    AutoAwesome,
    Schedule
} from '@mui/icons-material';

export interface ThinkingStep {
    id: string;
    title: string;
    content: string;
    status: 'thinking' | 'completed';
    estimatedTime?: string;
    actualTime?: string;
    startTime?: number;
}

export type ThinkingState = 'thinking' | 'writing' | 'completed';

export interface ThinkingProcessProps {
    content?: string; // The thinking content to display
    onComplete?: () => void;
    autoStart?: boolean;
    showProgress?: boolean;
    autoComplete?: boolean; // New prop to control auto-completion
    thinkingState?: ThinkingState; // New prop to control the overall thinking state
    estimatedTime?: string; // Estimated time for the thinking process
    actualTime?: string; // Actual time taken (when completed)
}

const ThinkingProcess: React.FC<ThinkingProcessProps> = ({
    content = "Analyzing your request and preparing an appropriate response...",
    onComplete,
    autoStart = true,
    showProgress = true,
    autoComplete = true,
    thinkingState = 'thinking',
    estimatedTime = '2 minutes',
    actualTime
}) => {
    const [isExpanded, setIsExpanded] = useState(true); // Always expanded by default
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(autoStart);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(Date.now());

    // Timer effect
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setElapsedTime(Date.now() - startTimeRef.current);
            }, 100);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning]);

    // Auto-complete logic for demo purposes
    useEffect(() => {
        if (!autoStart || !isRunning || !autoComplete) return;

        // Auto-complete after estimated time (for demo)
        const estimatedSeconds = parseInt(estimatedTime) * 60; // Convert minutes to seconds
        const timeout = setTimeout(() => {
            setIsRunning(false);
            onComplete?.();
        }, estimatedSeconds * 1000);

        return () => clearTimeout(timeout);
    }, [autoStart, isRunning, autoComplete, estimatedTime, onComplete]);

    const formatTime = (milliseconds: number): string => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getStatusIcon = () => {
        switch (thinkingState) {
            case 'thinking':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
            case 'writing':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
            case 'completed':
                return <CheckCircle sx={{ color: '#2B776E', fontSize: 20 }} />;
            default:
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
        }
    };

    const getStatusText = () => {
        switch (thinkingState) {
            case 'thinking':
                return `${formatTime(elapsedTime)} Estimated time: ${estimatedTime}`;
            case 'writing':
                return `${formatTime(elapsedTime)} Estimated time: ${estimatedTime}`;
            case 'completed':
                return `Completed in: ${actualTime || estimatedTime}`;
            default:
                return `${formatTime(elapsedTime)} Estimated time: ${estimatedTime}`;
        }
    };

    const getTitle = () => {
        switch (thinkingState) {
            case 'thinking':
                return 'Thinking...';
            case 'writing':
                return 'Thinking';
            case 'completed':
                return 'Thinking';
            default:
                return 'Thinking...';
        }
    };

    return (
        <Box sx={{
            width: '100%',
            maxWidth: '500px',
            backgroundColor: '#F5F5F5',
            borderRadius: '12px',
            p: 2
        }}>
            {/* Header */}
            <Box sx={{ mb: 2 }}>
                <Typography variant="caption" sx={{
                    color: '#9DA1A4',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    fontFamily: 'Space Grotesk, sans-serif',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                }}>
                    Thinking
                </Typography>
            </Box>

            {/* Single Thinking Card */}
            <Card sx={{
                border: '1px solid #E0E0E0',
                borderRadius: '8px',
                backgroundColor: 'rgba(251, 251, 251, 1)',
                boxShadow: 'none',
                transition: 'all 0.3s ease',
                '&:hover': {
                    boxShadow: '0px 2px 8px rgba(0,0,0,0.1)'
                }
            }}>
                <CardContent sx={{ p: 2 }}>
                    {/* Card Header */}
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 1
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon()}
                            <Typography variant="subtitle2" sx={{
                                fontWeight: 700,
                                color: '#333',
                                fontFamily: 'Space Grotesk, sans-serif',
                                fontSize: '1rem'
                            }}>
                                {getTitle()}
                            </Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={() => setIsExpanded(!isExpanded)}
                            sx={{ p: 0.5 }}
                        >
                            {isExpanded ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                    </Box>

                    {/* Time Display */}
                    <Typography variant="body2" sx={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        color: '#9DA1A4',
                        mb: 1
                    }}>
                        {getStatusText()}
                    </Typography>

                    {/* Thinking Animation */}
                    {(thinkingState === 'thinking' || thinkingState === 'writing') && (
                        <Box sx={{ mb: 1 }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5
                            }}>
                                {[0, 1, 2].map((i) => (
                                    <Box
                                        key={i}
                                        sx={{
                                            width: 4,
                                            height: 4,
                                            borderRadius: '50%',
                                            backgroundColor: '#2B776E',
                                            animation: 'pulse 1.5s ease-in-out infinite',
                                            animationDelay: `${i * 0.2}s`,
                                            '@keyframes pulse': {
                                                '0%, 100%': {
                                                    opacity: 0.3,
                                                    transform: 'scale(1)'
                                                },
                                                '50%': {
                                                    opacity: 1,
                                                    transform: 'scale(1.2)'
                                                }
                                            }
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    )}

                    {/* Expandable Content */}
                    <Collapse in={isExpanded}>
                        <Box sx={{
                            position: 'relative',
                            mt: 2,
                            pt: 2,
                            borderTop: '1px solid #E0E0E0'
                        }}>
                            {/* Green accent line */}
                            <Box sx={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: '3px',
                                backgroundColor: '#2B776E',
                                borderRadius: '2px'
                            }} />
                            <Typography variant="body2" sx={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '0.875rem',
                                fontWeight: 400,
                                color: '#797979',
                                lineHeight: 1.6,
                                pl: 2
                            }}>
                                {content}
                            </Typography>
                        </Box>
                    </Collapse>
                </CardContent>
            </Card>

            {/* Status Chip */}
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                <Chip
                    label={thinkingState === 'completed' ? 'Completed' : 'Processing...'}
                    size="small"
                    sx={{
                        fontSize: '0.75rem',
                        height: '24px',
                        backgroundColor: thinkingState === 'completed' ? '#4CAF50' : '#2B776E',
                        color: 'white',
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 500,
                        animation: thinkingState !== 'completed' ? 'pulse 2s ease-in-out infinite' : 'none',
                        '@keyframes pulse': {
                            '0%, 100%': {
                                opacity: 1
                            },
                            '50%': {
                                opacity: 0.7
                            }
                        }
                    }}
                />
            </Box>
        </Box>
    );
};

export default ThinkingProcess;
