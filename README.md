# Naveen Portfolio
Requires Node.js 20.12+ (22 LTS recommended). Open this folder in VS Code.

Terminal 1: `cd backend`, `npm install`, `npm start`.
Terminal 2: `cd frontend`, `npm install`, `npm start`.
Open http://localhost:3000. Backend health: http://localhost:5000/health.

No external npm dependencies or database needed. Add a NEW Resend key to backend/.env; the key shared in chat should be revoked. The default Resend sender can only send to the account owner's email until a domain is verified.

Deployment: deploy frontend as static files (exclude server.cjs/package files if desired), backend as a Node web service with npm start. Set backend environment variables in hosting dashboard, FRONTEND_ORIGIN to deployed frontend origin, and update frontend/js/config.js production URL to backend HTTPS address. Do not commit .env. Add rate limiting or CAPTCHA before public deployment.
