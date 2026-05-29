# CPR | Health Hub

A modern clinic visit logging system for the Universidad de Dagupan, built with Next.js, Firebase, and ShadCN UI.

## 🚀 Deployment to GitHub

Follow these steps to put your project on GitHub:

1. **Create a new repository** on [GitHub](https://github.com/new). Do not initialize it with a README or License.
2. **Open your terminal** in the project root directory.
3. **Initialize Git & Push**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: CPR Health Hub"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

## 💻 Local Setup (New System)

To run this project on a different machine, follow these steps:

### 1. Prerequisites
- **Node.js**: Version 18.17 or later.
- **npm**: Installed with Node.js.
- **Firebase Project**: You must have a project created in the [Firebase Console](https://console.firebase.google.com/).

### 2. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Firebase Configuration
The project uses the configuration found in `src/firebase/config.ts`. 
- If you are using a new Firebase project, go to **Project Settings** in the Firebase Console.
- Scroll down to "Your apps", select the Web app (or create one), and copy the `firebaseConfig` object.
- Update `src/firebase/config.ts` with your new values.

### 5. Setup Firestore
1. In the Firebase Console, go to **Firestore Database** and click **Create database**.
2. Deploy the rules found in `firestore.rules` via the Firebase Console "Rules" tab.
3. Ensure the indexes match your query needs (Next.js console will provide links to create missing indexes if needed).

### 6. Authentication
1. In the Firebase Console, go to **Authentication**.
2. Enable **Email/Password** and **Anonymous** providers in the "Sign-in method" tab.

### 7. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:9002](http://localhost:9002) (or the port specified in your terminal) to see the result.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database/Auth**: Firebase (Firestore & Auth)
- **Styling**: Tailwind CSS & ShadCN UI
- **AI Triage**: Google Genkit (Gemini 2.5 Flash)