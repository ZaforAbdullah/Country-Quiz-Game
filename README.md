# Country Quiz 🌍

A modern, interactive quiz application that tests your knowledge of world geography through country flags and capitals. Built with React, TypeScript, and powered by real-time country data from REST Countries API.

## 🌐 Live Demo

**[🎮 Play the Quiz Now →](https://zaforabdullah.github.io/Country-Quiz-Game/)**

![Country Quiz Preview](./assets/Landing%20Page.png)

## ✨ Features

- **10 Interactive Questions**: Mix of flag identification and capital city questions
- **Real-time Country Data**: Fetches up-to-date information from REST Countries API
- **Beautiful UI**: Modern design with smooth animations using Framer Motion
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Score Tracking**: Live score updates as you progress through the quiz
- **Error Handling**: Graceful handling of network issues and API failures
- **Offline Ready**: Smart caching with React Query for better performance

## 🎮 Demo

Experience the complete quiz journey through three beautifully designed screens:

- **Start Page**: Welcoming landing page with quiz overview and start button
- **Quiz Page**: Interactive quiz interface with country questions and multiple choice answers
- **Results Page**: Final score display with detailed performance feedback

| Start Page                                   | Quiz Page                  | Results Page                 |
| -------------------------------------------- | -------------------------- | ---------------------------- |
| ![Landing Page](./assets/Landing%20Page.png) | ![Quiz](./assets/Quiz.png) | ![Score](./assets/Score.png) |

## 🚀 Tech Stack

### Frontend

- **React** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icon library

### State Management & Data Fetching

- **TanStack React Query** - Powerful data synchronization
- **Axios** - HTTP client for API requests

### Testing

- **Vitest** - Fast unit testing framework
- **Testing Library** - Simple and complete testing utilities
- **Cypress** - End-to-end testing
- **Happy DOM** - Lightweight DOM implementation for testing

### Code Quality

- **ESLint** - Code linting with TypeScript support
- **Prettier** - Code formatting
- **TypeScript Strict Mode** - Enhanced type checking

## 📦 Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/ZaforAbdullah/Country-Quiz-Game.git
   cd Country-Quiz-Game
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to see the app in action.

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run preview         # Preview production build

# Testing
npm run test            # Run unit tests
npm run test:coverage   # Run tests with coverage report
npm run test:ci         # Run tests in CI mode
npm run cypress:open    # Open Cypress test runner
npm run cypress:run     # Run Cypress tests headlessly

# Code Quality
npm run lint            # Check code quality
npm run lint:fix        # Fix linting issues
npm run format          # Format code with Prettier
npm run type-check      # Run TypeScript type checking
```

## 🐳 Docker Support

The project includes Docker configuration for easy deployment:

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build Docker image manually
docker build -t country-quiz .
docker run -p 4173:4173 country-quiz
```

## 🧪 Testing

The project includes comprehensive testing setup:

### Unit Tests

```bash
npm run test:coverage  # Run with coverage report
npm run test:ui        # Interactive testing UI
```

### End-to-End Tests

```bash
npm run cypress:open   # Interactive E2E testing
npm run cypress:run    # Headless E2E testing
```

### Test Coverage

- Components: Answer options, question cards, score tracking
- Hooks: Quiz logic, country data fetching, question generation
- Pages: Start page, quiz page, results page
- Utilities: Helper functions and type definitions

## 📁 Project Structure

```text
src/
├── components/          # Reusable UI components
│   └── ui/             # Base UI components (Button, Card, etc.)
├── features/           # Feature-based organization
│   └── quiz/          # Quiz feature module
│       ├── api/       # API layer and data fetching
│       ├── components/ # Quiz-specific components
│       ├── hooks/     # Custom React hooks
│       ├── pages/     # Page components
│       └── types/     # TypeScript type definitions
├── lib/               # Utility functions
├── resources/         # Static assets (images, icons)
└── test/             # Test configuration
```

## 🌐 API Integration

The app integrates with the [REST Countries API](https://restcountries.com/) to fetch:

- Country names and codes
- Flag images (SVG format)
- Capital cities
- Regional information

Features include:

- Smart caching with 30-minute stale time
- Retry logic for failed requests
- Error boundaries for graceful failure handling

## 🎯 Features in Detail

### Quiz Logic

- **Dynamic Question Generation**: Questions are randomly generated from the countries dataset
- **Question Types**:
  - Flag identification: "Which country does this flag belong to?"
  - Capital recognition: "What is the capital of [country]?"
- **Smart Answer Generation**: Incorrect options are randomly selected from other countries
- **Score Calculation**: Real-time scoring with percentage-based results

### Performance Optimizations

- **Code Splitting**: Lazy loading of route components
- **Image Optimization**: Efficient loading of flag images
- **Caching Strategy**: Intelligent data caching with React Query
- **Bundle Optimization**: Tree shaking and minification with Vite

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory (optional):

```env
VITE_BASE_PATH=/Country-Quiz-Game/
```

### Tailwind Configuration

The project uses a custom Tailwind configuration with:

- Custom color palette
- Responsive breakpoints
- Animation configurations
- Typography plugin

## 🙏 Acknowledgments

- [REST Countries API](https://restcountries.com/) for providing comprehensive country data
- [Lucide React](https://lucide.dev/) for beautiful icons
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Framer Motion](https://www.framer.com/motion/) for smooth animations

---

Happy Quizzing! 🎉

_Test your geography knowledge and learn about countries around the world._
