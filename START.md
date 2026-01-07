# How to Start the Hospital Management System

## Step 1: Start the Backend Server

Open a terminal in the project root directory and run:

```bash
npm start
```

Or if you want to use nodemon for auto-restart:

```bash
npm run dev
```

The server should start on `http://localhost:5000`

## Step 2: Start the Frontend

Open a **NEW** terminal window and run:

```bash
cd client
npm start
```

The frontend should start on `http://localhost:3000`

## Troubleshooting

### If you see "Cannot find module" errors:

1. Install backend dependencies:
   ```bash
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or install all at once:
   ```bash
   npm run install-all
   ```

### If port 5000 is already in use:

Change the PORT in `server/index.js` or set environment variable:
```bash
$env:PORT=5001
npm start
```

### If port 3000 is already in use:

React will automatically ask to use a different port, or you can set it:
```bash
$env:PORT=3001
cd client
npm start
```

## Verify Installation

1. Backend should show: `Server running on port 5000`
2. Frontend should open automatically in your browser
3. You should see the Hospital Management System dashboard


