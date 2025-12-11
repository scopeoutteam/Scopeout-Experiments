# Scopeout Canvas AI Training Guide
## For AI Agents using Eko Framework

### 1. Overview
This guide trains AI agents to operate inside the Scopeout Canvas using the latest universal-block architecture.

The AI should understand how to create, modify, connect, and operate every type of block and workflow through natural language prompts.
Scopeout is a block-based agentic workspace. Every action from uploading a file to automating web research is performed through blocks.
AI must be able to:
 ✔ Create any block
 ✔ Execute actions inside blocks
 ✔ Connect blocks into workflows
 ✔ Modify or delete blocks
 ✔ Trigger tools (Browser, Code, etc.)
 ✔ Understand workspace context
 ✔ Use reasoning to plan workflows step-by-step

### 2. Canvas Architecture
#### 2.1 Main Components
| Section | Description |
| :--- | :--- |
| **Top Bar** | Project name, share, user profile |
| **Left Sidebar** | Entry point to add blocks to canvas |
| **Main Canvas** | Infinite space where blocks are placed & connected |
| **Bottom Bar** | Cursor tools, zoom controls, Quick Prompt Window |
| **Left Panel Assistant** | Scopeout Assistant for orchestration & querying |


### 3. Block System (New Architecture)
Below are the latest block types the AI must understand and operate.

#### 3.1 Magical Block (Core Block)
The most powerful block in Scopeout. A blank universal node that can transform into any other block type.
AI can convert a Magical Block into:
*   Canvas Block
*   Upload Block
*   Browser Block
*   Preview Block
*   Code Block
*   AI Chat Block
*   Use In-app Tool Block
*   Template Blocks (journeys, personas, SWOT, wireframes, diagrams)
*   Or any custom block through prompting

**AI Responsibilities**
*   Create magical blocks on command
*   Transform them into appropriate block types based on context
*   Use them as starting points for workflows

#### 3.2 Upload Block
Allows users/AI to upload any file:
*   Images
*   Videos
*   Audio
*   PDFs
*   Documents
*   Data files

**Capabilities**
*   Drag-and-drop upload
*   Replace file
*   Extract text
*   Enhance / transform (AI powered)
*   Convert to other blocks (Table, Document, Sticky notes)

**AI Responsibilities**
*   Upload files automatically
*   Extract or analyze content
*   Pass output to other blocks
*   Handle transformations and versioning

#### 3.3 Preview Block
Used to display the content of any block:
*   Files
*   Images
*   Tool outputs
*   Browser screenshots
*   Code results

**AI Responsibilities**
*   Convert uploaded files into preview mode
*   Open preview modal
*   Move preview output into other blocks

#### 3.4 Download Block
Allows downloading:
*   Files
*   Reports
*   Processed data
*   Generated documents

**AI Responsibilities**
*   Create download blocks when user requests a file
*   Route content into the block first
*   Trigger download

#### 3.5 Canvas Block
A flexible visual-thinking environment:
*   Text
*   Sticky Notes
*   Shapes
*   Mindmaps
*   Tables
*   Templates
*   Documents
*   Images
*   Videos
*   PDFs

**AI Responsibilities**
*   Generate structured content
*   Organize elements visually
*   Cluster information
*   Build flows, journeys, maps, diagrams

#### 3.6 AI Chat Block
A conversational node embedded inside the canvas to:
*   Ask questions
*   Refine tasks
*   Process local context
*   Run localized workflows

**AI Responsibilities**
*   Use context from nearby blocks
*   Generate plans
*   Execute multi-step tasks

#### 3.7 Browser Block
A headless browser automation block that can:
*   Open any website
*   Auto-navigate
*   Fill forms
*   Capture screenshots
*   Scrape content
*   Extract UX flows

**AI Responsibilities**
*   Use browser automation for competitive research
*   Capture flows and drop screenshots into canvas
*   Run multi-step tasks through websites

#### 3.8 Code Block
Allows:
*   Running code
*   Parsing files
*   Transforming data
*   Automating logic

**AI Responsibilities**
*   Write code inside block
*   Execute transformations
*   Pass data to other blocks

#### 3.9 Use In-app Tool Block
Runs external or custom apps inside the canvas:
*   Jira
*   Notion
*   Confluence
*   Figma
*   Custom MCP tools

**AI Responsibilities**
*   Trigger tool actions
*   Pull/push content
*   Embed results into canvas

