import React, { memo, useState, useRef, useEffect } from 'react';
import {
    Handle,
    Position,
    NodeProps,
    useHandleConnections,
    useNodesData,
    useReactFlow,
    Node
} from '@xyflow/react';
import {
    Box,
    Typography,
    Paper,
    TextField,
    IconButton,
    Avatar,
    CircularProgress,
    Chip
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import { styled } from '@mui/material/styles';

const StyledPaper = styled(Paper)(() => ({
    width: 320,
    height: 450,
    borderRadius: 16,
    backgroundColor: '#fff',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    border: '1px solid #E5E7EB',
}));

const ChatHeader = styled(Box)(() => ({
    padding: '12px 16px',
    backgroundColor: '#F9FAFB',
    borderBottom: '1px solid #E5E7EB',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
}));

const ChatArea = styled(Box)(() => ({
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    backgroundColor: '#fff',
}));

const InputArea = styled(Box)(() => ({
    padding: '12px',
    borderTop: '1px solid #E5E7EB',
    display: 'flex',
    gap: 8,
    backgroundColor: '#fff',
}));

const MessageBubble = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'isUser',
})<{ isUser: boolean }>(({ isUser }) => ({
    maxWidth: '85%',
    padding: '8px 12px',
    borderRadius: 12,
    backgroundColor: isUser ? '#2B776E' : '#F3F4F6',
    color: isUser ? '#fff' : '#1F2937',
    alignSelf: isUser ? 'flex-end' : 'flex-start',
    borderBottomRightRadius: isUser ? 2 : 12,
    borderBottomLeftRadius: isUser ? 12 : 2,
    fontSize: '0.875rem',
    lineHeight: 1.5,
}));

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: number;
}

const AIChatNode: React.FC<NodeProps> = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            text: "Hi! I'm your AI assistant. I can help you plan tasks, analyze connected nodes, or execute actions on the canvas.",
            sender: 'ai',
            timestamp: Date.now(),
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // React Flow hooks for context
    const { addNodes } = useReactFlow();

    // Upstream connections (Context)
    const targetConnections = useHandleConnections({ type: 'target' });
    const sourceNodeData = useNodesData(targetConnections.map(c => c.source));

    // Downstream connections (Next steps)
    // const sourceConnections = useHandleConnections({ type: 'source' });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: Date.now(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsProcessing(true);

        // Simulate AI processing and context gathering
        setTimeout(() => {
            processUserIntent(userMessage.text);
        }, 1000);
    };

    const processUserIntent = (text: string) => {
        const lowerText = text.toLowerCase();
        let responseText = '';

        // 1. Analyze Context (Upstream)
        if (lowerText.includes('context') || lowerText.includes('upstream') || lowerText.includes('analyze')) {
            if (sourceNodeData && sourceNodeData.length > 0) {
                const contexts = sourceNodeData.map((node: any) => node.data?.title || node.type).join(', ');
                responseText = `I see ${sourceNodeData.length} upstream node(s): ${contexts}. I can use this data to plan next steps.`;
            } else {
                responseText = "I don't see any upstream nodes connected to me yet. Connect some blocks to give me context!";
            }
        }
        // 2. Execute Action (Create Node)
        else if (lowerText.includes('create') && lowerText.includes('node')) {
            const newNodeId = `generated-${Date.now()}`;
            const newNode: Node = {
                id: newNodeId,
                type: 'cardNode',
                position: { x: Math.random() * 400, y: Math.random() * 400 },
                data: { title: 'AI Generated Node', description: 'Created by AI Chat Block' }
            };
            addNodes(newNode);
            responseText = "I've created a new node on the canvas for you.";
        }
        // 3. Plan / General
        else if (lowerText.includes('plan')) {
            responseText = "Here is a proposed plan based on your request:\n1. Analyze input data.\n2. Process requirements.\n3. Generate output artifacts.\n\nShall I execute step 1?";
        }
        else {
            responseText = "I understand. I'm monitoring the workflow. You can ask me to 'analyze context' or 'create a node'.";
        }

        const aiMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: responseText,
            sender: 'ai',
            timestamp: Date.now(),
        };

        setMessages(prev => [...prev, aiMessage]);
        setIsProcessing(false);
    };

    return (
        <>
            <Handle type="target" position={Position.Left} />
            <StyledPaper elevation={0}>
                <ChatHeader>
                    <Avatar sx={{ bgcolor: '#E0F2F1', color: '#2B776E' }}>
                        <AutoAwesomeIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                            AI Assistant
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#10B981' }} />
                            <Typography variant="caption" color="text.secondary">
                                {targetConnections.length > 0 ? 'Context Active' : 'Waiting for context'}
                            </Typography>
                        </Box>
                    </Box>
                </ChatHeader>

                <ChatArea>
                    {messages.map((msg) => (
                        <Box key={msg.id} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Box sx={{ display: 'flex', gap: 1, flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row' }}>
                                <Avatar
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        bgcolor: msg.sender === 'user' ? '#E5E7EB' : '#E0F2F1',
                                        color: msg.sender === 'user' ? '#6B7280' : '#2B776E'
                                    }}
                                >
                                    {msg.sender === 'user' ? <PersonIcon sx={{ fontSize: 16 }} /> : <SmartToyIcon sx={{ fontSize: 16 }} />}
                                </Avatar>
                                <MessageBubble isUser={msg.sender === 'user'}>
                                    {msg.text}
                                </MessageBubble>
                            </Box>
                            <Typography variant="caption" color="text.disabled" sx={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', ml: 5, mr: 5 }}>
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                        </Box>
                    ))}
                    {isProcessing && (
                        <Box sx={{ display: 'flex', gap: 1, ml: 1 }}>
                            <CircularProgress size={16} />
                            <Typography variant="caption" color="text.secondary">Thinking...</Typography>
                        </Box>
                    )}
                    <div ref={messagesEndRef} />
                </ChatArea>

                {/* Context Chips (Upstream Data) */}
                {sourceNodeData && sourceNodeData.length > 0 && (
                    <Box sx={{ px: 2, py: 1, borderTop: '1px solid #F3F4F6', display: 'flex', gap: 1, overflowX: 'auto' }}>
                        {sourceNodeData.map((node: any, i) => (
                            <Chip
                                key={i}
                                label={`Ref: ${node.data?.title || 'Node'}`}
                                size="small"
                                variant="outlined"
                                color="primary"
                                sx={{ fontSize: '0.7rem' }}
                            />
                        ))}
                    </Box>
                )}

                <InputArea>
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Ask AI to plan or execute..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 3,
                                backgroundColor: '#F9FAFB',
                                fontSize: '0.875rem'
                            }
                        }}
                    />
                    <IconButton
                        color="primary"
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isProcessing}
                        sx={{
                            bgcolor: '#2B776E',
                            color: '#fff',
                            '&:hover': { bgcolor: '#236052' },
                            '&.Mui-disabled': { bgcolor: '#E5E7EB', color: '#9CA3AF' }
                        }}
                    >
                        <SendIcon fontSize="small" />
                    </IconButton>
                </InputArea>
            </StyledPaper>
            <Handle type="source" position={Position.Right} />
        </>
    );
};

export default memo(AIChatNode);
