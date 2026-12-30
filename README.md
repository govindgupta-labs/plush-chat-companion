# AI Creative Hub

AI Creative Hub helps designers explore creative tools, start a brief from a prompt template and plan short videos. GOVIND is the built-in chat assistant. Chat requires sign-in. Storyboard Studio works offline without an account or API key.

## Try Storyboard Studio in one minute

Open **Storyboard Studio** in the dashboard sidebar, or download [storyboard.html](public/storyboard.html) and open the saved file in a browser. The standalone version needs no installation.

1. Enter a subject, a visual detail, an audience and a closing message.
2. Choose a style, aspect ratio and duration. The five scenes update as you type.
3. Expand **Video prompt** to see the shot direction. Use **Copy plan** or **Download TXT** before reloading. Edits stay in the current page only.
4. Paste each prompt into your preferred video tool. Add the suggested captions during editing.

The planner uses local templates. It sends no brief to an AI service and produces a shot list, not a rendered video. External video services have their own terms and costs.

### Example and quick check

Use *Mumbai in 2050*, a solar ferry crossing the harbour, cinematic documentary style, 4:5 and 35 seconds. Check that the five scenes cover these intervals without gaps.

| Scene | Seconds | Camera direction |
| --- | --- | --- |
| Hook | 0–5 | Wide location shot |
| Context | 5–12 | Follow at eye level |
| Detail | 12–20 | Push in on the ferry |
| Reveal | 20–28 | Track sideways |
| Close | 28–35 | Hold a wide shot |

Switch to 30 or 40 seconds and download the text again. Verify that the last timestamp matches the selected duration and each start matches the previous end.

## Working on the project

The dashboard lives in [creative-hub.tsx](src/components/creative-hub.tsx). The standalone planner lives in [public/storyboard.html](public/storyboard.html). Keep it usable without external scripts or credentials. When reporting issues, include browser, format, duration, expected output and actual output. Use fictional briefs and remove private client details.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://plush-chat-companion.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2d11c0c3-1c97-4e3e-bf66-aae67b7a777b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
