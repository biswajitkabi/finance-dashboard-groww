# 📊 FinBoard - Customizable Finance Dashboard

<div align="center">

**A modern, real-time finance monitoring dashboard with customizable widgets and multi-API support.**

[Live Demo](https://finance-dashboard-groww-biswajit.vercel.app/) · [Report Bug](#) · [Request Feature](#)

</div>

---

## 🚀 Features

### Core Functionality
-  **Dynamic Widget System** - Add, remove, and configure widgets with any financial API
-  **Multi-API Support** - Connect to Alpha Vantage, Finnhub, IndianAPI, or any JSON API
-  **Drag & Drop Interface** - Intuitive widget reordering with smooth animations
-  **Real-time Data Updates** - Configurable auto-refresh intervals per widget
-  **Smart Data Mapping** - Automatic field detection and selection from API responses
-  **Multiple Display Modes** - Card, Table, and Chart visualizations
-  **Data Persistence** - Dashboard configurations saved to browser storage
-  **Export/Import** - Backup and restore dashboard layouts as JSON

### Advanced Features
-  **Dark/Light Theme Toggle** - Seamless theme switching with persistence
-  **Responsive Design** - Optimized for desktop, tablet, and mobile devices
-  **Error Handling** - Comprehensive error states with retry mechanisms
-  **API Rate Limiting** - Built-in protection against API quota exhaustion
-  **Field Explorer** - Interactive JSON field selector for custom data display

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript 5.7 |
| **State Management** | Zustand (with persist middleware) |
| **Data Fetching** | TanStack Query (React Query) |
| **Styling** | Tailwind CSS 3.4 |
| **Drag & Drop** | @dnd-kit/core |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **HTTP Client** | Axios |

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0 or **yarn** >= 1.22.0
- **Git** (for cloning the repository)

---

## ⚡ Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/finboard-dashboard.git
cd finboard-dashboard
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_api_key_here
```

**Get API Keys:**
- [Alpha Vantage](https://www.alphavantage.co/support/#api-key) - Free tier: 500 calls/day
- [Finnhub](https://finnhub.io/register) - Free tier: 60 calls/minute
- [IndianAPI](https://www.indianapi.in/) - Check documentation for limits

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
npm run build
npm start
```

---

## 🎯 Usage Guide

### Adding a Widget

1. Click **"Add Widget"** button in the header
2. Enter widget name (e.g., "Bitcoin Price")
3. Paste API URL (e.g., `https://api.coinbase.com/v2/exchange-rates?currency=BTC`)
4. Click **"Test"** to validate API connection
5. Select fields to display from the response
6. Choose display mode (Card/Table/Chart)
7. Set refresh interval
8. Click **"Add Widget"**

### Managing Widgets

- **Reorder:** Hover over widget → Click grip icon → Drag to new position
- **Remove:** Hover over widget → Click trash icon → Confirm deletion
- **Refresh:** Click refresh icon on any widget for manual update

### Theme Switching

Click the moon/sun icon in the header to toggle between dark and light modes.

### Export/Import Configuration

- **Export:** Click download icon → Save JSON file
- **Import:** Click upload icon → Select saved JSON file
- **Clear:** Click trash icon → Confirm to reset dashboard

---

## 🔌 Supported APIs

### Pre-configured Examples

**Alpha Vantage:**
```
https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=YOUR_KEY
```

**Finnhub:**
```
https://finnhub.io/api/v1/quote?symbol=AAPL&token=YOUR_KEY
```

**IndianAPI:**
```
https://api.indianapi.in/finance/nse/stock?symbol=RELIANCE&apikey=YOUR_KEY
```

**Any JSON API:** The dashboard supports any public API that returns JSON responses.

---

## 🚢 Deployment

**Live Demo:** [https://finance-dashboard-groww-biswajit.vercel.app/](https://finance-dashboard-groww-biswajit.vercel.app/)

---

## 📝 API Rate Limits

| Provider | Free Tier Limit | Note |
|----------|----------------|------|
| Alpha Vantage | 500 calls/day, 5 calls/min | Built-in rate limiter |
| Finnhub | 60 calls/min | Real-time stock data |
| IndianAPI | Varies | Check documentation |

The dashboard includes built-in rate limiting to prevent exceeding API quotas.

---

</div>