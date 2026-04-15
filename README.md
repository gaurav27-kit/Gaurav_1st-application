# Today's Goal

A beginner-friendly journaling and goal app with a light sky blue and golden theme.

## Features

- Add a journal title and content
- Add an automatic date and time, or edit it yourself
- Choose a mood for each entry
- Save journal entries in the browser
- View all saved entries in a dashboard
- See a top dashboard summary for total entries, favorites, visible entries, and top mood
- Edit saved entries
- Delete saved entries
- Search entries by title or content
- Filter entries by mood or favorites
- Mark entries as favorite
- Use a simple chatbot to fill the title, add content, save entries, clear the form, or show entries
- Use voice input to speak journal content or talk to the chatbot
- Smooth, minimal animations for page transitions, panels, buttons, and entry cards
- Draft writing status with a subtle auto-save animation while typing
- Subtle loading animation when the app opens

## Install

No extra installation is required.

You only need a web browser, such as Chrome, Edge, Firefox, or Safari.

Voice input works best in Chrome or Edge because browser support for speech recognition is different in each browser.

## Run

### Quick way

1. Open the project folder.
2. Double-click `index.html`.
3. Today's Goal will open in your browser.

### Recommended for voice features

Some browsers handle microphone access better from a local website address.

1. Open a terminal in this project folder.
2. Run:

```bash
python -m http.server 8000
```

3. Open this address in Chrome or Edge:

```text
http://localhost:8000
```

## Chatbot Examples

- `title: Study plan`
- `content: Review math notes for 30 minutes`
- `mood: Focused`
- `favorite`
- `search: homework`
- `save entry`
- `clear form`
- `show entries`

## Files

- `index.html` contains the app structure.
- `styles.css` contains the design, light sky blue and golden theme, and animations.
- `script.js` contains the save, edit, delete, chatbot, and voice logic.

## Note

Entries are saved in your browser using `localStorage`. This means your entries stay in the same browser on the same computer, but they are not uploaded anywhere.
