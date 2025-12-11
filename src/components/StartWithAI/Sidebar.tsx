import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import { useCanvasStore } from '../../store';
import {
  Users, LineChart, Brain, Target, Network, X, FileText,
  Search, Lightbulb, Layout, Wand2, TestTube, BarChart, MessageSquare
} from 'lucide-react';
import { Avatar, Box, IconButton, Stack, TextField, Typography } from "@mui/material";

const blocks = [
  // Core AI Blocks
  {
    type: 'browser',
    title: 'Browser',
    description: 'Web research & automation',
    Icon: Search,
    category: 'Core'
  },
  {
    type: 'code',
    title: 'Code',
    description: 'Execute code & transform data',
    Icon: FileText,
    category: 'Core'
  },
  {
    type: 'canvas',
    title: 'Canvas',
    description: 'Visual workspace for ideas',
    Icon: Layout,
    category: 'Core'
  },
  {
    type: 'aiChat',
    title: 'AI Chat',
    description: 'AI-powered analysis & reasoning',
    Icon: MessageSquare,
    category: 'Core'
  },

  // File Operations
  {
    type: 'upload',
    title: 'Upload',
    description: 'Upload & process files',
    Icon: FileText,
    category: 'Files'
  },
  {
    type: 'download',
    title: 'Download',
    description: 'Export & download content',
    Icon: FileText,
    category: 'Files'
  },
  {
    type: 'preview',
    title: 'Preview',
    description: 'Display & visualize results',
    Icon: BarChart,
    category: 'Files'
  }
];

interface BlockItemProps {
  type: string;
  title: string;
  description: string;
  Icon: React.FC<any>;
}

const BlockItem: React.FC<BlockItemProps> = ({ type, title, description, Icon }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'block',
    item: { type, title, description },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  }));

  return (
    <Box
      ref={drag as unknown as React.Ref<HTMLDivElement>}
      sx={{
        p: 2,
        bgcolor: "white",
        borderRadius: 2,
        boxShadow: "none",
        transition: "box-shadow 0.2s",
        cursor: "move",
        "&:hover": {
          boxShadow: 3,
        },
        opacity: isDragging ? 0.5 : 1,
        mt: 1,
      }}
    >
      <Box display="flex" alignItems="start" gap={2}>
        <Avatar
          sx={{
            width: 32, // 8 w in pixels
            height: 32, // 8 h in pixels
            bgcolor: "#e0e7ff",
            borderRadius: 2, // rounded-lg
          }}
        >
          <Icon style={{ width: "1rem", color: "#4f46e5" }} />
        </Avatar>
        <Box flex={1}>
          <Typography sx={{ fontSize: "0.875rem", fontWeight: 500 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: "#6b7280", mt: 0.5 }}>
            {description}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export const Sidebar: React.FC = () => {
  const { isSidebarOpen, toggleSidebar } = useCanvasStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBlocks = blocks.filter(block => {
    const matchesSearch = searchQuery
      ? block.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.category.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesSearch;
  });

  // Group blocks by category after filtering
  const groupedBlocks = filteredBlocks.reduce((acc, block) => {
    if (!acc[block.category]) {
      acc[block.category] = [];
    }
    acc[block.category].push(block);
    return acc;
  }, {} as Record<string, typeof blocks>);

  if (!isSidebarOpen) return null;

  return (
    <Box sx={{
      width: 320, // Equivalent to w-80
      backgroundColor: "white",
      borderRight: "1px solid #E5E7EB", // Equivalent to border-gray-200
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      mt: 8

    }}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "grey.300" }}>
        {/* Header Section */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>
            AI Blocks
          </Typography>
          <IconButton onClick={toggleSidebar}>
            <X size={20} color="#6b7280" />
          </IconButton>
        </Box>

        {/* Search Input */}
        <Box sx={{ position: "relative" }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search blocks..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              bgcolor: "grey.100",
              borderRadius: 1,
              "& .MuiOutlinedInput-root": {
                pr: 1,
                pl: 4.5, // Space for search icon
              },
              "& .MuiOutlinedInput-notchedOutline": {
                border: "none",
              },
              "&:focus-within .MuiOutlinedInput-notchedOutline": {
                borderColor: "primary.main",
              },
            }}
          />
          <Search
            size={16}
            color="#9ca3af"
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
        {Object.entries(groupedBlocks).map(([category, categoryBlocks]) => (
          <Box key={category} sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ color: "text.secondary", mb: 1 }}>
              {category}
            </Typography>
            <Stack spacing={1.5}>
              {categoryBlocks.map((block) => (
                <BlockItem
                  key={block.type}
                  type={block.type}
                  title={block.title}
                  description={block.description}
                  Icon={block.Icon}
                />
              ))}
            </Stack>
          </Box>
        ))}

        {Object.keys(groupedBlocks).length === 0 && (
          <Box sx={{ textAlign: "center", color: "text.secondary", py: 4 }}>
            No blocks found matching your search
          </Box>
        )}
      </Box>
    </Box>
  );
};