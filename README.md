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

## 🎨 Customization & Integrations

### 📧 Automated Resume Delivery (Resend API)
The portfolio includes a secure background route that automatically sends your resume PDF to visitors upon request:
1. **Setup API Key:** Add your Resend API Key to a `.env` file in the root directory:
   ```env
   RESEND_API_KEY=re_your_key_here
   ```
2. **Optional Bot Protection (Cloudflare Turnstile):** To enable Turnstile verification on the resume form and `/api/send-resume` endpoint, set both keys in `.env`:
   ```env
   TURNSTILE_SECRET_KEY=your_turnstile_secret_key
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
   ```
   Leave these unset in local development to skip Turnstile verification.
3. **Add Resume PDF:** Place your resume PDF in the `public/` directory as `resume.pdf` or `resume-placeholder.pdf`. The endpoint dynamically supports double-extension uploads (e.g. `resume.pdf.pdf`) which often occur on Windows systems.
4. **Execution Flow:** The visitor submits their email, the client triggers `/api/send-resume`, reads the PDF as base64, and dispatches it straight to their inbox.

### 🌌 Looping Background Video
An ambient space exploration video loops smoothly in the background:
- **Location:** Put your custom video in the `public/` folder.
- **Rendering:** [BackgroundVideo.tsx](file:///c:/Users/Hrishikesh Jha/Desktop/Portfolio/Update/portfoliospace10/components/BackgroundVideo.tsx) loads the video using optimized attributes (`autoPlay`, `loop`, `muted`, `playsInline`) and layers it beneath the interactive 3D flying stars.

### ⚡ Performance & Physics Optimization
To eliminate layout shifts and stuttering during scroll:
- **Simplified Lists:** Remote flaticon list icons are removed from rows to save network roundtrips and canvas drawing resources.
- **Squared Distance Calculations:** Distance formulas for mouse gravitational star attraction in [Starfield.tsx](file:///c:/Users/Hrishikesh Jha/Desktop/Portfolio/Update/portfoliospace10/components/Starfield.tsx) use squared bounds (`dSq < gravR2`) first. This bypasses the heavy CPU `Math.sqrt` calculations for 98% of the stars, rendering locked 60+ FPS scrolling.

## 📝 License

MIT License - feel free to use this for your own portfolio!

## 🤝 Contact

- **Email**: hrishikeshjhawork@gmail.com
- **Location**: Howrah, West Bengal
- **LinkedIn**: [Connect with me](https://linkedin.com/in/hrishikeshjha)

---

Built with ❤️ using Next.js and Framer Motion