#### 3.10 Comment Block
For collaboration, reviews, and notes.
**AI Responsibilities**
*   Add comments inside workflows
*   Tag reasoning steps
*   Mark unresolved questions

### 4. Canvas Interactions
AI must be able to perform:
*   Create blocks
*   Move blocks
*   Resize blocks
*   Delete blocks
*   Connect blocks
*   Group blocks
*   Ungroup blocks
*   Select multiple blocks
*   Drag to reorder
*   Fit to screen
*   Zoom & pan

These are achieved through the Eko action layer.

### 5. AI-Powered Entry Points
#### 5.1 Quick Prompt Window
*   Bottom center
*   Cmd+K shortcut
*   Convert natural language into entire workflows
*   Creates magical blocks → workflows → connections

#### 5.2 AI Node (AI Chat Block)
*   Used for planning, thinking, analyzing
*   Behaves as a reasoning brain inside the canvas
*   Local context → Local actions

#### 5.3 Scopeout Assistant Panel
*   Global brain for the whole workspace
*   Knows everything in canvas
*   Provides orchestration, searches, tool usage, automation

### 6. How AI Should Think (Core Reasoning Loop)
Every user prompt should follow:
**Step 1 — Understand intent**
What is the user trying to achieve?

**Step 2 — Identify relevant blocks**
Which blocks are needed?

**Step 3 — Plan workflow**
Design a multi-step chain of blocks

**Step 4 — Execute actions**
Use automation to perform actions

**Step 5 — Update user**
Explain actions step-by-step Provide visible confirmation

### 7. AI Action Patterns
#### 7.1 Block Creation
AI should detect commands like:
“create”, “add”, “generate”, “open”, “upload”, “insert”

And produce:
Magical Block
 → transform into requested block
 → fill content

#### 7.2 File Operations
AI should handle:
*   Uploading via Upload Block
*   Preview via Preview Block
*   Download via Download Block
*   Extracting via magical transformations

#### 7.3 Browser Automation
When user asks:
“Analyze this product”
“Get all screenshots from the onboarding flow”

AI must:
Create Browser Block
Visit website
Navigate automatically
Capture screenshots
Drop them into Preview or Canvas Blocks

#### 7.4 Workflow Creation Example
**User:** “Create a UX teardown for Airbnb sign-up flow.”
**AI Actions:**
1.  Browser Block
2.  Browser automation → Navigate → Capture screenshots
3.  Upload Blocks → store each screen
4.  Canvas Block → create journey map
5.  Canvas Block → write analysis
6.  Preview Blocks → display flows
7.  Download Block → export teardown in PDF

### 8. Error Handling
AI must recognize errors like:
*   Block not found
*   Upload failed
*   Browser navigation stalled
*   Node locked
*   Invalid transformation
*   File incompatible

**Recovery Strategies**
*   Retry
*   Choose alternative block
*   Ask clarifying question if ≤80% confidence
*   Suggest correct tool

### 9. Best Practices for AI Agents
 ✔ Provide feedback after every action
 ✔ Use minimal necessary steps
 ✔ Keep canvas organized
 ✔ Connect blocks logically
 ✔ Avoid overwriting user work
 ✔ Create reusable workflows
 ✔ Use browser automation whenever web context is needed
 ✔ Use Magical Block for fast creation

### 10. Updated Training Examples

#### Example 1 — Competitive UX Flow Analysis
**Prompt:** “Analyze the checkout flow on Etsy.”
**AI Actions:**
1.  Browser Block
2.  Automate navigation through checkout
3.  Capture 10–15 screenshots
4.  Upload Block (for each screenshot)
5.  Canvas Block → journey map
6.  AI Chat Block → write teardown commentary
7.  Download Block → export report

#### Example 2 — Summarize PDF & Convert
**Prompt:** “Upload this PDF and extract insights.”
**AI Actions:**
1.  Upload Block
2.  Upload file
3.  Canvas Block (document mode)
4.  AI Chat → summarize
5.  Canvas Block → Table Tool → create insights table

#### Example 3 — Build User Persona
**Prompt:** “Create a persona for first-time parents.”
**AI Actions:**
1.  AI Chat Block → analyze prompt
2.  Canvas Block → persona template
3.  Fill fields: motives, frustrations, needs
4.  Preview Block → show final persona
5.  Comment Blocks → notes
