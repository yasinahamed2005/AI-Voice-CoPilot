# AI Voice Co-Pilot Backend

Minimal Express backend scaffold for the inside-sales affordability assistant.

## Run locally

1. Copy `.env.example` to `.env` and fill in secrets.
2. Set `MONGO_URI` to your MongoDB Atlas connection string, or use a local MongoDB URI such as `mongodb://127.0.0.1:27017/voice_copilot`. For the current test setup, the example URI uses `admin` / `admin1234`.
3. Install dependencies:

```bash
cd backend
npm install
```

4. Start the server:

```bash
npm start
```

## Key API groups

- `/api/auth`
- `/api/customers`
- `/api/calls`
- `/api/ai`
- `/api/crm`
- `/api/summary`

## Live Call Flow

Use these endpoints while a customer is on the phone:

1. Start the live session: `POST /api/ai/live-call/:callId/start`
2. Send each speech chunk: `POST /api/ai/live-call/:callId/chunk`
3. Read current state for polling: `GET /api/ai/live-call/:callId/state`
4. Subscribe to push updates: `GET /api/ai/live-call/:callId/stream`
5. End the live session: `POST /api/ai/live-call/:callId/finalize`

Chunk payload example:

```json
{
	"audioBase64": "<base64_audio_chunk>",
	"mimeType": "audio/webm",
	"liveUtterance": "I am worried about the monthly amount",
	"transcript": "optional backup transcript",
	"productName": "pay-in-3",
	"stage": "mid-call",
	"objective": "keep customer engaged and move to eligibility check"
}
```

If your frontend cannot send audio yet, you can still stream text chunks with `liveUtterance` and the backend will analyze them live.

## Notes

- Customer, product, and KYC seed data live in `src/data/`.
- The AI and CRM services are safe fallbacks by default and can be wired to live providers through environment variables.
- Demo auth accepts `username` or `email` on `/api/auth/login`.
- For testing, the seeded admin account is `admin` / `admin1234` when `MONGO_URI` is configured and the database seeds successfully.
- Gemini is supported through `GOOGLE_GEMINI_API_KEY` and `GEMINI_MODEL`. If Gemini is set, it is preferred over OpenAI. The current recommended default is `gemini-3.6-flash`.

## Quick Test

Login with the demo admin account:

```bash
curl -X POST http://localhost:5000/api/auth/login \
	-H "Content-Type: application/json" \
	-d "{\"username\":\"admin\",\"password\":\"admin1234\"}"
```

Use the returned token as a Bearer token for protected routes:

```bash
curl http://localhost:5000/api/customers \
	-H "Authorization: Bearer <token>"
```

Common next checks:

1. `GET /health`
2. `POST /api/auth/login`
3. `GET /api/customers`
4. `POST /api/calls`
