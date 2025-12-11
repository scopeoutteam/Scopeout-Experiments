import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    LinearProgress,
    Chip,
    Button,
    Collapse,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Tooltip
} from '@mui/material';
import {
    Close as CloseIcon,
    PlayArrow as PlayIcon,
    Pause as PauseIcon,
    Stop as StopIcon,
    SkipNext as SkipIcon,
    CheckCircle as CheckIcon,
    Error as ErrorIcon,
    Schedule as ScheduleIcon,
    ExpandMore as ExpandIcon,
    ExpandLess as CollapseIcon
} from '@mui/icons-material';

interface AITask {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'running' | 'complete' | 'error' | 'skipped';
    progress: number;
    estimatedTime: string;
    startTime?: Date;
    endTime?: Date;
    error?: string;
}

interface AITaskRunnerProps {
    tasks: AITask[];
    onStop: () => void;
    onSkip: (taskId: string) => void;
    onPause: () => void;
    onResume: () => void;
    isPaused: boolean;
    isRunning: boolean;
}

export const AITaskRunner: React.FC<AITaskRunnerProps> = ({
    tasks,
    onStop,
    onSkip,
    onPause,
    onResume,
    isPaused,
    isRunning
}) => {
    const [expanded, setExpanded] = useState(true);
    const [visible, setVisible] = useState(false);

    // Show panel when tasks are running
    useEffect(() => {
        if (isRunning && tasks.length > 0) {
            setVisible(true);
            setExpanded(true);
        }
    }, [isRunning, tasks.length]);

    // Hide panel when all tasks complete
    useEffect(() => {
        const allComplete = tasks.every(t =>
            t.status === 'complete' || t.status === 'error' || t.status === 'skipped'
        );
        if (allComplete && tasks.length > 0) {
            setTimeout(() => setVisible(false), 3000); // Auto-hide after 3s
        }
    }, [tasks]);

    if (!visible) return null;

    const completedTasks = tasks.filter(t => t.status === 'complete').length;
    const totalTasks = tasks.length;
    const overallProgress = (completedTasks / totalTasks) * 100;
    const currentTask = tasks.find(t => t.status === 'running');

    const getStatusIcon = (status: AITask['status']) => {
        switch (status) {
            case 'complete':
                return <CheckIcon sx={{ color: '#10B981', fontSize: 20 }} />;
            case 'running':
                return <PlayIcon sx={{ color: '#3B82F6', fontSize: 20 }} />;
            case 'error':
                return <ErrorIcon sx={{ color: '#EF4444', fontSize: 20 }} />;
            case 'skipped':
                return <SkipIcon sx={{ color: '#9CA3AF', fontSize: 20 }} />;
            default:
                return <ScheduleIcon sx={{ color: '#9CA3AF', fontSize: 20 }} />;
        }
    };

    const getStatusColor = (status: AITask['status']) => {
        switch (status) {
            case 'complete':
                return '#10B981';
            case 'running':
                return '#3B82F6';
            case 'error':
                return '#EF4444';
            case 'skipped':
                return '#9CA3AF';
            default:
                return '#9CA3AF';
        }
    };

    return (
        <Paper
            elevation={8}
            sx={{
                position: 'fixed',
                bottom: 20,
                right: 20,
                width: 400,
                maxHeight: 600,
                overflow: 'hidden',
                borderRadius: 3,
                border: '1px solid #E5E7EB',
                zIndex: 1000,
                backgroundColor: '#FFFFFF'
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    p: 2,
                    borderBottom: '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#F9FAFB'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                        sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: isRunning ? '#3B82F6' : '#10B981',
                            animation: isRunning ? 'pulse 2s infinite' : 'none',
                            '@keyframes pulse': {
                                '0%, 100%': { opacity: 1 },
                                '50%': { opacity: 0.5 }
                            }
                        }}
                    />
                    <Typography variant="h6" sx={{ fontSize: 16, fontWeight: 600 }}>
                        AI Tasks
                    </Typography>
                    <Chip
                        label={`${completedTasks}/${totalTasks}`}
                        size="small"
                        sx={{
                            height: 20,
                            fontSize: 11,
                            fontWeight: 600,
                            backgroundColor: '#EEF2FF',
                            color: '#3B82F6'
                        }}
                    />
                </Box>

                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title={expanded ? 'Collapse' : 'Expand'}>
                        <IconButton
                            size="small"
                            onClick={() => setExpanded(!expanded)}
                        >
                            {expanded ? <CollapseIcon /> : <ExpandIcon />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Close">
                        <IconButton
                            size="small"
                            onClick={() => setVisible(false)}
                        >
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* Overall Progress */}
            <Box sx={{ px: 2, pt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ color: '#6B7280', fontSize: 12 }}>
                        Overall Progress
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>
                        {Math.round(overallProgress)}%
                    </Typography>
                </Box>
                <LinearProgress
                    variant="determinate"
                    value={overallProgress}
                    sx={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: '#E5E7EB',
                        '& .MuiLinearProgress-bar': {
                            backgroundColor: '#3B82F6',
                            borderRadius: 3
                        }
                    }}
                />
            </Box>

            {/* Current Task */}
            {currentTask && (
                <Box sx={{ px: 2, py: 1.5, backgroundColor: '#EEF2FF', mt: 2 }}>
                    <Typography variant="caption" sx={{ color: '#3B82F6', fontSize: 11, fontWeight: 600 }}>
                        CURRENT TASK
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: 13, fontWeight: 500, mt: 0.5 }}>
                        {currentTask.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#6B7280', fontSize: 11 }}>
                        {currentTask.description}
                    </Typography>
                    <LinearProgress
                        sx={{
                            mt: 1,
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: '#DBEAFE',
                            '& .MuiLinearProgress-bar': {
                                backgroundColor: '#3B82F6'
                            }
                        }}
                    />
                </Box>
            )}

            {/* Task List */}
            <Collapse in={expanded}>
                <List
                    sx={{
                        maxHeight: 300,
                        overflow: 'auto',
                        px: 1,
                        py: 1
                    }}
                >
                    {tasks.map((task, index) => (
                        <ListItem
                            key={task.id}
                            sx={{
                                borderRadius: 2,
                                mb: 0.5,
                                backgroundColor: task.status === 'running' ? '#F0F9FF' : 'transparent',
                                border: task.status === 'running' ? '1px solid #DBEAFE' : '1px solid transparent',
                                '&:hover': {
                                    backgroundColor: '#F9FAFB'
                                }
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 36 }}>
                                {getStatusIcon(task.status)}
                            </ListItemIcon>
                            <ListItemText
                                primary={
                                    <Typography variant="body2" sx={{ fontSize: 13, fontWeight: 500 }}>
                                        {task.title}
                                    </Typography>
                                }
                                secondary={
                                    <Box>
                                        <Typography variant="caption" sx={{ color: '#6B7280', fontSize: 11 }}>
                                            {task.description}
                                        </Typography>
                                        {task.error && (
                                            <Typography variant="caption" sx={{ color: '#EF4444', fontSize: 11, display: 'block' }}>
                                                Error: {task.error}
                                            </Typography>
                                        )}
                                    </Box>
                                }
                            />
                            {task.status === 'pending' && (
                                <Tooltip title="Skip this task">
                                    <IconButton
                                        size="small"
                                        onClick={() => onSkip(task.id)}
                                        sx={{ ml: 1 }}
                                    >
                                        <SkipIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </ListItem>
                    ))}
                </List>
            </Collapse>

            {/* Controls */}
            <Box
                sx={{
                    p: 2,
                    borderTop: '1px solid #E5E7EB',
                    display: 'flex',
                    gap: 1,
                    backgroundColor: '#F9FAFB'
                }}
            >
                {isRunning && (
                    <>
                        {isPaused ? (
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={<PlayIcon />}
                                onClick={onResume}
                                sx={{
                                    flex: 1,
                                    textTransform: 'none',
                                    backgroundColor: '#10B981',
                                    '&:hover': { backgroundColor: '#059669' }
                                }}
                            >
                                Resume
                            </Button>
                        ) : (
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<PauseIcon />}
                                onClick={onPause}
                                sx={{
                                    flex: 1,
                                    textTransform: 'none',
                                    borderColor: '#D1D5DB',
                                    color: '#6B7280'
                                }}
                            >
                                Pause
                            </Button>
                        )}
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<StopIcon />}
                            onClick={onStop}
                            sx={{
                                flex: 1,
                                textTransform: 'none',
                                borderColor: '#FCA5A5',
                                color: '#EF4444',
                                '&:hover': {
                                    borderColor: '#EF4444',
                                    backgroundColor: '#FEF2F2'
                                }
                            }}
                        >
                            Stop All
                        </Button>
                    </>
                )}
                {!isRunning && completedTasks === totalTasks && (
                    <Button
                        variant="contained"
                        size="small"
                        fullWidth
                        onClick={() => setVisible(false)}
                        sx={{
                            textTransform: 'none',
                            backgroundColor: '#10B981',
                            '&:hover': { backgroundColor: '#059669' }
                        }}
                    >
                        Done
                    </Button>
                )}
            </Box>
        </Paper>
    );
};

export default AITaskRunner;
