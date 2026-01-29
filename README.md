# 🤖 SMIU Gemini AI Chat

An advanced, full-stack AI conversational platform built with **Next.js 15**, powered by **Google Gemini 3**, and backed by **Supabase** via **Prisma ORM**. Featuring a sleek, high-performance UI with real-time markdown rendering and persistent chat history.

---

## ✨ Key Features

* **Gemini 3 Integration:** Utilizing the latest `gemini-3-flash-preview` model for lightning-fast, intelligent responses.
* **Smart Typewriter Effect:** Custom-built typewriter animation for a natural, human-like chat feel.
* **Code Mastery:** Built-in syntax highlighting with `react-syntax-highlighter` and a one-click **"Copy Code"** button.
* **Persistent Memory:** Full conversation history saved to a PostgreSQL database via Supabase.
* **Secure Auth:** JWT-based authentication system to protect user data and chat history.
* **Membership Quotas:** Smart guest vs. member logic to manage API usage and limits.
* **Voice Synthesis:** Integrated text-to-speech support for AI responses.

---

## 🚀 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [Next.js 15+](https://nextjs.org/) (App Router) |
| **AI Engine** | [Google Generative AI (Gemini)](https://ai.google.dev/) |
| **Database** | [PostgreSQL](https://www.postgresql.org/) (Hosted on [Supabase](https://supabase.com/)) |
| **ORM** | [Prisma](https://www.prisma.io/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/) |
| **Auth** | JWT (JSON Web Tokens) |

---

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone [https://github.com/YOUR_USERNAME/smiu_gemini.git](https://github.com/YOUR_USERNAME/smiu_gemini.git)
cd smiu_gemini


### 2. Install Dependencies
```bash
npm install

### 3. Environment Configuration
Create a .env file in the root directory and add your credentials:

```Code snippet
# Database (Supabase)
DATABASE_URL="postgresql://postgres.[YOUR_REF]:[PASSWORD]@[aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true](https://aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true)"
DIRECT_URL="postgresql://postgres.[YOUR_REF]:[PASSWORD]@[aws-1-ap-south-1.pooler.supabase.com:5432/postgres](https://aws-1-ap-south-1.pooler.supabase.com:5432/postgres)"

# AI & Auth
GEMINI_API_KEY="your_google_ai_studio_key"
JWT_SECRET="your_secure_random_string"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

### 4. Database Sync
Sync your Prisma schema with the Supabase database:

```PowerShell
$env:NODE_OPTIONS="--dns-result-order=ipv4first"; npx prisma db push

### 5. Run the Project
Start the development server using the memory-safe Webpack mode:

```PowerShell
$env:NODE_OPTIONS="--max-old-space-size=4096"; npx next dev --webpack

## 📂 Project Structure

app/api/chat/route.ts: Core AI logic & Gemini 3 integration.
app/api/me/route.ts: Session verification & user profiles.
components/ChatBubble.tsx: Advanced UI component with Markdown & Syntax Highlighting.
prisma/schema.prisma: Database models for Users, Conversations, and Messages.
lib/auth.ts: JWT signing and token verification logic.

## 📝 Major Dependencies

@google/generative-ai: Official SDK for Gemini 3.
@prisma/client: Type-safe database client.
react-markdown: Renders AI responses into beautiful HTML.
react-syntax-highlighter: Provides the code editor feel for snippets.
lucide-react: Modern icon set for the UI.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

Built with ❤️ for the SMIU Community.
**Would you like me to help you write a "Getting Started" guide for the users who will actually visit your site once it's deployed?**