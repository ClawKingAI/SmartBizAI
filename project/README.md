# Smart Business Assistant™ Builder

A sophisticated web application for creating intelligent AI assistants tailored to your business needs. Built with React, TypeScript, and Tailwind CSS.

![Smart Business Assistant Builder](https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop)

## ✨ Features

### 🎨 Beautiful, Production-Ready Interface
- **Collapsible Sections**: Smooth animations and intuitive organization
- **Gradient Designs**: Modern, professional aesthetic
- **Responsive Layout**: Perfect on desktop, tablet, and mobile
- **Micro-interactions**: Hover effects and smooth transitions

### 🤖 AI Assistant Configuration
- **Personality Selection**: Choose from 5 distinct communication styles
- **Purpose Definition**: Sales, support, consulting, and more
- **Brand Voice Guidelines**: Maintain consistent brand communication
- **Smart Prompt Generation**: AI-powered system prompt creation

### 🌐 Website Content Analysis
- **Automatic Scraping**: Extract content from your website
- **CORS Proxy Support**: Multiple fallback methods for content extraction
- **Intelligent Parsing**: Extract key information, contact details, and FAQs
- **Content Integration**: Seamlessly incorporate website data into AI knowledge

### 🔧 Advanced Features
- **Product/Service Management**: List offerings with pricing
- **Calendar Integration**: Direct booking links
- **Knowledge Base**: Core business facts and information
- **Prompt Refinement**: AI-assisted prompt improvement
- **Export Options**: Copy or download generated prompts

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/smart-business-assistant-builder.git
   cd smart-business-assistant-builder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173`

## 🔑 Authentication

The application uses a simple but effective authentication system:

1. **Username**: Any alphanumeric combination (3+ characters)
2. **OpenAI API Key**: Your personal OpenAI API key for prompt generation

### Getting an OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create an account or sign in
3. Generate a new API key
4. Ensure you have sufficient credits/quota

## 📖 Usage Guide

### 1. Login
- Enter any username (letters and numbers only)
- Provide your OpenAI API key
- System validates the key before proceeding

### 2. Configure Your Assistant
- **Basic Information**: Name and company details
- **Personality & Purpose**: Communication style and primary role
- **Brand Voice**: Specific communication guidelines (optional)
- **Offerings**: Products and services with pricing (optional)
- **Scheduling**: Calendar/booking links (optional)
- **Knowledge Base**: Core business facts and information
- **Website Analysis**: URLs for content extraction (optional)

### 3. Generate & Refine
- Click "Generate Smart Business Assistant™ Prompt"
- Review the generated system prompt
- Use AI refinement to improve the prompt
- Copy the final result

### 4. Deploy Your Assistant
- Copy the generated prompt
- Paste into ChatGPT, Claude, or other AI platforms
- Your intelligent business assistant is ready!

## 🛠️ Technical Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI Integration**: OpenAI GPT-4
- **Web Scraping**: Axios + Cheerio
- **Build Tool**: Vite
- **Authentication**: localStorage (with Supabase ready)

## 📁 Project Structure

```
src/
├── components/
│   ├── BotBuilderForm.tsx      # Main configuration form
│   ├── Header.tsx              # Navigation header
│   ├── LoadingAnimation.tsx    # Loading states
│   ├── LoginForm.tsx           # Authentication
│   ├── Sidebar.tsx             # Navigation sidebar
│   └── ResultDisplay.tsx       # Results display
├── utils/
│   ├── auth.ts                 # Authentication logic
│   ├── openai.ts              # OpenAI integration
│   └── scraper.ts             # Website scraping
├── types/
│   └── index.ts               # TypeScript definitions
└── App.tsx                    # Main application
```

## 🔒 Security Features

- **API Key Encryption**: Keys are encrypted before localStorage storage
- **Input Validation**: Comprehensive form validation
- **Error Handling**: Graceful error management
- **CORS Protection**: Multiple proxy fallbacks for web scraping

## 🎯 Use Cases

### Business Owners
- Create customer service assistants
- Build sales qualification bots
- Develop appointment booking assistants

### Agencies
- Offer AI assistant services to clients
- Create industry-specific templates
- Scale customer support operations

### Developers
- Rapid AI assistant prototyping
- System prompt generation
- AI integration testing

## 🚀 Deployment

### Netlify (Recommended)
1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Configure environment variables if using Supabase

### Vercel
1. Connect your GitHub repository
2. Vercel will automatically detect Vite configuration
3. Deploy with zero configuration

### Manual Deployment
1. Run `npm run build`
2. Upload the `dist` folder to your hosting provider
3. Configure your web server to serve the SPA

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAI** for GPT-4 API
- **Tailwind CSS** for the utility-first CSS framework
- **Lucide** for beautiful icons
- **React Team** for the amazing framework

## 📞 Support

For support, email support@kingdomlife.site or join our Discord community.

---

**Built with ❤️ by Kingdom Life**

*Transform your business with intelligent AI assistants*