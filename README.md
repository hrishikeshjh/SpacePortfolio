# Hrishikesh Jha - Portfolio

A production-ready personal portfolio website built with Next.js, featuring an Apple-inspired design with a cosmic space theme.

## ✨ Features

- 🌌 **Space-Themed Design**: Twinkling starfield background with mouse parallax
- 🎨 **Apple-Inspired Aesthetics**: Clean, minimal, and elegant design
- 🖱️ **Custom Cursor**: Magnetic cursor with hover interactions
- 💫 **Smooth Animations**: Powered by Framer Motion with scroll-triggered effects
- 📱 **Fully Responsive**: Optimized for all device sizes
- 🎯 **Glassmorphism**: Modern glass-effect UI components
- ⚡ **No Loading Screens**: Instant page loads
- 🔧 **TypeScript**: Full type safety

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📦 Build for Production

```bash
npm run build
npm start
```

## 🌐 Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Deploy!

## 🛠️ Tech Stack

- **Framework**: Next.js 14
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Language**: TypeScript
- **Font**: Inter (Google Fonts)

## 📁 Project Structure

```
portfolio/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── About.tsx
│   ├── Achievements.tsx
│   ├── Contact.tsx
│   ├── CustomCursor.tsx
│   ├── Education.tsx
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── Projects.tsx
│   ├── Robotics.tsx
│   ├── Starfield.tsx
│   └── TechStack.tsx
├── data/
│   ├── achievements.json
│   └── projects.json
├── lib/
│   └── utils.ts
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## 🎨 Customization

### Update Personal Information

1. **Projects**: Edit `data/projects.json`
2. **Achievements**: Edit `data/achievements.json`
3. **Contact**: Update email and location in `components/Contact.tsx`
4. **Tech Stack**: Modify the `techStack` array in `components/TechStack.tsx`
5. **Education**: Update the `education` array in `components/Education.tsx`

### Color Scheme

Edit `tailwind.config.js` to customize colors.

## 📝 License

MIT License - feel free to use this for your own portfolio!

## 🤝 Contact

- **Email**: hrishikeshjhawork@gmail.com
- **Location**: Howrah, West Bengal
- **LinkedIn**: [Connect with me](https://linkedin.com/in/hrishikeshjha)

---

Built with ❤️ using Next.js and Framer Motion
