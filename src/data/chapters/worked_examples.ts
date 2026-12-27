import type { Topic } from '../curriculum';

export const workedExamplesTopic: Topic = {
  id: 'worked_examples',
  title: 'Worked Examples & SDKs',
  slug: 'worked-examples',
  summary: 'Worked-example chapters in story-driven style for requests, pydantic, python-dotenv, and the Anthropic SDK.',
  rootDiagramId: 'examples_root',
  subDiagrams: {
    examples_root: {
      id: 'examples_root',
      title: 'Worked Example Pipelines',
      nodes: [
        {
          id: 'ex_dotenv',
          label: 'python-dotenv',
          x: 50,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Loads API keys and settings from a hidden file, so they never end up in your code.',
          simpleExplanation: 'Reads secret passwords from a hidden file so they stay safe.',
          detailedExplanation: `\`python-dotenv\` reads key-value pairs from a local \`.env\` file and injects them directly into standard environment variables.

### Why it matters
Hardcoding API keys in code is a critical security vulnerability. It leads to stolen keys and massive usage bills.

You run the risk of accidentally committing your Anthropic API key to GitHub where bots will scrape and steal it in seconds.

### Think of it like this
Like keeping your wallet inside a safe. You do not leave your money on the kitchen counter (hardcoded in code); you keep it locked away and fetch it only when you need to buy something.

### Install
\`\`\`bash
pip install python-dotenv
\`\`\`

\`\`\`python
import os
from dotenv import load_dotenv
load_dotenv() # Injects vars
key = os.getenv("SECRET_KEY")
\`\`\`

\`\`\`python
# Loading client credentials safely
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("ANTHROPIC_API_KEY")
if not api_key:
    raise ValueError("Missing API key!")
print("Safe load complete.")
\`\`\`

### How it works
\`load_dotenv()\` scans the folder for a file named \`.env\`. It parses key-value lines and loads them into the system environment (\`os.environ\`) so standard calls can fetch them.`
        },
        {
          id: 'ex_requests',
          label: 'requests',
          x: 230,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Sends requests to websites and APIs.',
          simpleExplanation: 'Allows your Python program to speak to websites and retrieve live data.',
          detailedExplanation: `\`requests\` is a clean, developer-friendly library to send GET, POST, and other HTTP requests to query APIs.

### Why it matters
Local programs cannot download live data without talking to internet servers.

Your AI assistant is fully isolated, unable to check the weather, fetch web pages, or interact with cloud tools.

### Think of it like this
Like calling a restaurant to ask for the menu. You dial the number (URL), ask for information (HTTP GET), and they read it out to you (HTTP Response).

### Install
\`\`\`bash
pip install requests
\`\`\`

\`\`\`python
import requests
r = requests.get("https://api.site.com/data")
data = r.json()
\`\`\`

\`\`\`python
# Fetching current temperature
import requests
r = requests.get("https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true")
if r.status_code == 200:
    temp = r.json()["current_weather"]["temperature"]
    print("Temp:", temp)
\`\`\`

### How it works
The library looks up the address, opens a secure connection, sends your request and turns the reply into a Python object.`
        },
        {
          id: 'ex_pydantic',
          label: 'Pydantic',
          x: 410,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'Checks that data has the shape and the types you expect.',
          simpleExplanation: 'Checks if your lists, files, and variables contain the correct types of information.',
          detailedExplanation: `Pydantic uses standard Python type annotations to validate data structures and raise clean errors if values do not match specifications.

### Why it matters
APIs and databases often return bad or incomplete data. Pydantic guarantees that data matches your internal models before processing.

You must write dozens of manual checking conditions (\`if type(x) != str...\`) to validate JSON variables.

### Think of it like this
Like an airport security checkpoint. If you don't have a valid passport (Correct schema types), you are turned away before entering the plane (Execution code).

### Install
\`\`\`bash
pip install pydantic
\`\`\`

\`\`\`python
from pydantic import BaseModel
class User(BaseModel):
    id: int
    name: str
user = User(id=1, name="Varuna")
\`\`\`

\`\`\`python
# Strict user schema validation
from pydantic import BaseModel, ValidationError

class Note(BaseModel):
    id: int
    content: str

try:
    bad_note = Note(id="abc", content="Hi") # Int validation fails
except ValidationError as e:
    print("Schema error:", e)
\`\`\`

### How it works
Pydantic reads your type hints and checks each value. Its core is written in Rust, so it is quick.`
        },
        {
          id: 'ex_sdk',
          label: 'Anthropic SDK',
          x: 590,
          y: 150,
          width: 140,
          height: 70,
          type: 'tool',
          shortExplanation: 'The official Python library for Claude models.',
          simpleExplanation: 'The official client code that lets your python app text Claude directly.',
          detailedExplanation: `The \`anthropic\` library provides official client wrappers, request formats, and tool definitions to talk to frontier models.

### Why it matters
Writing raw URL requests to Anthropic servers requires complex header and body formatting. The SDK handles this cleanly.

You would spend days handling connection dropouts, raw stream readers, and API error codes by hand.

### Think of it like this
Like using an official postal box instead of printing labels, buying stamps, and walking to the shipping terminal yourself. The SDK wraps all connection details.

### Install
\`\`\`bash
pip install anthropic
\`\`\`

\`\`\`python
from anthropic import Anthropic
client = Anthropic()
response = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=100,
    messages=[{"role": "user", "content": "Hi"}]
)
\`\`\`

\`\`\`python
# Simple greeting script
import os
from anthropic import Anthropic

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
msg = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=50,
    messages=[{"role": "user", "content": "Explain RAG in one sentence."}]
)
print(msg.content[0].text)
\`\`\`

### How it works
The library builds the request, keeps the connection open, tries again after short failures and returns a Python object.`
        }
      ],
      edges: [
        { from: 'ex_dotenv', to: 'ex_requests' },
        { from: 'ex_requests', to: 'ex_pydantic' },
        { from: 'ex_pydantic', to: 'ex_sdk' }
      ]
    }
  }
};
