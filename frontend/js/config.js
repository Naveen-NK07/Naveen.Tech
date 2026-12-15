window.PORTFOLIO_API_BASE =
    ['localhost', '127.0.0.1'].includes(location.hostname)
        ? 'http://localhost:5000'
        : 'https://naveen-portfolio-backend.vercel.app';