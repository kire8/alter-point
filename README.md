# Alter Point (demo)

A story game played inside a fake desktop operating system, built with vanilla JavaScript and Electron.

A work of fiction. All people, cases and organizations are invented. Some in-game content, including the images, is AI-generated.

This game deals with disappearance, loss and psychological distress.

## Screenshots

![desktop](docs/desktop.png)
![frmi](docs/frmi.png)
![music](docs/music.png)

## Features

- A desktop with windows, files and a taskbar
- An in-game browser with its own websites
- A chat app with characters to talk to
- Saved progress
- Desktop and web builds

## Run it

```bash
npm install
npm start
```

## Build

```bash
npm run build-electron   # desktop app
npm run build-web        # web version in dist_web/
```

Serve the web version with a server that supports range requests, such as `npx serve dist_web`, or seeking in music will not work.

## Credits

- Music: "Spellbound" and "Phantom from Space" by Kevin MacLeod (incompetech.com), CC BY 4.0
- Sounds: qubodup, Mediasaur and alpinemesh (freesound.org), CC0
- AI content: images, some articles and dialogue