
# ForgeFolio

ForgeFolio is a developer portfolio generation platform that analyzes GitHub profiles and presents repository insights, technology stacks, activity trends, and developer summaries in a clean and professional format.

## Overview

Developers often have strong GitHub profiles but lack an easy way to showcase their work in a structured portfolio. ForgeFolio helps bridge that gap by transforming GitHub repository data into an interactive portfolio dashboard.

Users can enter a GitHub username and receive:

* Repository insights
* Technology stack analysis
* Language breakdown
* Developer profile statistics
* Activity visualization
* Portfolio-ready presentation of projects

## Features

* GitHub profile analysis
* Repository categorization
* Technology and framework detection
* Programming language breakdown
* Developer archetype identification
* Interactive portfolio dashboard
* Responsive user interface
* PDF export functionality

## Tech Stack

### Frontend

* React
* TypeScript
* TanStack Router
* Tailwind CSS
* Vite

### UI Components

* shadcn/ui
* Radix UI

### Backend Logic

* Server Functions
* GitHub API Integration

## Project Structure

```text
src/
├── components/
├── routes/
├── lib/
├── hooks/
├── server.ts
└── start.ts
```

## Installation

Clone the repository:

```bash
git clone https://github.com/Po952/forgefolio.git
cd forgefolio
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Deployment

The application is designed to be deployed on modern hosting platforms such as:

* Vercel
* Netlify
* Render
* Railway

## Hackathon Submission

This project was built as part of **Devlynix Buildathon 2.0**.

The objective was to create a functional MVP that helps developers showcase their GitHub presence through automated portfolio generation and repository analysis.

## Future Improvements

* Enhanced repository analytics
* Custom portfolio themes
* Portfolio sharing links
* Advanced GitHub contribution insights
* Improved PDF generation
* AI-assisted profile recommendations

## Author

Pooja

GitHub: https://github.com/Po952

## License

This project is released for educational and hackathon purposes.
