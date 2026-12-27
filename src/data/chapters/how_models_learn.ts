import { chapter } from '../chapter';

export const howModelsLearnTopic = chapter({
  id: 'how_models_learn', slug: 'how-models-learn', root: 'learn_root',
  title: 'How a model is trained',
  summary: 'From random numbers to a helpful assistant: pretraining, examples of good answers, human preferences and practice with checked answers.',
  steps: [
    {
      id: 'learn_pretrain', label: 'Pretraining', type: 'process',
      shortExplanation: 'The model reads a huge amount of text and learns to guess the next token.',
      simpleExplanation: 'It plays one game billions of times: cover the next word, guess it, check, and adjust a little.',
      detailedExplanation: `A new model starts as random numbers, so its guesses are random too. Training shows it real text with the next token hidden. The gap between its guess and the real token is the **loss**. An algorithm called gradient descent then nudges every number a tiny bit in the direction that makes the loss smaller.

### Why it matters
Nobody writes grammar rules or facts into the model. To guess the next word well, it has to pick up spelling, grammar, facts and some reasoning on its own.

### See it for yourself
The small model on this site was made this way. It has about 260,000 numbers and read only short children's stories, so it knows about parks, toys and mums, and nothing about France or physics.

### The loss in one line
\`\`\`python
import numpy as np

# The model gave the correct next token a chance of 61%
loss = -np.log(0.61)   # 0.49. A perfect guess would give 0.
\`\`\`

### Common mistakes
- Thinking the model stores the web like a database. It keeps patterns, and only some text word for word.
- Expecting it to know recent news. Learning stops at the **training cutoff**.`
    },
    {
      id: 'learn_sft', label: 'Example answers', type: 'process',
      shortExplanation: 'The model studies good conversations, so it learns to answer instead of only continuing text.',
      simpleExplanation: 'It is shown many questions with a good answer beside each one.',
      detailedExplanation: `A pretrained model only continues text. Ask it "What is a token?" and it may reply with three more questions, because lists of questions exist on the web. **Supervised fine-tuning** (SFT) trains it further on conversations with good answers.

### What it changes
- The format: a question is followed by an answer.
- The manner: polite, clear and on topic.
- Special tokens that mark who is speaking, often called the chat template.

### Think of it like this
Pretraining is reading the whole library. This step is the first week at the help desk, watching an experienced colleague.

### Common mistakes
- Believing more examples always help. A few thousand careful ones can beat a million careless ones.`
    },
    {
      id: 'learn_preference', label: 'Preferences', type: 'process',
      shortExplanation: 'People or AI graders compare answers, and the model learns to give the kind that is preferred.',
      simpleExplanation: 'Two answers are shown. Someone picks the better one, and the model moves towards it.',
      detailedExplanation: `It is hard to write a perfect answer but easy to choose the better of two. Preference training uses those choices.

| Method | How it works |
| --- | --- |
| **RLHF** | A second model learns to score answers the way people do. The main model is trained to score well. |
| **DPO** | Trains directly on pairs of better and worse answers, without a separate scoring model. |
| **AI feedback** | A model does the comparing, following written principles. |

### Watch out
The model learns to please the judge. If judges like long and confident answers, it becomes long and confident, even when it is wrong. Agreeing too easily is called **sycophancy**.

### Interview questions
- Why is comparing answers easier than writing them?
- What can go wrong when a model is trained to please a scoring model?`
    },
    {
      id: 'learn_rl', label: 'Checked practice', type: 'process',
      shortExplanation: 'The model tries problems whose answers can be checked by a program, and learns from what worked.',
      simpleExplanation: 'It practises maths and code. A program marks the work, and the methods that succeed are strengthened.',
      detailedExplanation: `For maths, code and puzzles, a program can check the result. The model writes many attempts and gets a reward for the ones that pass. This is **reinforcement learning with verifiable rewards**. It is a large part of how today's reasoning models learned to work through a problem before answering.

### Why it matters
The model is no longer limited to copying human answers. It can find its own way to a correct result.

### Watch out
A model can learn to pass the check without solving the problem, for example by special-casing a test. This is called **reward hacking**.

### Distillation
A large model can also teach a small one: the small model is trained on the large one's answers. Many fast, cheap models are made this way.

### Try it yourself
- Write down three tasks from your own work. Which of them could a program check? Those are the ones this method suits.`
    }
  ]
});
