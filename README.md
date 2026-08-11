# Yuno Chat

**Real-time communication product prototype built with Next.js and TypeScript.**

Yuno Chat is a modern communication experience focused on real-time matching, session management, responsive product UX, and an extensible architecture for video and text communication.

## Highlights

- Real-time user matching flow
- Session and timeout management
- Automatic reconnection flow
- Responsive application UI
- Next.js App Router architecture
- TypeScript-first development
- Tailwind CSS styling
- Supabase integration
- WebRTC-oriented communication architecture
- Separate web, mobile, admin, and service areas

## Architecture

```text
Yuno Chat
├── yuno-web/          # Next.js web application
├── yuno-mobile/       # Mobile application
├── yuno-admin/        # Administrative interface
├── webrtc-server/     # Real-time communication infrastructure
├── supabase/          # Backend / database configuration
└── docs/              # Project documentation
```

## Technology Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js |
| Language | TypeScript |
| UI | React, Tailwind CSS |
| Backend services | Supabase / PostgreSQL |
| Real-time | WebRTC-oriented architecture |
| Tooling | npm, ESLint, TypeScript |

## Engineering Notes

The project is structured as a product rather than a single-page demo. The codebase separates application concerns so that the web client, administrative tooling, mobile experience, and real-time infrastructure can evolve independently.

The matching flow includes timeout handling, session protection, partner disconnect recovery, and a shared waiting-pool concept.

## Development

```bash
cd yuno-web
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Project Status

Yuno Chat is an evolving product prototype. The repository is intentionally structured to support continued development of real-time communication, authentication, profiles, moderation, and production backend services.

## Author

**Orhan Demir**  
[@orhdmr7337](https://github.com/orhdmr7337)

## License

See the repository license for usage terms.
