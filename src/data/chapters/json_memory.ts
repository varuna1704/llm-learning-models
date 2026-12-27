import { chapter } from '../chapter';

export const jsonMemoryTopic = chapter({
  id: 'json_memory', slug: 'json-memory', root: 'memory_root',
  title: 'Memory between chats',
  summary: 'How an assistant can remember facts between chats, starting with one simple JSON file.',
  steps: [
    {
      id: 'mem_flow_start', label: 'Something worth keeping', type: 'input',
      shortExplanation: 'The model forgets everything after each request, so your app has to save what matters.',
      simpleExplanation: 'It is a helpful person with no memory. You keep the notebook.',
      detailedExplanation: `### Three kinds of memory
| Kind | Example | Where |
| --- | --- | --- |
| Short term | This conversation | In the context window |
| Facts | "Prefers silver to gold" | A file or a database |
| Past events | "Last week we chose the red theme" | Summaries you can search |

### What to save
Save things that will still matter next month. Don't save every sentence, and don't save passwords or health details without a clear reason and permission.`
    },
    {
      id: 'mem_flow_serialize', label: 'Turn it into JSON', type: 'process',
      shortExplanation: 'A Python dictionary is written out as JSON text.',
      simpleExplanation: 'The notes in the computer’s head are written down as plain text.',
      detailedExplanation: `### Example
\`\`\`python
import json, os
from pathlib import Path

FILE = Path("data/memory.json")

def load() -> dict:
    return json.loads(FILE.read_text("utf-8")) if FILE.exists() else {}

def remember(key: str, value: str) -> None:
    memory = load()
    memory[key] = value
    FILE.parent.mkdir(exist_ok=True)
    temp = FILE.with_suffix(".tmp")
    temp.write_text(json.dumps(memory, indent=2, ensure_ascii=False), "utf-8")
    os.replace(temp, FILE)      # swap in one step, so a crash can't leave half a file
\`\`\`

### Common mistakes
- Writing only the new fact and losing the old ones. Load, change, then save.
- Forgetting \`ensure_ascii=False\`. Hindi and Marathi text is then stored as codes such as \`\\u0928\`.`
    },
    {
      id: 'mem_flow_disk', label: 'Keep it', type: 'database',
      shortExplanation: 'A file is fine for one person. Many users need a database.',
      simpleExplanation: 'One notebook for one person. A filing cabinet for a company.',
      detailedExplanation: `With two users at once, one can overwrite the other's change. Move to SQLite or PostgreSQL before that happens, and store who each fact belongs to.`
    },
    {
      id: 'mem_flow_use', label: 'Use it next time', type: 'llm',
      shortExplanation: 'At the start of the next chat, add the facts that matter to the prompt.',
      simpleExplanation: 'Before the next meeting, you read your notes.',
      detailedExplanation: `### Example
\`\`\`python
facts = "\\n".join(f"- {k}: {v}" for k, v in load().items())
system = f"You are a shop assistant.\\n\\nWhat you know about this customer:\\n{facts}"
\`\`\`

### Keep it honest
- Facts go out of date. Save the date with each one.
- Let people see, correct and delete what is stored about them.
- Someone can plant a false "fact" in a document. Save only what the user really said.

### Try it yourself
- Add a \`forget(key)\` function, and a command that lists everything stored.

### Interview questions
- Why does a language model need outside memory at all?
- When is a JSON file no longer enough?`
    }
  ]
});
