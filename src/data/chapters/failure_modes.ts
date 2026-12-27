import { chapter } from '../chapter';

export const failureModesTopic = chapter({
  id: 'failure_modes', slug: 'failure-modes', root: 'failure_root',
  title: 'What goes wrong',
  summary: 'What goes wrong in AI apps: made-up facts, full context windows, busy servers and surprise bills, and how to handle each.',
  steps: [
    {
      id: 'fail_hallucination', label: 'Made-up facts', type: 'concept',
      shortExplanation: 'The model writes what sounds likely. When it doesn’t know, a wrong answer can sound just as sure.',
      simpleExplanation: 'It is a fluent speaker who hates to say "I don’t know".',
      detailedExplanation: `### What helps
- Give it the source, and ask for an answer from the source only.
- Say clearly that "I don't know" is a good answer.
- Ask for the exact quote, then check in your code that the quote is really in the source.
- Use a tool for sums, dates and live facts.

### What doesn't
Temperature 0 makes answers more repeatable, not more true. "Don't hallucinate" in the prompt gives the model nothing new to work with.`
    },
    {
      id: 'fail_ratelimits', label: 'Busy servers', type: 'process',
      shortExplanation: 'Requests fail sometimes. Wait a little longer after each try, and give up at some point.',
      simpleExplanation: 'If the line is engaged, don’t redial every second.',
      detailedExplanation: `### Example
\`\`\`python
import random, time

def with_retries(send, tries=5):
    for attempt in range(tries):
        try:
            return send()
        except (RateLimitError, APIConnectionError):
            if attempt == tries - 1:
                raise
            time.sleep(2 ** attempt + random.random())
\`\`\`

The random part matters. Without it, all clients come back at the same moment. Many official SDKs already retry for you, so check before you add your own.

### Don't retry
A request that is wrong, such as a bad key or a text that is too long, will fail again. Fix it instead.`
    },
    {
      id: 'fail_context', label: 'A full window', type: 'memory',
      shortExplanation: 'Long chats reach the limit. Decide what to drop before the provider decides for you.',
      simpleExplanation: 'Pack your own suitcase, or someone else will take things out.',
      detailedExplanation: `When the window is full, some systems return an error and others cut the oldest text without telling you. Your instructions may be the first thing to go.

### What helps
- Count tokens before you send.
- Keep the instructions, drop old tool results first and summarise the rest.
- Notice when an answer stopped because it reached the output limit, and don't treat it as complete.`
    },
    {
      id: 'fail_mitigate', label: 'Surprise bills', type: 'output',
      shortExplanation: 'Set limits per request, per user and per day, and watch the cost of each finished task.',
      simpleExplanation: 'Give the taxi a fixed budget, not an open door.',
      detailedExplanation: `### Set these from the first day
- A maximum output length for every request.
- A maximum number of steps for every agent.
- A daily limit per user, and a spending alert at the provider.

### Spend less
- Use a small model for simple steps.
- Reuse the shared start of the prompt with caching.
- Send work that can wait through a batch service. It is usually cheaper.

### Have a plan B
When the model can't be reached, show ordinary search results or a contact form, not an endless spinner.

### Interview questions
- Why add a random delay between retries?
- An agent's bill is ten times higher than expected. Where do you look first?`
    }
  ]
});
