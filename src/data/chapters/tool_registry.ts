import { chapter } from '../chapter';

export const toolRegistryTopic = chapter({
  id: 'tool_registry', slug: 'tool-registry', root: 'tool_registry_root',
  title: 'Tools and structured output',
  summary: 'How a model asks for a function by name, how your code runs it safely and how to get JSON you can rely on.',
  steps: [
    {
      id: 'reg_output', label: 'Describe the tool', type: 'input',
      shortExplanation: 'You send the model a name, a description and a schema for each tool.',
      simpleExplanation: 'You hand it a menu: what each tool does and what it needs to know.',
      detailedExplanation: `### Example
\`\`\`python
TOOLS = [{
    "name": "get_order",
    "description": "Look up one order by its number. Use it when the customer asks where their order is.",
    "input_schema": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "For example 1182"}
        },
        "required": ["order_id"]
    }
}]
\`\`\`

### Write the description like a note to a new colleague
Say what the tool does, when to use it and when not to. Most wrong tool choices come from vague descriptions.`
    },
    {
      id: 'reg_register', label: 'Keep a list of functions', type: 'tool',
      shortExplanation: 'A dictionary links each tool name to the real function in your code.',
      simpleExplanation: 'A switchboard: the model says a name, and you connect it to the right function.',
      detailedExplanation: `The model never runs anything. It only returns a name and some arguments. Your code decides whether to run it.

### Example
\`\`\`python
REGISTRY = {}

def tool(func):
    REGISTRY[func.__name__] = func
    return func

@tool
def get_order(order_id: str) -> dict:
    return {"id": order_id, "status": "shipped"}
\`\`\`

### Common mistakes
- Storing the result \`{"add": add()}\` instead of the function \`{"add": add}\`.
- Building the function name from the model's text and calling it directly. Only names in your list may run.`
    },
    {
      id: 'reg_dispatch', label: 'Check, then run', type: 'process',
      shortExplanation: 'Check the name and the arguments, run the function and send back the result or the error.',
      simpleExplanation: 'Read the order back before you send it to the kitchen.',
      detailedExplanation: `### Example
\`\`\`python
def run_tool(name: str, args: dict) -> str:
    func = REGISTRY.get(name)
    if func is None:
        return f"Error: there is no tool called {name}."
    try:
        return json.dumps(func(**args))
    except TypeError as e:
        return f"Error: wrong arguments. {e}"
\`\`\`

An error message is useful to the model. It can correct its request and try again.

### Try it yourself
- Add a second tool, \`list_orders(email)\`, and see which one the model picks for "What did I buy last month?"`
    },
    {
      id: 'reg_structured', label: 'JSON you can rely on', type: 'output',
      shortExplanation: 'Structured output limits the model to JSON that fits your schema.',
      simpleExplanation: 'You give it a form with fixed boxes instead of a blank page.',
      detailedExplanation: `Asking for "only JSON, please" works most of the time, and the failures appear in production. With **structured output** the provider blocks every token that would break your schema.

### Example
\`\`\`python
from pydantic import BaseModel

class Ticket(BaseModel):
    topic: str
    urgent: bool

reply = client.messages.parse(
    model="claude-sonnet-5-6",
    max_tokens=300,
    messages=[{"role": "user", "content": email_text}],
    output_format=Ticket,
)
ticket = reply.parsed_output    # a Ticket, not a string
\`\`\`

### Remember
The shape is guaranteed, not the truth. \`"urgent": false\` can still be the wrong answer, so test the values too.

### Interview questions
- Who runs the function in function calling, the model or your code?
- What does structured output guarantee, and what doesn't it?`
    }
  ]
});
