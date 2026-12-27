import { chapter } from '../chapter';

export const contextEngineeringTopic = chapter({
  id: 'context_engineering', slug: 'context-engineering', root: 'context_root',
  title: 'Context engineering',
  summary: 'Prompting is what you ask. Context engineering is everything the model sees: instructions, history, documents and tool results, and what you leave out.',
  steps: [
    {
      id: 'context_parts', label: 'What the model sees', type: 'input',
      shortExplanation: 'Instructions, tools, documents, the conversation and tool results all share one window.',
      simpleExplanation: 'The model has one desk. Everything it needs has to fit on it, and nothing else exists for it.',
      detailedExplanation: `A model has no memory between requests. Each request has to carry everything it should know.

| Part | Changes how often? |
| --- | --- |
| System instructions | Rarely |
| Tool descriptions | Rarely |
| Documents | Per question |
| Conversation so far | Every turn |
| Tool results | Every step |

### Why it matters
When an answer is poor, the cause is often missing or confusing context, not the wording of the question. Read the full request that was sent before you change the prompt.`
    },
    {
      id: 'context_choose', label: 'Less, but better', type: 'process',
      shortExplanation: 'A larger window does not mean you should fill it. Extra text distracts the model and costs money.',
      simpleExplanation: 'If you hand someone 300 pages, they may miss the one line that matters.',
      detailedExplanation: `Models can miss facts in a very long text, especially when similar but unrelated text surrounds them. This is often called **context rot**.

### What helps
- Give the model a way to look things up (a search tool or file names) instead of pasting everything.
- Put long documents first and the question last.
- Mark each part clearly, for example with tags such as \`<policy>\` and \`<question>\`.
- Remove old tool results that are no longer needed.

### Common mistakes
- Two instructions that disagree. The model will follow one of them, and you can't tell which.
- Twenty tools that look alike. Fewer, clearly named tools work better.`
    },
    {
      id: 'context_compact', label: 'Long tasks', type: 'memory',
      shortExplanation: 'When the window fills up, summarise the important parts and keep notes outside the window.',
      simpleExplanation: 'Before you clear the desk, write down what you decided and what is left to do.',
      detailedExplanation: `### Three habits
- **Compaction**: replace the old part of the conversation with a summary. Keep decisions, open problems and names.
- **Notes**: let the agent write progress to a file, and read it at the start of the next session.
- **Helpers**: give a side task to a second agent with its own clean window, and get back only the result.

### Example of a useful note
\`\`\`
Goal: move the shop to the new theme
Done: header, product page
Decided: keep the old checkout, because the coupon app needs it
Next: cart page, then test on a phone
\`\`\``
    },
    {
      id: 'context_cache', label: 'Prompt caching', type: 'database',
      shortExplanation: 'If the start of your request stays the same, the provider can reuse its work and charge less for it.',
      simpleExplanation: 'The same first page every time does not have to be read again.',
      detailedExplanation: `Caching works from the start of the request up to the first difference. So order matters: put what stays the same first and what changes last.

### Example
\`\`\`python
response = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=500,
    cache_control={"type": "ephemeral"},  # reuse the shared start of the request
    system=LONG_SHOP_POLICY,
    messages=[{"role": "user", "content": question}],
)
print(response.usage)  # shows how many tokens came from the cache
\`\`\`

### Common mistakes
- Putting today's date and time at the top. Every request then starts differently, and nothing is reused.
- Changing the order of the tools between requests.

### Interview questions
- What is the difference between prompt engineering and context engineering?
- Why should the parts that change go last?`
    }
  ]
});
