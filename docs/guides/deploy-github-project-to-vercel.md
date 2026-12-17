# Deploy a GitHub project to Vercel

A short guide for first-time Vercel users. It takes about 10 minutes and the free **Hobby** plan is enough for personal projects.

## Before you start

- The project is pushed to a GitHub repository (public or private).
- It builds on your own machine (for example `npm run build` succeeds).
- You know which secrets it needs (API keys, database URLs). Keep them out of the repository.

## 1. Create a Vercel account

1. Go to [vercel.com/signup](https://vercel.com/signup) and choose **Continue with GitHub**.
2. Sign in with the **same GitHub account that owns the repository**. Most import errors come from using a different GitHub account here.

## 2. Install the Vercel GitHub app

Vercel can only see repositories that its GitHub app has been given access to.

1. In Vercel, click **Add New… → Project**.
2. Under **Import Git Repository**, click **Install** (or **Adjust GitHub App Permissions** if it is already installed).
3. On GitHub, pick your account and choose **All repositories**, or **Only select repositories** and add yours. Click **Install** / **Save**.

## 3. Import and deploy

1. Back in **Add New… → Project**, find your repository and click **Import**.
2. Check the settings Vercel fills in:
   - **Framework Preset**: usually detected automatically (Vite, Next.js, React, etc.).
   - **Root Directory**: `./` unless the app lives in a subfolder.
   - **Build and Output Settings**: leave the defaults unless your project needs something special.
3. Add **Environment Variables** now if the build needs them (see step 4), or add them later.
4. Click **Deploy**. After a minute or two you get a live address like `your-project.vercel.app`.

From now on, every push to the `main` branch redeploys the site automatically, and every other branch or pull request gets its own preview link.

## 4. Environment variables (secrets)

Add them in **Project → Settings → Environment Variables**.

- Choose the environments each variable applies to: **Production**, **Preview**, **Development**. Pick all three if you also want it on your own machine.
- After adding or changing a variable, **redeploy** (Deployments → ⋯ → Redeploy). Running deployments do not pick up changes.
- Never put secrets in the code or commit `.env` files. Make sure `.gitignore` contains `.env*` (or at least `.env*.local`).
- **Vite projects:** any variable starting with `VITE_` is copied into the public website code. Use that prefix only for values that are safe to show to everyone; real secrets must be read only in server code (for example `/api` functions).
- **Sensitive** variables (the lock switch) are hidden after saving and are not downloaded to your machine.

To use the same variables locally:

```bash
npm i -g vercel        # or prefix each command with npx
vercel login
vercel link            # choose the project
vercel env pull .env.local
```

## 5. Add a database (optional)

1. **Storage → Create Database**, pick a provider (for example **Neon** for Postgres) and the free plan.
2. Click **Connect Project**, choose the project and all environments, and leave the prefix empty.
3. Vercel adds the connection variables (such as `DATABASE_URL`) automatically. If a prefix was set (Vercel sometimes fills in `STORAGE`), the names become `STORAGE_DATABASE_URL` and so on; check the exact names in **Settings → Environments** before using them in code. Redeploy to use them.
4. To view the data, open the database in Storage and use the provider's console (for Neon: **Open in Neon → Tables / SQL Editor**).

## Troubleshooting

| Problem | Fix |
|---|---|
| "The repository couldn't be found" when importing | The Vercel GitHub app has no access. Go to **Project → Settings → Git** (or Add New → Project) and click **Install**, choose the right account and the repository. If it still fails, on GitHub open **Settings → Applications → Installed GitHub Apps → Vercel**, **Uninstall**, then install again from Vercel. |
| Repository not listed at all | Vercel is linked to a different GitHub account. Check **Vercel → Account Settings → Authentication**, or use **Add GitHub Account** in the import screen. |
| Deployments from a **private** repository are blocked on Hobby | Vercel checks the commit author. Use a Git email that belongs to your GitHub account: `git config user.email "you@example.com"` in the project. |
| Build works locally but fails on Vercel | Open the deployment's **Build Logs**. Common causes: a missing environment variable, a file name with different upper/lower case, or a package only installed globally on your machine. |
| Page shows 404 on refresh in a single-page app | Add a `vercel.json` rewrite that sends all routes to `index.html`. |

## Fallback: deploy without the GitHub import

If the GitHub connection keeps failing, deploy straight from your machine and connect Git later:

```bash
npx vercel login
npx vercel --prod          # creates the project and deploys
npx vercel git connect     # links the GitHub repository for automatic deploys
```
