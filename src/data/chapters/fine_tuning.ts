import { chapter } from '../chapter';

export const fineTuningTopic = chapter({
  id: 'fine_tuning_chapter', slug: 'fine-tuning', root: 'tune_root',
  title: 'Fine-tuning and LoRA',
  summary: 'When it makes sense to change the model itself, how LoRA makes it affordable and how to tell whether it worked.',
  steps: [
    {
      id: 'tune_first', label: 'Do you need it?', type: 'concept',
      shortExplanation: 'Try a better prompt first, then better context. Fine-tune when the behaviour is still wrong.',
      simpleExplanation: 'Explain the job, then provide the right papers. Send someone back to school only if that is not enough.',
      detailedExplanation: `| Problem | Try first |
| --- | --- |
| The answer ignores your instructions | A clearer prompt with two or three examples |
| It does not know your facts | Retrieval (RAG) |
| Facts change every week | Retrieval, never fine-tuning |
| The style or format is still wrong after good examples | Fine-tuning |
| A big model works, but it is too slow or costly | Fine-tune a small one on its answers |

### Common mistakes
- Fine-tuning to add facts. The model may still mix them up, and you can't easily update them.
- Starting without a test set. You would have no way to see whether it helped.`
    },
    {
      id: 'tune_data', label: 'Good examples', type: 'input',
      shortExplanation: 'A few hundred careful examples of the exact task teach more than thousands of mixed ones.',
      simpleExplanation: 'The model copies what you show it, including the mistakes.',
      detailedExplanation: `### One example per line
\`\`\`json
{"messages": [
  {"role": "user", "content": "Silver ring, 925, size adjustable"},
  {"role": "assistant", "content": "Adjustable 925 silver ring that fits most fingers."}
]}
\`\`\`

### Before you train
- Keep some examples aside for testing. Never train on them.
- Include the difficult cases, and cases where the right answer is "I can't tell".
- Remove personal data. A model can repeat what it was trained on.`
    },
    {
      id: 'tune_lora', label: 'LoRA', type: 'process',
      shortExplanation: 'Leave the large model as it is and train a small add-on.',
      simpleExplanation: 'You don’t rewrite the textbook. You put sticky notes on its pages.',
      detailedExplanation: `**LoRA** keeps the original weights frozen. Beside a large matrix it trains two thin ones whose product is added to it.

### Count the savings
\`\`\`python
size, rank = 4096, 16
full = size * size              # 16,777,216 numbers
lora = 2 * size * rank          #    131,072 numbers, under 1%
\`\`\`

### Why it matters
- Training needs far less memory. **QLoRA** also stores the frozen part in 4 bits, so mid-sized models can be tuned on one graphics card.
- The add-on is a small file. One base model can serve many of them.

### Interview questions
- Why can a low-rank update be enough to change how a model behaves?
- What is the difference between LoRA and QLoRA?`
    },
    {
      id: 'tune_check', label: 'Did it work?', type: 'output',
      shortExplanation: 'Compare it with the original model and a good prompt, on examples it has never seen.',
      simpleExplanation: 'Give both models the same exam, and don’t tell the marker which is which.',
      detailedExplanation: `### Compare three things
- The original model with your best prompt.
- The tuned model.
- Something you did **not** train for. Tuning can make a model forget other skills.

### Signs of overfitting
- It does well on the training examples and poorly on the ones you kept aside.
- It repeats sentences from your data.

### Try it yourself
- Collect 50 examples of a task you do often. Score a normal model on them with a good prompt. If it already gets 90% right, you don't need fine-tuning.`
    }
  ]
});
