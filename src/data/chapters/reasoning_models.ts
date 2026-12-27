import { chapter } from '../chapter';

export const reasoningModelsTopic = chapter({
  id: 'reasoning_models', slug: 'reasoning-models', root: 'reasoning_root',
  title: 'Models that think before they answer',
  summary: 'What thinking tokens are, when they are worth paying for and how to prompt a model that reasons.',
  steps: [
    {
      id: 'reasoning_why', label: 'Why thinking helps', type: 'concept',
      shortExplanation: 'A model does a fixed amount of work per token. Writing out steps gives it more work time for hard questions.',
      simpleExplanation: 'You would not multiply 47 by 38 in one glance. On paper you can. Extra tokens are the paper.',
      detailedExplanation: `The model spends the same effort on every token, easy or hard. If it has to give the answer at once, a hard problem gets no extra effort. If it first writes the steps, each step can build on the one before.

### From trick to training
In 2022 people found that adding "let's think step by step" to a prompt improved maths answers. Later, models were trained to do this well by themselves. OpenAI's o1 (2024) and DeepSeek-R1 (2025) made the idea well known. Now it is usually a setting on ordinary models.`
    },
    {
      id: 'reasoning_tokens', label: 'Thinking tokens', type: 'llm',
      shortExplanation: 'The model writes its working first. You may see a summary, and you usually pay for all of it.',
      simpleExplanation: 'The rough work is done on a separate page before the clean answer is written.',
      detailedExplanation: `Thinking tokens are ordinary tokens written before the answer. They take time and space in the context window, and most providers charge for them as output.

### What to look for in an API
- A setting for **effort** or a thinking budget.
- The number of thinking tokens in the usage figures.
- Whether you get the full thinking, a summary or nothing.

### Common mistakes
- Setting a low output limit. The thinking can use it all and leave no room for the answer.
- Treating the visible thinking as proof. It does not always show the real reason for an answer.`
    },
    {
      id: 'reasoning_when', label: 'When to use it', type: 'process',
      shortExplanation: 'Use more effort for problems with several steps, and little or none for simple jobs.',
      simpleExplanation: 'Think hard about a tax form. Do not think hard about a thank-you note.',
      detailedExplanation: `| Task | Effort |
| --- | --- |
| Sort an email into a folder | None or low |
| Rewrite a paragraph | None or low |
| Find a bug across several files | Medium or high |
| Plan work with many conditions | High |
| Maths with a checkable answer | High |

Start low, measure on your own examples and raise it only where the results improve. More thinking can also make a simple answer worse, because the model talks itself out of it.`
    },
    {
      id: 'reasoning_prompt', label: 'Prompting it', type: 'input',
      shortExplanation: 'Say what a good result looks like. Leave the method to the model.',
      simpleExplanation: 'Describe the destination, not every turn of the road.',
      detailedExplanation: `Older advice was to spell out every step. A reasoning model already plans, so a long recipe can get in its way.

### What helps
- The goal and why it matters.
- The limits: length, format, what must not change.
- How the result will be checked.

### Example
\`\`\`
Find why the total is wrong for orders with two discounts.
Change as little code as possible.
You are done when the test in tests/discount.py passes.
\`\`\`

### Try it yourself
- Take one of your long prompts. Remove the steps, keep the goal and the check, and compare the results on five examples.`
    }
  ]
});
