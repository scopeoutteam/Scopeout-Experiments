import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import CommentInput from './CommentInput';
import CommentPin from './CommentPin';
import CommentHover from './CommentHover';
import CommentDetail from './CommentDetail';

export interface Comment {
    id: string;
    text: string;
    position: { x: number; y: number };
    author: {
        name: string;
        avatar?: string;
    };
    timestamp: string;
    replies?: Comment[];
    isResolved?: boolean;
    createdAt: string;
}

interface CommentSystemProps {
    comments: Comment[];
    onAddComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
    onUpdateComment: (id: string, updates: Partial<Comment>) => void;
    onDeleteComment: (id: string) => void;
    onAddReply: (commentId: string, reply: string) => void;
    currentUser: {
        name: string;
        avatar?: string;
    };
    triggerCommentMode?: boolean;
    onCommentModeTriggered?: () => void;
}

type CommentViewState = 'collapsed' | 'hover' | 'expanded' | 'input';

const CommentSystem: React.FC<CommentSystemProps> = ({
    comments,
    onAddComment,
    onUpdateComment,
    onDeleteComment, // Will be used for future delete functionality
    onAddReply,
    currentUser,
    triggerCommentMode = false,
    onCommentModeTriggered
}) => {
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
    const [viewState, setViewState] = useState<CommentViewState>('collapsed');
    const [inputPosition, setInputPosition] = useState<{ x: number; y: number } | null>(null);
    const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Handle clicking on canvas to add new comment (for future use)
    const handleCanvasClick = useCallback((event: React.MouseEvent, position?: { x: number; y: number }) => {
        if (viewState === 'input') {
            // If already in input mode, close it
            setViewState('collapsed');
            setInputPosition(null);
            setActiveCommentId(null);
            return;
        }

        // Calculate position relative to the canvas container
        const canvasContainer = containerRef.current;
        if (!canvasContainer) return;

        const rect = canvasContainer.getBoundingClientRect();
        const clickPosition = position || {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };

        setInputPosition(clickPosition);
        setViewState('input');
        setActiveCommentId(null);
    }, [viewState]); // This will be used for future canvas click functionality

    // Handle sending a new comment
    const handleSendComment = useCallback((commentText: string) => {
        if (!inputPosition) return;

        const newComment: Omit<Comment, 'id' | 'createdAt'> = {
            text: commentText,
            position: inputPosition,
            author: currentUser,
            timestamp: 'a few seconds ago',
            isResolved: false,
        };

        onAddComment(newComment);
        setViewState('collapsed');
        setInputPosition(null);
        setActiveCommentId(null);
    }, [inputPosition, currentUser, onAddComment]);

    // Handle canceling comment input
    const handleCancelComment = useCallback(() => {
        setViewState('collapsed');
        setInputPosition(null);
        setActiveCommentId(null);
    }, []);

    // Handle clicking on a comment pin
    const handleCommentClick = useCallback((commentId: string) => {
        setActiveCommentId(commentId);
        setViewState('expanded');
        setInputPosition(null);
    }, []);

    // Handle hovering over a comment pin
    const handleCommentHover = useCallback((commentId: string) => {
        if (viewState === 'collapsed') {
            setHoveredCommentId(commentId);
            setViewState('hover');
        }
    }, [viewState]);

    // Handle leaving comment hover
    const handleCommentLeave = useCallback(() => {
        if (viewState === 'hover') {
            setHoveredCommentId(null);
            setViewState('collapsed');
        }
    }, [viewState]);

    // Handle closing expanded comment
    const handleCloseComment = useCallback(() => {
        setActiveCommentId(null);
        setViewState('collapsed');
    }, []);

    // Handle adding a reply
    const handleAddReply = useCallback((commentId: string, replyText: string) => {
        onAddReply(commentId, replyText);
    }, [onAddReply]);

    // Handle resolving a comment
    const handleResolveComment = useCallback((commentId: string, resolved: boolean) => {
        onUpdateComment(commentId, { isResolved: resolved });
    }, [onUpdateComment]);

    // Handle mentioning a user
    const handleMention = useCallback((user: string) => {
        // Implement mention logic here
        console.log('Mentioning user:', user);
    }, []);

    // Handle trigger comment mode from parent
    useEffect(() => {
        if (triggerCommentMode) {
            // Set a default position for the comment input (center of canvas area)
            // We'll position it relative to the canvas container
            const canvasContainer = containerRef.current;
            if (canvasContainer) {
                const rect = canvasContainer.getBoundingClientRect();
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                setInputPosition({ x: centerX, y: centerY });
            } else {
                // Fallback to viewport center
                const centerX = window.innerWidth / 2;
                const centerY = window.innerHeight / 2;
                setInputPosition({ x: centerX, y: centerY });
            }
            setViewState('input');
            setActiveCommentId(null);

            // Notify parent that we've triggered comment mode
            if (onCommentModeTriggered) {
                onCommentModeTriggered();
            }
        }
    }, [triggerCommentMode, onCommentModeTriggered]);

    // Handle clicks outside comment elements to close input
    useEffect(() => {
        const handleGlobalClick = (event: MouseEvent) => {
            // Only handle clicks if we're in input mode and clicking outside comment elements
            if (viewState === 'input' && containerRef.current && !containerRef.current.contains(event.target as Node)) {
                handleCancelComment();
            }
        };

        if (viewState === 'input') {
            document.addEventListener('mousedown', handleGlobalClick);
            return () => document.removeEventListener('mousedown', handleGlobalClick);
        }
    }, [viewState, handleCancelComment]);

    // Get active comment for display
    const activeComment = activeCommentId ? comments.find(c => c.id === activeCommentId) : null;
    const hoveredComment = hoveredCommentId ? comments.find(c => c.id === hoveredCommentId) : null;

    return (
        <Box
            ref={containerRef}
            sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none', // Allow clicks to pass through to canvas
                zIndex: 100,
            }}
        >
            {/* Render comment input */}
            {viewState === 'input' && inputPosition && (
                <Box sx={{ pointerEvents: 'auto' }}>
                    <CommentInput
                        position={inputPosition}
                        onSend={handleSendComment}
                        onCancel={handleCancelComment}
                    />
                </Box>
            )}

            {/* Render comment pins (collapsed state) */}
            {viewState === 'collapsed' && comments.map((comment) => (
                <Box
                    key={comment.id}
                    sx={{ pointerEvents: 'auto' }}
                    onMouseEnter={() => handleCommentHover(comment.id)}
                    onMouseLeave={handleCommentLeave}
                >
                    <CommentPin
                        position={comment.position}
                        onClick={() => handleCommentClick(comment.id)}
                        avatarUrl={comment.author.avatar}
                        userName={comment.author.name}
                        commentCount={1 + (comment.replies?.length || 0)}
                    />
                </Box>
            ))}

            {/* Render comment hover preview */}
            {viewState === 'hover' && hoveredComment && (
                <Box
                    sx={{ pointerEvents: 'auto' }}
                    onMouseEnter={() => handleCommentHover(hoveredComment.id)}
                    onMouseLeave={handleCommentLeave}
                >
                    <CommentHover
                        position={hoveredComment.position}
                        onClick={() => handleCommentClick(hoveredComment.id)}
                        comment={hoveredComment}
                    />
                </Box>
            )}

            {/* Render expanded comment detail */}
            {viewState === 'expanded' && activeComment && (
                <Box sx={{ pointerEvents: 'auto' }}>
                    <CommentDetail
                        position={{
                            x: activeComment.position.x + 40, // Offset to the right of the pin
                            y: activeComment.position.y
                        }}
                        comment={activeComment}
                        onClose={handleCloseComment}
                        onReply={(reply) => handleAddReply(activeComment.id, reply)}
                        onResolve={(resolved) => handleResolveComment(activeComment.id, resolved)}
                        onMention={handleMention}
                    />
                </Box>
            )}

        </Box>
    );
};

export default CommentSystem;
