
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');

// Load local environment variables
const envPath = path.join(__dirname, '.env');

if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
}

const PORT = Number(process.env.PORT || 5000);

// Allowed frontend URLs
const allowed = new Set(
    (
        process.env.FRONTEND_ORIGIN ||
        'http://localhost:3000,http://127.0.0.1:3000'
    )
    .split(',')
    .map(s => s.trim())
);

// Escape HTML for email safety
const esc = s => s.replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

// Backend request handler
const handler = async (req, res) => {

    const origin = req.headers.origin;
    const pathname = (req.url || '/').split('?')[0];

    const send = (status, data) => {
        res.writeHead(status, {
            'Content-Type': 'application/json'
        });
        res.end(JSON.stringify(data));
    };

    // CORS configuration
    if (origin) {
        if (!allowed.has(origin)) {
            return send(403, {
                error: 'Origin not allowed'
            });
        }

        res.setHeader(
            'Access-Control-Allow-Origin',
            origin
        );

        res.setHeader('Vary', 'Origin');
    }

    res.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, OPTIONS'
    );

    res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type'
    );

    if (req.method === 'OPTIONS') {
        return res.writeHead(204).end();
    }

    // Backend health check
    if (
        req.method === 'GET' &&
        ['/', '/health'].includes(pathname)
    ) {
        return send(200, {
            ok: true,
            message: 'Naveen Portfolio Backend Running',
            emailConfigured: !!process.env.RESEND_API_KEY
        });
    }

    // Contact API route
    if (
        pathname !== '/api/contact' ||
        req.method !== 'POST'
    ) {
        return send(404, {
            error: 'Not found'
        });
    }

    try {
        let body;

        // Support Vercel and local Node.js
        if (req.body !== undefined) {
            body = typeof req.body === 'string'
                ? JSON.parse(req.body)
                : Buffer.isBuffer(req.body)
                    ? JSON.parse(req.body.toString())
                    : req.body;
        } else {
            let chunks = [];
            let size = 0;

            for await (const chunk of req) {
                size += chunk.length;

                if (size > 20480) {
                    return send(413, {
                        error: 'Request too large'
                    });
                }

                chunks.push(chunk);
            }

            try {
                body = JSON.parse(
                    Buffer.concat(chunks).toString()
                );
            } catch {
                return send(400, {
                    error: 'Invalid JSON'
                });
            }
        }

        const {
            name,
            email,
            message,
            website
        } = body || {};

        // Spam protection
        if (website) {
            return send(200, { ok: true });
        }

        // Validate contact details
        if (
            [name, email, message].some(
                v => typeof v !== 'string'
            ) ||
            !name.trim() ||
            !message.trim() ||
            !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
            name.length > 100 ||
            email.length > 150 ||
            message.length > 2000
        ) {
            return send(400, {
                error: 'Please enter valid contact details.'
            });
        }

        if (!process.env.RESEND_API_KEY) {
            return send(503, {
                error: 'Email service is not configured.'
            });
        }

        // Send email using Resend
        const response = await fetch(
            'https://api.resend.com/emails',
            {
                method: 'POST',
                headers: {
                    Authorization:
                        'Bearer ' + process.env.RESEND_API_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    from:
                        process.env.CONTACT_FROM ||
                        'Portfolio <onboarding@resend.dev>',

                    to: [
                        process.env.CONTACT_TO ||
                        'naveenparthipan07@gmail.com'
                    ],

                    reply_to: email,

                    subject:
                        'Portfolio message from ' + name,

                    html: `
                        <h2>New Portfolio Message</h2>
                        <p><b>Name:</b> ${esc(name)}</p>
                        <p><b>Email:</b> ${esc(email)}</p>
                        <p><b>Message:</b></p>
                        <p>${esc(message).replace(/\n/g, '<br>')}</p>
                    `
                }),
                signal: AbortSignal.timeout(15000)
            }
        );

        if (!response.ok) {
            console.error(
                'Resend HTTP status:',
                response.status
            );

            return send(502, {
                error: 'Email delivery failed. Check email configuration.'
            });
        }

        return send(200, {
            ok: true,
            message: 'Message sent successfully!'
        });

    } catch (error) {
        console.error('Contact API error:', error.message);

        return send(502, {
            error: 'Could not send message right now.'
        });
    }
};

// Export for Vercel
module.exports = handler;

// Run locally using npm start
if (require.main === module) {
    http.createServer(handler).listen(PORT, () => {
        console.log(
            `Backend running at http://localhost:${PORT}`
        );
    });
}
