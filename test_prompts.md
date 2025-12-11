# 🧪 Comprehensive Test Plan for AI Workflow System

## Test Prompts (10 Total)

### **High Confidence Tasks (Should Use Agentic Mode)**

#### Test 1: "Plan a product launch strategy"
- **Expected**: Agentic mode, automatic execution
- **Check**: Creates task nodes progressively
- **Logs to Watch**: 
  - `🎯 Creating agentic mode node`
  - `🚀 Starting agentic task plan execution`
  - `Creating task 1/5: Perform Market Analysis`

#### Test 2: "Create a marketing campaign"
- **Expected**: Agentic mode, automatic execution
- **Check**: Creates marketing-related task nodes
- **Logs to Watch**: 
  - `🎯 Creating agentic mode node`
  - `🚀 Starting agentic task plan execution`

#### Test 3: "Design a user persona"
- **Expected**: Agentic mode, automatic execution
- **Check**: Creates persona-related task nodes
- **Logs to Watch**: 
  - `🎯 Creating agentic mode node`
  - `🚀 Starting agentic task plan execution`

### **Medium Confidence Tasks (Should Use Ask Mode)**

#### Test 4: "Help me with business strategy"
- **Expected**: Ask mode, 1-3 questions, then execution
- **Check**: Asks clarifying questions, then executes
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`
  - `Creating next node: blankNode`

#### Test 5: "Create something for my startup"
- **Expected**: Ask mode, questions about startup details
- **Check**: Asks about startup type, goals, etc.
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

#### Test 6: "Plan my project"
- **Expected**: Ask mode, questions about project details
- **Check**: Asks about project type, timeline, etc.
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

### **Low Confidence Tasks (Should Use Ask Mode)**

#### Test 7: "I need help"
- **Expected**: Ask mode, many clarifying questions
- **Check**: Asks what kind of help is needed
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

#### Test 8: "What should I do?"
- **Expected**: Ask mode, context gathering
- **Check**: Asks about current situation, goals
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

#### Test 9: "Make me a plan"
- **Expected**: Ask mode, questions about plan type
- **Check**: Asks about plan purpose, scope, etc.
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

### **Edge Cases**

#### Test 10: "Create a persona for Indian consumers"
- **Expected**: Ask mode, questions about specific details
- **Check**: Asks about product type, target demographics
- **Logs to Watch**: 
  - `🎯 Creating ask mode node`
  - `Questions completed, creating next node automatically`

## Test Execution Steps

### For Each Prompt:

1. **Clear Canvas**: Delete all existing nodes
2. **Enter Prompt**: Type the test prompt in the input field
3. **Press Enter**: Submit the prompt
4. **Monitor Logs**: Check console for expected behavior
5. **Verify Node Creation**: Ensure correct node type is created
6. **Test Execution**: Verify workflow execution happens
7. **Record Results**: Note any issues or failures

### Expected Log Sequence:

```
=== Starting Comprehensive Workflow ===
🧠 Performing deep thinking and analysis...
Workflow Analysis: {classification: {...}, action: {...}, ...}
🎯 Creating [ask|agentic] mode node - needsUserInput: [true|false]
AskMode onCreateNextNode check: {propOnCreateNextNode: false, dataOnCreateNextNode: true, finalOnCreateNextNode: true}
[For Ask Mode]:
Questions completed or enough context gathered, creating next node automatically
Creating next node: blankNode
Creating next node from initial node: {nodeType: "blankNode", executionPrompt: "...", sourceNodeId: "..."}
=== Starting Comprehensive Workflow ===
🚀 Starting agentic task plan execution with X tasks
```

### Common Issues to Watch For:

1. **Callback Not Available**: `onCreateNextNode callback not available`
2. **Wrong Mode Selection**: Creating ask mode for high confidence tasks
3. **No Execution**: Questions completed but no workflow execution
4. **Multiple Nodes**: Creating multiple initial nodes instead of one
5. **Task Plan Not Generated**: No task plan created for agentic mode

### Success Criteria:

- ✅ Correct mode selection based on confidence
- ✅ Single initial node creation
- ✅ Proper workflow execution
- ✅ Task nodes created progressively
- ✅ No callback errors
- ✅ No duplicate nodes

## Test Results Template:

| Test # | Prompt | Expected Mode | Actual Mode | Execution | Issues | Status |
|--------|--------|---------------|-------------|-----------|--------|--------|
| 1 | Plan a product launch strategy | agentic | ? | ? | ? | ? |
| 2 | Create a marketing campaign | agentic | ? | ? | ? | ? |
| 3 | Design a user persona | agentic | ? | ? | ? | ? |
| 4 | Help me with business strategy | ask | ? | ? | ? | ? |
| 5 | Create something for my startup | ask | ? | ? | ? | ? |
| 6 | Plan my project | ask | ? | ? | ? | ? |
| 7 | I need help | ask | ? | ? | ? | ? |
| 8 | What should I do? | ask | ? | ? | ? | ? |
| 9 | Make me a plan | ask | ? | ? | ? | ? |
| 10 | Create a persona for Indian consumers | ask | ? | ? | ? | ? |

## Fix Loop Process:

1. **Run Test**: Execute each prompt
2. **Identify Issues**: Note any failures or unexpected behavior
3. **Fix Issues**: Address problems in code
4. **Re-test**: Run the same prompt again
5. **Verify Fix**: Ensure issue is resolved
6. **Move to Next**: Proceed to next test prompt
7. **Repeat**: Continue until all 10 prompts work correctly

## Current Status:

- ✅ Fixed onCreateNextNode callback passing
- ✅ Added debugging logs
- ✅ Created test plan
- 🔄 Ready for live testing
