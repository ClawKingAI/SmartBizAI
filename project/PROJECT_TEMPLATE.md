# Smart Business Assistant™ Builder - Project Template

## Quick Setup Instructions

1. **Create a new Vite + React + TypeScript project in Bolt**
2. **Install dependencies** by updating package.json with these dependencies:

```json
{
  "dependencies": {
    "lucide-react": "^0.344.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "axios": "^1.6.2",
    "cheerio": "^1.0.0-rc.12",
    "openai": "^4.24.1",
    "@supabase/supabase-js": "^2.39.0"
  }
}
```

3. **Copy the following files** from this project:
   - `src/App.tsx`
   - `src/components/` (entire folder)
   - `src/utils/` (entire folder)
   - `src/types/` (entire folder)
   - `src/index.css`
   - `tailwind.config.js`
   - `index.html`

4. **Environment Setup**:
   - Create `.env` file with Supabase credentials (if using real auth)
   - Or use the existing localStorage auth system

## Key Features

✅ **Beautiful, Production-Ready UI**
- Collapsible sections with smooth animations
- Gradient designs and micro-interactions
- Responsive layout with Tailwind CSS

✅ **Smart AI Assistant Builder**
- Personality and purpose configuration
- Website content scraping and analysis
- OpenAI integration for prompt generation
- Prompt refinement capabilities

✅ **Authentication System**
- Currently: localStorage-based auth with OpenAI API key validation
- Ready for: Supabase real authentication (files included)

✅ **Advanced Features**
- Brand voice guidelines
- Product/service offerings management
- Calendar integration
- Core business knowledge base
- Website content analysis

## File Structure

```
src/
├── components/
│   ├── BotBuilderForm.tsx      # Main form with collapsible sections
│   ├── Header.tsx              # Top navigation
│   ├── LoadingAnimation.tsx    # Beautiful loading states
│   ├── LoginForm.tsx           # Authentication form
│   ├── Sidebar.tsx             # Navigation sidebar
│   └── ResultDisplay.tsx       # Results display
├── utils/
│   ├── auth.ts                 # Authentication logic
│   ├── openai.ts              # OpenAI API integration
│   └── scraper.ts             # Website content scraping
├── types/
│   └── index.ts               # TypeScript definitions
├── lib/
│   └── supabase.ts            # Supabase client (for real auth)
└── App.tsx                    # Main application
```

## Usage

1. Users log in with username + OpenAI API key
2. Configure their AI assistant through the beautiful form interface
3. System scrapes website content (optional)
4. OpenAI generates a comprehensive system prompt
5. Users can refine the prompt with AI assistance
6. Copy the final prompt to use in ChatGPT, Claude, etc.

## Deployment Ready

This project is production-ready with:
- Error handling and validation
- Responsive design
- Loading states and animations
- Professional UI/UX
- Modular, maintainable code structure