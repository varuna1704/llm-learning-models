import { chapter } from '../chapter';

export const brainAgentLoopTopic = chapter({
  id: 'brain_agent_loop', slug: 'brain-agent-loop', root: 'agent_loop_root',
  title: 'Agents',
  summary: 'How an agent plans a step, uses a tool, checks the result and decides what to do next.',
  steps: [
    {
      id: 'loop_input', label: 'A goal', type: 'input',
      shortExplanation: 'You give the agent a goal, and it works out the steps.',
      simpleExplanation: 'A chatbot answers once. An agent keeps working until the job is done.',
      detailedExplanation: `An agent is a model that uses tools in a loop. It decides what to do, does it, looks at the result and decides again.

### Do you need one?
| The steps are | Use |
| --- | --- |
| One step | A single request |
| Always the same | A fixed workflow in ordinary code |
| Different every time | An agent |

A workflow is cheaper, faster and easier to test. Choose an agent only when you can't list the steps beforehand.`
    },
    {
      id: 'loop_eval', label: 'Decide', type: 'llm',
      shortExplanation: 'The model reads everything so far and either asks for a tool or gives the final answer.',
      simpleExplanation: 'It asks itself: do I know enough now, or do I need to look something up?',
      detailedExplanation: `Early agents were told to write "Thought, Action, Observation" as plain text. This pattern is called **ReAct**. Today the API has tool use built in: the model returns a structured request, and your code runs it.

### The whole loop
\`\`\`python
messages = [{"role": "user", "content": goal}]

for step in range(10):                       # never loop without a limit
    reply = client.messages.create(
        model="claude-sonnet-5-6", max_tokens=2000,
        tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": reply.content})

    if reply.stop_reason != "tool_use":
        break                                # it has given its answer

    results = [{"type": "tool_result", "tool_use_id": call.id,
                "content": run_tool(call.name, call.input)}
               for call in reply.content if call.type == "tool_use"]
    messages.append({"role": "user", "content": results})
\`\`\``
    },
    {
      id: 'loop_output', label: 'Look at the result', type: 'output',
      shortExplanation: 'The tool’s result goes back into the conversation, and the loop starts again.',
      simpleExplanation: 'It tries something, sees what happened and adjusts.',
      detailedExplanation: `The result is what keeps an agent honest. "3 tests failed" is worth more than the model's own opinion of its work. Give it a way to check itself: tests, a preview or a second look at the source.

### Common mistakes
- Hiding errors. Return the error text, so the model can fix its request.
- Returning huge results. Send the part that matters and offer a way to get more.`
    },
    {
      id: 'loop_limits', label: 'Limits and approval', type: 'concept',
      shortExplanation: 'Set a maximum number of steps and a budget, and ask a person before anything that can’t be undone.',
      simpleExplanation: 'Let it draft the email. Press Send yourself.',
      detailedExplanation: `### Always set
- A maximum number of steps, and a time or cost limit.
- A list of tools that need a person's approval: sending, paying, deleting, publishing.
- A log of every tool call, so you can see what happened.

### More than one agent
A main agent can hand side tasks to helpers, each with a clean context window. This helps with wide research. It also costs more tokens, and the helpers can disagree, so start with one.

### Frameworks
You can write the loop yourself, as shown above. LangGraph, the OpenAI Agents SDK, the Claude Agent SDK and Microsoft Agent Framework add saving, tracing and approvals.

### Interview questions
- When is a fixed workflow better than an agent?
- How do you stop an agent from looping forever?
- Which actions should need approval, and why?`
    }
  ],
  edges: [['loop_input', 'loop_eval'], ['loop_eval', 'loop_output', 'uses a tool'], ['loop_output', 'loop_eval', 'result'], ['loop_eval', 'loop_limits', 'every step']]
});
