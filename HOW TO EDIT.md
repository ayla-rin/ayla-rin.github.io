# How to edit your portfolio

**See the site:** double-click `Preview.command`. Refresh the browser after each change.
(Opening `index.html` directly won't load the text, because browsers block local pages from reading other files.)

| To change | Edit |
|---|---|
| Homepage text | `content/` (about, projects, resume, skills, photography) |
| Homepage photos and resume PDF | `media/` |
| Potato project text and photos | `potato-webpage/content/` and `potato-webpage/media/` |
| Colours, sizes, spacing, font on every page | the SETTINGS list at the top of `style.css` |
| Side bar names, section order | the `<section>` lines in that page's `index.html` |
| GitHub, Instagram, LinkedIn links | the `<footer>` lines in the homepage `index.html` |

`script.js` and `marked.js` (reads markdown) run every page and can be left alone.

## Adding a project
1. Make a folder next to `potato-webpage`, such as `my-project`, with `content` and `media` folders inside.
2. Copy `potato-webpage/index.html` into it. Change the `<title>`, and keep one `<section>` line per section.
3. Write a `.md` file in its `content` folder for each `data-file` named in those lines, including `title.md`.
4. Add a line to the homepage's `content/projects.md`:
   `[![Project title](my-project/media/cover.jpg)](my-project/)`

## Text
- `# Heading` is a section heading, `## Heading` a smaller one
- Leave a blank line between paragraphs
- `[words](https://address)` is a link, `*italic*`, `**bold**`
- Lines starting with `>` are a quote. Put the source in its own paragraph at the end (`>` on a blank line between them)
- A line starting with `//` is a private note and never shows on the page.
  Visitors could still open the .md file itself, so delete anything sensitive.

## Photos and videos
Each grey box on the page shows the file it is waiting for. Save your photo
in that folder with that name and the box is replaced.
Only the last part is the file name: for `media/about/gallery/1.jpg`, put the photo in the
`gallery` folder and name it just `1.jpg`.

A photo is one line: `![Caption](media/batteries/cad/1.jpg)`
Add a line for another photo, delete a line to remove one, or change the name to match your file.
Names must match exactly, including capitals and .jpg / .jpeg / .png.

To resize one photo, add a size in curly brackets at the end of its line:
`![Caption](media/batteries/cad/1.jpg){60%}`
In a grid, `{full}` makes the photo fill the whole row.

To make a photo a link, wrap it: `[![Caption](media/photo.jpg)](https://address)`

In `photo-below`, `{fill}` crops the photo to end level with the photo beside the text. `{fill 20%}` chooses
which part shows: `0%` is the top, `100%` is the bottom.

The line goes inside one of these blocks:

    ::: gallery          click-through with < > arrows
    ::: photos           grid, 2 per row
    ::: photos-row       all in one row, for steps in a process
    ::: photos-packed    two columns with no gaps, for mixed portrait and landscape
    ::: wall             small cutouts in rows with their names underneath
    ::: photo-beside     one photo to the right of the text
    ::: photo-below      one photo under the text, filling the space left of photo-beside
    ![Caption](media/...)
    :::

Use .jpg or .png photos and .mp4 videos. iPhone .HEIC photos won't show in most browsers:
in Finder, right-click > Quick Actions > Convert Image.

## The drawing beside Resume and Skills
The picture is `media/resume/drawing-border.png`. In the SETTINGS list in `style.css`, `--border-width` changes its size
(wider also means taller) and `--border-gap` the space between it and the text. It is hidden on phones and windows narrower than 1000px.
Its caption is the `<figcaption>` line in the homepage `index.html`; `<em>` makes words italic.
To remove it, delete the `border-drawing` figure (from `<figure` to `</figure>`) in the homepage `index.html` and set `--border-width` and `--border-gap` to `0px`.

## The red bird above your name
The picture is `media/about/bird.png`. In the SETTINGS list in `style.css`, `--bird-width` changes its size and `--bird-opacity` how faded it is.
To remove it, delete the `<img class="bird" ...>` part of the `home` line in the homepage `index.html`.

## Photography
It is its own page, in the `photography` folder. The homepage link to it is in `content/photography.md`.
The small "Available for shoots" note in its side bar is in `photography/content/note.md`.
1. Save photos in `photography/media/photos/`. Any name works, without spaces.
2. Add a line for each in `photography/content/photos.md`: `![Caption](media/photos/beach.jpg){2025}`. The year goes in the curly brackets.

**Campaigns** each have their own page: `photography/fallen-broken-street` and `photography/pirates-dreaming`.
Save photos in that folder's `media`, and list them in its `content/photos.md`. `1.jpg` is also the cover.
Fallen Broken Street and Pirates Dreaming each have two lists: `content/photos.md` is the selected gallery, and `all/content/photos.md` is the full one. The selected photos have no watermark (`media/selected`); the full set does (`media/full`).

They appear left to right in that order. Clicking one opens it large with its caption and year below; the arrow keys move between photos.
Export photos at about 2400px on the long side so the page loads quickly.
`--photography-columns` in the SETTINGS list in `style.css` changes how many are in a row.

## 3D models
STL files work like photos: `![Clamp](media/process/clamp.stl)`
Visitors can drag to rotate, and click then scroll to zoom. The colour is `--cad-color` in `style.css`.
If a model is on its side or upside down, add which direction is up: `{up y}`, `{up -z}` and so on
(x, y, z, -x, -y or -z). To set the size too: `{60% up y}`.

## Galleries
Galleries move along by themselves until someone clicks, taps or uses the arrows. Change the time per photo
with `--gallery-seconds` in `style.css`, or set it to `0` to turn this off.

## Stop motion
Put the photos in `potato-webpage/media/exhibition/zine-frames` as `frame1.jpg`, `frame2.jpg`, and so on.
To rename them together in Finder: select all > right-click > Rename > Format >
Name and Index, custom format `frame`, start at 1.
Change `speed` in `potato-webpage/content/exhibition.md` (photos per second). Clicking the animation pauses it.
A `::: photos` block straight after it sits in the same row.

## Links grid
In `potato-webpage/content/theory.md`, each thumbnail is one line. The web address goes in the last brackets:

    [![Title](media/theory/famine-follies.jpg)](https://address)

## Putting it on GitHub
Upload everything inside this `portfolio` folder to a repository and turn on Pages in the repository settings.

- Keep the hidden `.nojekyll` file at the top level. Without it GitHub converts the
  markdown files and the text won't load. (Cmd+Shift+. shows hidden files in Finder.)
- GitHub refuses files over 100 MB, so compress long videos first.
