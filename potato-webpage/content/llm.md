# LLM, software design

::: photo-beside
![Bench-test sample run timelapse](media/llm/lead.mp4)
:::

The software uses a stripped-down version of Andrej Karpathy's llama2.c to run TinyStories, a tiny language model (about 260,000 parameters) trained to write simple children's stories. The model is too large for the Pico's own memory, so it lives on an external flash chip and is streamed in small chunks every time the model produces a word. Each time the Pico wakes, it reads back the story so far, writes the next few sentences, saves its place in its own memory, and draws them onto the e-ink screen with a status bar showing its "integrity" and the measured voltage. The decay is real: as the installation runs, the voltage of the potatoes drops, and a growing fraction of the bits in the model's weights are switched off as they are read, so the same model gradually loses its grasp of grammar, meaning and finally words. When it is fully spent, it shows a final screen announcing its death.

The screen graphics were designed in Lopaka’s bitmap generator and consist of 5 screens with a slowly decaying apple on the left, status bar on the top and space for the generated story filling the rest. The initiation screen is the Llama2.c logo placed between two famine follies and the final dead screen is a simple screen with one line.

// Bitmap prototype screens

::: gallery
![Initiation screen](media/llm/screens/start.jpg)
![Decay screen 1](media/llm/screens/1.jpg)
![Decay screen 2](media/llm/screens/2.jpg)
![Decay screen 3](media/llm/screens/3.jpg)
![Decay screen 4](media/llm/screens/4.jpg)
![Decay screen 5](media/llm/screens/5.jpg)
![Final dead screen](media/llm/screens/dead.jpg)
:::
