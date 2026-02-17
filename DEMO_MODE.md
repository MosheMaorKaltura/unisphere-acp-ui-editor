# 🎮 Demo Mode - View UI Without Kaltura Credentials

## Quick Start (No Credentials Needed!)

### Option 1: Use Demo Mode Environment Variable

```bash
# Create .env file with demo mode enabled
cat > .env << 'EOF'
VITE_API_URL=https://www.kaltura.com
VITE_PARTNER_ID=demo
VITE_ADMIN_SECRET=demo
VITE_DEMO_MODE=true
EOF

# Start the app
npm run dev

# Open http://localhost:3000
# Login with ANY credentials (e.g., partner: "demo", secret: "demo")
```

### Option 2: Use Real Credentials

```bash
# Edit .env with your actual Kaltura credentials
nano .env

# Start the app
npm run dev
```

---

## 🎨 What You'll See in Demo Mode

### Mock Data Includes:
1. **Default Access Control** - Default profile (cannot be deleted)
2. **Premium Content Access** - Requires premium subscription
3. **Geographic Restriction - US Only** - Country-based access
4. **Corporate Network Access** - IP-based restrictions
5. **Scheduled Content** - Time-based availability

### Features in Demo Mode:
- ✅ View all profiles
- ✅ View profile details
- ✅ Create new profiles (saved in memory only)
- ✅ Edit profiles (changes in memory only)
- ✅ Delete profiles (except default)
- ✅ All form validations work
- ⚠️ Changes don't persist (refresh = reset)

---

## 📸 Screenshots You'll See

### 1. Login Page
```
┌─────────────────────────────────────┐
│  Kaltura Access Control Manager     │
│  Sign in with your Kaltura admin    │
│  credentials                        │
│                                     │
│  Partner ID: [_______________]      │
│  Admin Secret: [_______________]    │
│                                     │
│  [        Sign in        ]          │
└─────────────────────────────────────┘
```

### 2. Profiles List
```
┌────────────────────────────────────────────────────────┐
│ Access Control Profiles      [Create New Profile]      │
├────────────────────────────────────────────────────────┤
│ Name                  | System Name  | Status | Actions│
│ Default Access Control| default_...  | Default| View   │
│ Premium Content...    | premium_...  | Active | Edit   │
│ Geographic...         | us_only_...  | Active | Delete │
└────────────────────────────────────────────────────────┘
```

### 3. Create Profile Form
```
┌─────────────────────────────────────┐
│ Create Access Control Profile       │
├─────────────────────────────────────┤
│ Name *                              │
│ [________________________]          │
│                                     │
│ System Name                         │
│ [________________________]          │
│                                     │
│ Description                         │
│ [________________________]          │
│ [________________________]          │
│                                     │
│ ☐ Set as Default Profile            │
│                                     │
│ [Cancel]  [Create Profile]          │
└─────────────────────────────────────┘
```

---

## 🔄 Switching Between Modes

### To Enable Demo Mode:
```bash
# Add to .env
echo "VITE_DEMO_MODE=true" >> .env

# Restart server
npm run dev
```

### To Disable Demo Mode (Use Real API):
```bash
# Remove or set to false in .env
VITE_DEMO_MODE=false

# Add real credentials
VITE_PARTNER_ID=your_real_partner_id
VITE_ADMIN_SECRET=your_real_admin_secret

# Restart server
npm run dev
```

---

## 🎯 Best Way to View the UI

### Just Want to See It?
```bash
# 1. Quick setup
npm install
echo "VITE_DEMO_MODE=true" > .env

# 2. Start
npm run dev

# 3. Open browser
# http://localhost:3000

# 4. Login with anything
# Partner: demo
# Secret: demo
```

### Want to Test Real API?
```bash
# 1. Setup
npm install

# 2. Configure with real credentials
cp .env.example .env
nano .env  # Add your real credentials

# 3. Start
npm run dev

# 4. Login with real credentials
```

---

## 💡 Pro Tip

Open browser DevTools (F12) to see:
- Network calls (in demo mode, these are mocked)
- React components structure
- Form validation in real-time
- State changes

---

Ready to view the UI? Just run:

```bash
npm install && npm run dev
```

Then open **http://localhost:3000** in your browser! 🚀
