import { chapter } from '../chapter';

export const multimodalTopic = chapter({
  id: 'multimodal', slug: 'multimodal', root: 'multi_root',
  title: 'Images, sound and video',
  summary: 'How one model can read a photo, a voice note and a paragraph: everything becomes a list of vectors.',
  steps: [
    {
      id: 'multi_patches', label: 'Pictures become patches', type: 'input',
      shortExplanation: 'An image is cut into small squares, and each square becomes a vector, just like a token.',
      simpleExplanation: 'The photo is cut into tiles. The model reads the tiles in order, the way it reads words.',
      detailedExplanation: `A **vision encoder** cuts the image into patches, often around 14 to 16 pixels wide, and turns each one into a vector. A small layer then shifts these vectors into the same space as the words, so attention can link the word "ring" to the patches that show a ring.

### What it means for you
- A larger picture makes more tokens, so it costs more.
- Very large pictures are made smaller first. Small print can become unreadable.
- Crop to the part that matters. It is cheaper, and the answers are better.`
    },
    {
      id: 'multi_audio', label: 'Sound and video', type: 'process',
      shortExplanation: 'Sound is cut into short slices of time. Video is treated as pictures plus sound.',
      simpleExplanation: 'A voice becomes a row of tiny moments. A video becomes a flip-book with a soundtrack.',
      detailedExplanation: `Sound is turned into a picture of its frequencies over time, and that picture is cut into slices. Video is usually sampled at a few frames per second, so very quick events can fall between two frames.

### Two ways to build a voice assistant
| Way | Good | Less good |
| --- | --- | --- |
| Speech to text, model, text to speech | Easy to check and swap parts | Slower, and the tone of voice is lost |
| One speech-to-speech model | Quick and natural | Harder to log and to test |`
    },
    {
      id: 'multi_use', label: 'Good uses and weak spots', type: 'output',
      shortExplanation: 'Strong at describing, reading documents and charts. Weaker at exact counts, measuring and tiny details.',
      simpleExplanation: 'It is good at "what is this?" and less good at "exactly how many?"',
      detailedExplanation: `### Usually good
- Describing a photo or writing alt text.
- Pulling the fields out of an invoice.
- Explaining a chart or a screenshot.

### Check carefully
- Counting many similar objects.
- Exact distances, angles and positions.
- Small or blurred text. The model may read what it expects to see.

### Safety
Words inside a picture can carry a prompt injection. Treat text in an image as untrusted, just like text from a web page.`
    },
    {
      id: 'multi_generate', label: 'Making pictures', type: 'output',
      shortExplanation: 'Many image generators start from noise and clean it up step by step, guided by your text.',
      simpleExplanation: 'It begins with TV static and removes a little at a time until your description appears.',
      detailedExplanation: `A **diffusion model** learns to remove noise from pictures. To make a new one, it starts from pure noise and removes it in steps, steered by the text. Some newer systems let the language model write image tokens itself, which helps with following instructions and with writing words inside the picture.

### Common mistakes
- Using a generated picture as evidence or as a real product photo without saying so.
- Expecting the same face or product to stay identical across pictures without giving a reference image.`
    }
  ]
});
