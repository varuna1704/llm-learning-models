import { chapter } from '../chapter';

export const evaluationTopic = chapter({
  id: 'evaluation', slug: 'evaluation', root: 'evaluation_root',
  title: 'Testing AI apps (evals)',
  summary: 'How to test prompts, retrieval and agents against known answers instead of guessing.',
  steps: [
    {
      id: 'eval_cases', label: 'Collect real cases', type: 'input',
      shortExplanation: 'Start with 20 to 50 real inputs and write down what a good result looks like for each.',
      simpleExplanation: 'You need an exam before you can give a mark.',
      detailedExplanation: `### Why it matters
A changed prompt fixes one answer and quietly breaks three others. Without a test set you find out from your users.

### Where cases come from
- Real questions, with personal details removed.
- Every mistake someone reports. Add it the same day.
- Questions where the right answer is "I don't know".

### Example
\`\`\`python
CASES = [
    {"question": "Can I return a ring after 10 days?", "must_include": ["7 days"]},
    {"question": "Who owns the shop?", "must_say_unknown": True},
]
\`\`\``
    },
    {
      id: 'eval_harness', label: 'Run them all', type: 'process',
      shortExplanation: 'A small script sends every case to your app and saves the answers.',
      simpleExplanation: 'One button that repeats the whole exam.',
      detailedExplanation: `### Example
\`\`\`python
def run(app, cases, times=3):
    results = []
    for case in cases:
        answers = [app(case["question"]) for _ in range(times)]
        passed = sum(grade(case, a) for a in answers)
        results.append((case["question"], passed / times))
    return results
\`\`\`

Run each case more than once, because answers vary. A case that passes two times out of three is a problem you would miss with one run.

Run the set automatically when the prompt, the model or the tools change.`
    },
    {
      id: 'eval_scoring', label: 'Mark the answers', type: 'output',
      shortExplanation: 'Use code where a rule can decide. Use a model as judge for the rest, and check the judge.',
      simpleExplanation: 'A ruler for what can be measured, a careful reader for what can’t.',
      detailedExplanation: `| What you check | How |
| --- | --- |
| Valid JSON, right number, right tool | Code |
| Correct according to the source | A model as judge, with the source beside it |
| Tone, clarity | A model as judge, with a short list of rules |
| Is the judge right? | A person marks 50 answers and you compare |

### Common mistakes
- Asking the judge for a mark from 1 to 10. "Pass or fail, and why" is steadier.
- Comparing the exact wording. Good answers can be worded in many ways.

### For retrieval
- **Recall**: how many of the right passages were found?
- **Precision**: how many of the found passages were right?`
    },
    {
      id: 'eval_agents', label: 'Agents and live use', type: 'process',
      shortExplanation: 'For agents, check the final result and the path to it. After launch, keep reading real conversations.',
      simpleExplanation: 'Look at the finished cake, and also at whether the kitchen is on fire.',
      detailedExplanation: `### For agents
- **Result**: is the order really cancelled in the database? Don't trust the sentence "I have cancelled it".
- **Path**: which tools were used, in how many steps and at what cost?
- Start every test from the same clean state.

### After launch
- Save a **trace** of each request: prompt, tools, answer, time and cost.
- Read a few every week. Numbers tell you that something is wrong, and reading tells you why.
- Turn each new problem into a test case.

### Try it yourself
- Take one prompt you use often. Write ten cases, run them, change one sentence and run them again.

### Interview questions
- How do you test an app whose answers are different every time?
- When would you not trust a model as judge?`
    }
  ]
});
