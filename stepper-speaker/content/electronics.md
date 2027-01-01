# Electronics

A stepper motor moves in small, separate steps, and each one makes a tiny vibration. Send the steps fast enough and they blur into a pitch. At 440 pulses a second, the motor plays an A.

A MIDI keyboard sends the notes. The ESP32 works out the frequency of each one and pulses the motors at that rate, through a separate driver for each motor.

The first version ran on an Arduino, which has only three timers for four motors. I moved to an ESP32 and updated the code, so the speaker is polyphonic: all four motors can play different notes at once.

The array is modular, so more motors could be added for more notes.

::: photos-packed
![First setup, with an Arduino](media/stepperprocess/first-setup.jpg)
![The motors in their 3D printed enclosure](media/stepperprocess/IMG_4089.jpeg)
![Testing with a MIDI keyboard](media/stepperprocess/1.mp4)
:::
