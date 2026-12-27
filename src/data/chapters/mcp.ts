import { chapter } from '../chapter';

export const mcpTopic = chapter({
  id: 'mcp', slug: 'mcp', root: 'mcp_root',
  title: 'Model Context Protocol (MCP)',
  summary: 'One common plug between AI apps and tools. Write a server once and any app that speaks MCP can use it.',
  steps: [
    {
      id: 'mcp_why', label: 'One common plug', type: 'concept',
      shortExplanation: 'MCP is an open standard for connecting AI apps to tools and data.',
      simpleExplanation: 'Like USB. Before it, every device needed its own socket.',
      detailedExplanation: `Without a standard, 5 apps and 10 tools need up to 50 separate connections. With MCP each app and each tool is built once.

Anthropic published MCP in November 2024. In December 2025 it moved to the Agentic AI Foundation, part of the Linux Foundation, so no single company owns it.

### Three parts
| Part | Example |
| --- | --- |
| **Host** | The AI app you use, such as a chat app or a code editor |
| **Client** | The piece inside the host that talks to one server |
| **Server** | A small program that offers tools or data, such as your shop's orders |`
    },
    {
      id: 'mcp_server', label: 'A small server', type: 'tool',
      shortExplanation: 'A server offers tools (actions), resources (data to read) and prompts (ready-made requests).',
      simpleExplanation: 'You write a normal function and add one line above it. The AI app can then find it and use it.',
      detailedExplanation: `### Install
\`\`\`bash
pip install "mcp[cli]"
\`\`\`

\`\`\`python
# server.py, for version 2 of the Python SDK
from mcp.server import MCPServer

mcp = MCPServer("Shop")
STOCK = {"silver ring": 4, "gold chain": 0}

@mcp.tool()
def check_stock(product: str) -> int:
    """How many pieces of a product are in stock."""
    return STOCK.get(product.lower(), 0)

if __name__ == "__main__":
    mcp.run()
\`\`\`

The type hints become the tool's schema and the docstring becomes its description. The model chooses tools by reading that description, so write it with care.

### If you find an older tutorial
It probably imports \`FastMCP\` from \`mcp.server.fastmcp\`. Version 2 of the official SDK renamed it to \`MCPServer\`.`
    },
    {
      id: 'mcp_request', label: 'What is sent', type: 'process',
      shortExplanation: 'Client and server exchange small JSON messages. Since July 2026 each request stands on its own.',
      simpleExplanation: 'The app asks "what can you do?", then "please do this", and gets a reply.',
      detailedExplanation: `### A tool call
\`\`\`json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": { "name": "check_stock", "arguments": { "product": "silver ring" } }
}
\`\`\`
This is shortened. Real requests also carry the protocol version and what the client can do.

### Two ways to connect
- **stdio**: the server runs on your own computer.
- **Streamable HTTP**: the server runs on the web.

### What changed in version 2026-07-28
- The opening handshake and sessions are gone. Any copy of a server can answer any request, so it is easier to run on ordinary web hosting.
- If a server needs more information, it returns "input required", and the client repeats the request with the answer.
- Roots, sampling and logging are deprecated. New servers should not use them.`
    },
    {
      id: 'mcp_safety', label: 'Staying safe', type: 'concept',
      shortExplanation: 'A server can read what you send it, and its text goes into your model’s context. Connect only servers you trust.',
      simpleExplanation: 'Installing a server is like giving someone a key. Check who they are first.',
      detailedExplanation: `### Check before you connect
- Who runs the server, and is the code public?
- Which tools can change or delete something? Ask for approval on those.
- Which data can it see? Give it the smallest access that works.

### Two known tricks
- **Tool poisoning**: hidden instructions inside a tool's description.
- **Injection through results**: a harmful sentence in a web page or an email that a tool returns.

### Try it yourself
- Run the server above, connect it to an app that supports MCP and ask "Do we have silver rings?"
- Change the docstring to something vague and see whether the model still picks the right tool.`
    }
  ]
});
