# Electronics, hardware design

::: photo-beside
![Circuit Schematic](media/electronics/lead.jpg){95%}
:::

The potatoes can't run the electronics directly, so the matrix slowly charges a 5F supercapacitor, which stores enough energy for a short burst of work. A TC54 voltage detector monitors the capacitor. When it reaches 4V, the detector triggers a set of BJT transistors, which switch on the Raspberry Pi Pico.

The Pico is connected to a 2.9” e-ink display and a 16MB external flash chip, which stores the llama2.c TinyStories 260K model. Each time it is powered on, the Pico runs one cycle of inference and draws the next part of the story on the screen.

The Pico also measures the ‘true’ voltage of the matrix. This reading sets the model's stage of decay: as the potatoes weaken, so does the model.

::: photos
![Wiring process](media/electronics/wiring/1.jpg)
![Final result](media/electronics/final/1.jpg)
:::

The electronics were housed in a 3D printed encasing with an acrylic back and scissor joined acrylic feet.

::: photos
![CAD model](media/electronics/casing-cad/1.jpg)
![Encasing and backing process](media/electronics/casing-process/1.jpg)
![Encasing and backing process](media/electronics/casing-process/2.jpg)
![Final result](media/electronics/casing-final/1.jpg)
:::
