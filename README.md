# EchoCare

Talk for 20 seconds, get a care log your doctor can actually read.

EchoCare is for people looking after a parent, partner or relative at home. During the day you record quick voice notes ("Dad skipped his evening metformin, ankles look puffy again"). EchoCare turns each one into structured data: medications taken or missed, symptoms, readings, mood, and anything worth worrying about. Before an appointment it builds a one-page summary you can print or hand over on your phone.

![Demo](docs/demo.gif)

## Why

Family caregivers are the people who notice things first, but appointments are 10 minutes long and "he's been a bit off this week" doesn't give a doctor much to go on. The details exist, scattered across texts, sticky notes and memory. Typing into a medical app at 9pm after a long day doesn't happen. Talking does.

## What it does

- **Voice first.** Tap the mic and talk. Transcription runs in the browser as you speak, and you can fix the text before saving.
- **Structured extraction.** Each note is parsed by Claude into medications (with taken / missed / refused status), symptoms with severity, vitals, mood and tags.
- **Flags.** Things like a fall, new confusion or rapid weight gain are flagged as "call about this". Smaller patterns are marked "keep an eye on".
- **Timeline.** Notes grouped by day, with the original words one click away.
- **Weekly overview.** Missed doses, symptom frequency and open flags in the sidebar.
- **Visit summary.** A one-page report covering medication adherence, symptom trends, mood, main concerns and questions to ask. Print it or save as PDF.

| Timeline | Visit summary | Mobile |
| --- | --- | --- |
| ![Timeline](docs/timeline.png) | ![Summary](docs/summary.png) | ![Mobile](docs/mobile.png) |

## How it works

```mermaid
flowchart LR
    A[Mic] -->|Web Speech API| B[Transcript]
    B -->|POST /api/extract| C[Claude<br/>structured output]
    C --> D[(localStorage<br/>care log)]
    D --> E[Timeline + flags]
    D -->|POST /api/summary| F[Claude<br/>visit summary]
    F --> G[Printable report]
```

- **Next.js 16** (App Router) with React 19 and Tailwind CSS 4.
- **Speech to text** uses the browser's built-in recognition, so there's no audio upload and no extra API. It works in Chrome, Edge and Safari. In Firefox you type instead.
- **Claude** (`claude-opus-5-5` by default) does the extraction and summary through the Anthropic TypeScript SDK. Both calls use structured outputs with Zod schemas ([`src/lib/schema.ts`](src/lib/schema.ts)), so the UI always gets well-formed JSON and never has to parse prose.
- **Storage** is `localStorage`. There are no accounts and no database. The only data that leaves the device is the transcript text sent to your own server route, which forwards it to the Anthropic API.

The prompts are in [`src/lib/claude.ts`](src/lib/claude.ts). The main rules are: extract only what was said, don't diagnose, fix obvious speech-to-text mistakes in drug names, and keep "urgent" for things that really are.

### Offline mode

Without an API key the app still runs. New notes go through a small keyword extractor ([`src/lib/offline-extract.ts`](src/lib/offline-extract.ts)), and the summary page shows a pre-written sample. The header shows an "Offline mode" badge so it's obvious which one you're looking at. This is mainly so the repo can be cloned and clicked through without any setup.


## Roadmap

- [ ] Server-side transcription for better accuracy with medical terms and support in all browsers
- [ ] Sync and sharing between family members (one log, several caregivers)
- [ ] Medication list per patient, so missed doses are detected even when a note doesn't mention them
- [ ] Charts for vitals over time (BP, sugar, weight)
- [ ] Export the summary as a proper PDF and email it to the clinic
- [ ] Reminders ("you haven't logged an evening note")
- [ ] Multiple patients

## License

MIT
