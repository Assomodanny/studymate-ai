# StudyMate AI

An AI-powered study platform that helps students prepare for exams. Upload a PDF or Word document, then summarize it, ask for explanations, or generate a quiz from your own material.

**Live demo:** _add your Vercel link here_

![StudyMate AI screenshot](./docs/screenshot.png)
_Add a screenshot of the landing page or dashboard at `docs/screenshot.png`._

## Features

- **Landing page** with animated hero, how it works, features, and benefits sections
- **Sign up and log in** with simulated authentication (Local Storage, hashed passwords, "remember me")
- **Student dashboard** with stats, quick access to the tools, and recent activity
- **Document upload** for PDF and Word (.docx) files with drag and drop, file details, text extraction, and a preview
- **AI Summarizer** with four styles: short, detailed, bullet points, and exam points
- **AI Explainer**, a chat that answers questions and follow-ups about the uploaded material
- **AI Quiz Generator** with multiple-choice or theory questions, a choice of 5 to 20 questions, three difficulty levels, and answers shown after each question or at the end
- **Results page** with an animated score ring, correct and wrong counts, and corrections with explanations
- **Quiz history and settings** to update your name, change your password, clear study data, or delete your account
- **Responsive design** from phones to desktops, with page transitions and reduced-motion support

## Tech stack

| Technology | Purpose |
| --- | --- |
| React + TypeScript | User interface and type safety |
| Vite | Build tool and dev server |
| Tailwind CSS v4 | Styling |
| Framer Motion | Animations and transitions |
| React Router | Page navigation and protected routes |
| Lucide React | Icons |
| react-dropzone | Drag-and-drop uploads |
| pdfjs-dist | Text extraction from PDFs |
| mammoth | Text extraction from Word documents |
| react-markdown | Formatting AI responses |
| react-hot-toast | Notifications |
| Google Gemini API | Summaries, explanations, and quiz questions |
| Vercel | Hosting and a serverless function that keeps the API key private |

## Getting started

### Prerequisites

- Node.js 18 or newer
- A Gemini API key from [Google AI Studio](https://aistudio.google.com)

### Installation

```bash
git clone <your-repository-url>
cd studymate-ai
npm install
```

### Environment variables

Create a file named `.env.local` in the project root:

```
VITE_GEMINI_API_KEY=your_key_here
VITE_GEMINI_MODEL=gemini-4-hydrogen
VITE_GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

Model names change over time. If you see a "model not found" error, pick a current model from AI Studio and update these values. Restart the dev server after changing this file.

### Run it

```bash
npm run dev
```

Open `http://localhost:5173`.

### Other scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds for production |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |

## How it works

1. A student signs up or logs in.
2. They upload a PDF or Word file. The text is extracted in the browser first, because the AI works with text and not with raw files.
3. They choose a tool: Summarize, Explain, or Generate Quiz.
4. The app sends the extracted text and a grounded prompt to Gemini, which is told to use only the uploaded material.
5. The result is shown as formatted notes, a chat answer, or an interactive quiz. Activity and quiz history are saved per user in Local Storage.

## Project structure

```
api/
└── gemini.ts              Serverless proxy that holds the API key in production
src/
├── components/            Navbar, Footer, Sidebar, DashboardLayout, FileUpload,
│                          StatCard, MarkdownView, animations (FloatingShapes, etc.)
├── context/               AuthContext, DocumentContext, QuizContext
├── hooks/                 useAuth
├── pages/                 Landing, Login, Signup, Dashboard, Upload, Summarizer,
│                          Explainer, QuizGenerator, QuizInterface, QuizResult,
│                          Settings, NotFound
├── services/              geminiService, pdfService, documentService
├── types/                 Shared TypeScript types
├── utils/                 storage.ts (Local Storage helpers)
├── App.tsx                Routes
└── main.tsx               App entry and providers
```

## Deployment

The app is designed for [Vercel](https://vercel.com).

1. Push the repository to GitHub and import it in Vercel. Vite is detected automatically.
2. Add an environment variable named `GEMINI_API_KEY` with your key.
3. Do **not** add `VITE_GEMINI_API_KEY` on Vercel. Variables starting with `VITE_` are bundled into the public code.
4. Deploy.

In production, the browser calls `/api/gemini`, and that serverless function adds the key and forwards the request to Google. The model names it will accept are listed in `ALLOWED_MODELS` (an optional environment variable, with sensible defaults).

`vercel.json` rewrites unknown paths to `index.html` so that refreshing a page like `/dashboard` works.

## Limitations

- **Authentication is simulated.** Accounts live in each browser's Local Storage, so they do not sync across devices and are not secure enough for real user data. A real version needs a backend and a database.
- **Scanned PDFs are not supported.** Files that are photos of pages have no text layer, and OCR is not included yet.
- **Long documents are truncated** to about 60,000 characters before they are sent to the AI.
- **Theory questions are self-marked.** The app shows a model answer and the student marks their own response.
- **The proxy has no user login.** Anyone with the site link can use the API quota, so set a usage cap on your key.

## Ideas for the future

- A real backend with a database and proper authentication
- OCR for scanned documents
- Saving documents and summaries to an account
- Flashcards and spaced-repetition review
- Exporting summaries and quizzes to PDF

## Author

Built by **[TAOFEEK ABDUS SOMOD]**.

## License

Add a license of your choice (for example MIT) or remove this section.