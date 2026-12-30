# AkabliShop (`akablishop.ma`)

React + TypeScript + Vite + Tailwind CSS storefront powered by Supabase and deployed on Vercel.

---

## 1. Local Setup (2 minutes)

### Prerequisites
- **Node.js** 18+ and **npm**
- **Git**

### Steps
1. **Clone the repository**
   ```bash
   git clone https://github.com/Anasshlaibi/akbalishop.git
   cd akbalishop
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in the Supabase credentials provided by the project owner:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_SUPABASE_URL=https://your-supabase-url.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   > **Important:** Never commit `.env` or any secret keys. `.env*` and `.vercel` are already listed in `.gitignore`.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Type-check & build before opening a PR**
   ```bash
   npm run build
   ```

---

## 2. Git Workflow (Branching & Pull Requests)

Please **do not push directly to `main`** (`main` deploys to production on Vercel).

1. Pull the latest `main`:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create a feature or fix branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Commit your changes and push your branch:
   ```bash
   git add .
   git commit -m "Describe your change clearly"
   git push -u origin feat/your-feature-name
   ```
4. Open a **Pull Request** on GitHub targeting `main`.
   - Vercel will generate a **Preview URL** for review.
   - Once reviewed and approved, the project owner will merge it into `main`.

---

## 3. Database & Storage Notes

- SQL migrations live in `supabase/migrations/`.
- **Do not modify or delete live products, categories, or orders** from your local environment unless explicitly coordinated with the project owner.
- If you need to test schema or data changes, ask the owner for a separate staging Supabase project.

---

## 4. Admin Access

Admins sign in to the Admin Panel with a Supabase Auth account (email and password). The database, not the website code, decides who is an admin: the account must be listed in `public.admin_users`. Never put a password in the code.

To add an admin, create the user in Supabase under **Authentication > Users**, then run this in the **SQL Editor**:

```sql
INSERT INTO public.admin_users (user_id)
SELECT id FROM auth.users WHERE email = 'admin@example.com';
```

---

## 5. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite local development server |
| `npm run build` | Run TypeScript check (`tsc`) and build production bundle |
| `npm run preview` | Preview the production build locally |
