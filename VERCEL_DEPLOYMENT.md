# Deploying EcoKalam to Vercel

Follow these steps to deploy your application to Vercel.

## 1. Prepare Environment Variables

Vercel needs to know about your Supabase connection. Create these two variables in your Vercel project settings:

- `VITE_SUPABASE_URL`: Your Supabase Project URL.
- `VITE_SUPABASE_ANON_KEY`: Your Supabase Project Anon Key.

> [!NOTE]
> Since the project currently uses a static `supabase.js` file with hardcoded keys, it's highly recommended to update it to use environment variables for better security.

## 2. Update Supabase Configuration (Recommended)

In `src/supabase.js`, change the hardcoded values to environment variables:

```javascript
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_FALLBACK_URL'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_FALLBACK_KEY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
```

## 3. Deployment Steps

### Option A: Via Vercel Dashboard (GitHub/GitLab/Bitbucket)
1. Push your code to a Git repository.
2. Go to [vercel.com](https://vercel.com) and click **"Add New"** > **"Project"**.
3. Import your repository.
4. In the **"Build & Development Settings"**:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Click **"Environment Variables"** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
6. Click **"Deploy"**.

### Option B: Via Vercel CLI
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the `eco-app` directory.
3. Follow the prompts.
4. Set the environment variables in the Vercel dashboard after the first deployment.

## 4. Supabase Redirects
If you enabled Email Confirmation in Supabase, make sure to add your Vercel URL (e.g., `https://your-app.vercel.app`) to the **Additional Redirect URLs** in the Supabase Dashboard under **Authentication** > **URL Configuration**.
