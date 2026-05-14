# Contributing to SafeRoute Navigator

Thank you for your interest in making SafeRoute better! 🛡️  
Every contribution — bug fix, feature, or documentation improvement — helps keep women safer.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Commit Convention](#commit-convention)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

---

## 🤝 Code of Conduct

This project is built for safety and inclusivity. All contributors are expected to:

- Be respectful and constructive in all communications
- Welcome newcomers and beginners
- Focus on what is best for the community and the mission
- Show empathy toward other community members

Harassment of any kind will not be tolerated.

---

## 🛠️ How to Contribute

### 1. Fork & Clone

```bash
git clone https://github.com/YOUR-USERNAME/safe-route-navigator.git
cd safe-route-navigator
```

### 2. Create a Branch

Use a descriptive branch name following this pattern:

```bash
# For new features
git checkout -b feature/add-dark-mode-map

# For bug fixes
git checkout -b fix/sos-sms-on-ios

# For documentation
git checkout -b docs/update-api-reference
```

### 3. Set Up Development Environment

```bash
# Frontend
pnpm install
cp .env.local.example .env.local
# Fill in your Firebase credentials in .env.local
pnpm dev

# Backend (in a new terminal)
cd saferoute-backend
npm install
cp .env.example .env
# Fill in your credentials in .env
node server.js
```

### 4. Make Your Changes

- Write clean, readable, typed TypeScript
- Follow the existing code style
- Add comments for complex logic
- Test on both mobile (or DevTools mobile mode) and desktop

### 5. Commit Your Changes

We use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: add shake-to-trigger SOS on mobile"
git commit -m "fix: sms link not firing on iOS Safari"
git commit -m "docs: clarify safety scoring algorithm"
git commit -m "style: improve nav panel contrast ratio"
git commit -m "refactor: extract route scoring into util function"
```

### 6. Push & Open a PR

```bash
git push origin feature/your-feature-name
```

Then open a Pull Request on GitHub — fill out the PR template completely.

---

## 📝 Commit Convention

| Type | When to use |
|------|------------|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only changes |
| `style` | Formatting, missing semicolons, etc. (no logic change) |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf` | A code change that improves performance |
| `test` | Adding or fixing tests |
| `chore` | Build process, dependency updates |

---

## ✅ Pull Request Checklist

Before submitting, make sure:

- [ ] Code builds without errors (`pnpm build`)
- [ ] No TypeScript errors (`pnpm lint`)
- [ ] Feature tested on both mobile viewport and desktop
- [ ] No real API keys or secrets committed
- [ ] PR description clearly explains *what* and *why*
- [ ] Screenshots attached for UI changes

---

## 🐛 Reporting Bugs

Please use the GitHub Issues tab and include:

1. **Steps to reproduce** — be specific
2. **Expected behavior** — what should happen
3. **Actual behavior** — what actually happens
4. **Device/browser** — e.g., "iPhone 14, Safari 17" or "Chrome 124, Windows 11"
5. **Console errors** — copy from DevTools → Console

---

## 💡 Suggesting Features

Open a GitHub Issue with the label `enhancement` and describe:

1. **The problem** your feature solves
2. **Your proposed solution**
3. **Alternatives you've considered**
4. **Who benefits** — how does this help women's safety?

---

## 🏗️ Architecture Guidelines

### Frontend
- All new pages go in `app/(protected)/` (authenticated) or `app/(auth)/` (public)
- Reusable UI components → `components/ui/`
- Feature-specific components → `components/features/`
- Custom hooks → `hooks/`
- Context providers → `context/`

### Backend
- New routes → `saferoute-backend/routes/`
- Business logic → `saferoute-backend/controllers/`
- Database queries → `saferoute-backend/models/`

### Map & Routing
- All map logic lives in `components/features/MapView.tsx`
- Use the free OSRM public API — **do not** add paid routing APIs
- Danger zone scoring logic must be in the `drawRoute` function so it runs client-side

---

Thank you for contributing! 💙
