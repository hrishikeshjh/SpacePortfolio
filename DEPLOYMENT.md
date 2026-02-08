# Deployment Guide

## Deploy to Vercel (Recommended)

Vercel is the easiest way to deploy your Next.js portfolio.

### Option 1: Deploy from GitHub

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Click "Deploy"

### Option 2: Deploy with Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Deploy to Production**
   ```bash
   vercel --prod
   ```

## Deploy to Netlify

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop the `.next` folder
   - Or connect your GitHub repository

## Custom Domain

### Vercel
1. Go to your project settings
2. Click "Domains"
3. Add your custom domain
4. Update DNS records as instructed

### Performance Tips

1. **Image Optimization**
   - Use Next.js Image component for all images
   - Images are automatically optimized

2. **Code Splitting**
   - Already handled by Next.js automatically

3. **Lazy Loading**
   - Components load on scroll using Framer Motion

4. **SEO**
   - Update metadata in `app/layout.tsx`
   - Add sitemap: `app/sitemap.ts`

## Environment Variables

If you need environment variables:

1. Create `.env.local`:
   ```env
   NEXT_PUBLIC_EMAIL_SERVICE_ID=your-service-id
   NEXT_PUBLIC_CONTACT_FORM_ID=your-form-id
   ```

2. Add to Vercel:
   - Project Settings → Environment Variables

## Monitoring

- **Vercel Analytics**: Automatically enabled
- **Google Analytics**: Add tracking ID to layout
- **Performance**: Check Web Vitals in Vercel dashboard

## Troubleshooting

### Build Errors

1. **Clear cache**
   ```bash
   rm -rf .next
   npm run build
   ```

2. **Check Node version**
   ```bash
   node -v  # Should be 18+
   ```

3. **Reinstall dependencies**
   ```bash
   rm -rf node_modules
   npm install
   ```

### Styling Issues

- Ensure Tailwind is configured correctly
- Check PostCSS configuration
- Clear browser cache

## Updates

To update your deployed site:

1. Make changes locally
2. Test: `npm run dev`
3. Commit and push:
   ```bash
   git add .
   git commit -m "Update portfolio"
   git push
   ```
4. Vercel auto-deploys on push!

## Backup

Always backup your code:
```bash
git push origin main
```

---

Your portfolio is now live! 🚀
