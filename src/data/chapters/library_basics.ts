import type { Topic } from '../curriculum';

export const libraryBasicsTopic: Topic = {
  id: 'library_basics',
  title: 'Standard Libraries & Types',
  slug: 'library-basics',
  summary: 'Lightweight overview of core Python utilities: os, pathlib, and typing.',
  rootDiagramId: 'lib_basics_root',
  subDiagrams: {
    lib_basics_root: {
      id: 'lib_basics_root',
      title: 'Python Utilities Overview',
      nodes: [
        {
          id: 'lib_os',
          label: 'os',
          x: 50,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Interacts with the operating system environments and folders.',
          simpleExplanation: 'Python code to talk to your computer, create folders, and check environment details.',
          detailedExplanation: `### Why it matters
We need to read environment variables (like secret keys) and verify directory existence on different operating systems.

### Think of it like this
It is like a telephone connecting your Python script to the operating system's control room, letting you check settings or order new folders.

### Without it
Your script cannot check configuration settings or create the \`data/\` folder, causing crash errors on boot.

### Example
\`\`\`python
import os
# Check environment secret key
api_key = os.getenv("MY_KEY")
# Create folder if missing
os.makedirs("data", exist_ok=True)
\`\`\`

### Try it yourself
- Write a Python script that checks if a directory named "logs" exists and prints a message.`
        },
        {
          id: 'lib_pathlib',
          label: 'pathlib',
          x: 230,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Object-oriented file path operations.',
          simpleExplanation: 'Python tools to clean up paths and read files easily.',
          detailedExplanation: `### Why it matters
Standard string concatenation for file paths (like \`"data/" + "notes.json"\`) breaks on Windows due to backslashes (\`\\\` vs \`/\`).

### Think of it like this
Like using coordinates instead of directions. Instead of saying "turn left, then right", you define a single clean coordinate that is universally correct.

### Without it
You write system-specific code that crashes when your co-workers run it on Mac or Linux.

### Example
\`\`\`python
from pathlib import Path
path = Path("data") / "notes.json"
print(path.exists())
\`\`\`

### Try it yourself
- Create a script that prints the file size of your memory JSON database using Path objects.`
        },
        {
          id: 'lib_typing',
          label: 'Type hints',
          x: 410,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Adds static type hinting to clarify function parameters.',
          simpleExplanation: 'Adding labels explaining what kinds of data are allowed, helping you find typos early.',
          detailedExplanation: `### Why it matters
Python is dynamically typed. Functions can receive incorrect types (e.g. sending a list instead of a string), causing runtime crashes.

### Think of it like this
Like labeling jars in a kitchen. You label one "Sugar" (String) and another "Salt" (Integer) to prevent recipes (Functions) from being ruined.

### Without it
It is hard to understand what variables a function expects without reading the entire code.

### Example
\`\`\`python
# Python 3.10 and newer. No import is needed for these.
def count_notes(notes: list[dict[str, str]], tag: str | None = None) -> int:
    return len([n for n in notes if tag is None or n.get("tag") == tag])
\`\`\`

### Try it yourself
- Annotate a function that accepts an integer age and a string name and returns a formatted welcome statement.`
        }
      ],
      edges: [
        { from: 'lib_os', to: 'lib_pathlib', animated: true },
        { from: 'lib_pathlib', to: 'lib_typing', animated: true }
      ]
    }
  }
};
