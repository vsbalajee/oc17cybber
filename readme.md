# KAG Tiles

A modern web application built with cutting-edge technologies.


## Technology Stack

- **Frontend:** React + TypeScript + Vite
- **Database:** Supabase (PostgreSQL)
- **Schema:** `website_kag_tiles`
- **Deployment:** Vercel, Netlify, Docker

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

   Available at: `http://localhost:5173`

## Testing

```bash
npm run test
npm run test:coverage
```


## Pages & Routes

The following pages are available in the application:

| Route | Page Name | Status |
|-------|-----------|--------|
| `/` | Home | ✓ Implemented |
| `/contact` | Contact | ✓ Implemented |
| `/about` | About | ✓ Implemented |
| `/admin` | Admin Dashboard | ✓ Implemented |

**Note:** Sample content for each page can be found in the `content/` directory.


## Database Schema

The application uses a custom schema named `website_kag_tiles` with the following tables:

- `users` - User accounts and authentication
- `leads` - Contact form submissions
- `posts` - Blog posts and resources
- Additional tables as per requirements

All tables have Row Level Security (RLS) enabled with appropriate policies.

## Deployment

### Docker

Build and run:
```bash
docker build -t kag-tiles .
docker run -p 80:80 kag-tiles
```

Or use Docker Compose:
```bash
docker-compose up -d
```

### Cloud Platforms

The application includes deployment configs for:

- **Vercel:** `vercel.json`
- **Netlify:** `netlify.toml`
- **Railway:** `railway.json`
- **Render:** `render.yaml`

Refer to `DEPLOYMENT_CHECKLIST.md` for complete deployment steps.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| SUPABASE_URL | Your Supabase project URL | Yes |
| SUPABASE_ANON_KEY | Supabase anonymous key | Yes |

## Project Structure

```
.
├── content/              # Page content samples
├── docs/                 # Documentation
├── supabase/migrations/  # Database migrations
├── tests/                # Test suite
└── DEPLOYMENT_CHECKLIST.md
```

## Security

- Input validation on all forms
- Row Level Security (RLS) on database
- CSRF protection
- Rate limiting
- Security headers (CSP, HSTS, etc.)

## Support

For questions or issues, contact the development team.

## License

Proprietary - All rights reserved
