# Tourism Management System

A complete tourism package management application built with React, Vite, Tailwind CSS, Firebase Authentication, and Cloud Firestore.

The system provides separate customer and administrator workflows for managing tourism packages, bookings, enquiries, ticket issuance, and optional Google Drive brochure uploads.

## Live Application

**Firebase Hosting:**  
https://tourism-management-syste-b0eee.web.app

## GitHub Repository

https://github.com/sourav98765/Tourism-Management-System-React

---

## Technology Stack

- React.js
- Vite
- Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting
- Google Drive API
- Framer Motion
- Lucide React Icons

---

## Main Features

### Customer Features

- Create an account using email and password
- Sign in using Google
- Browse active tourism packages
- Search by package name or destination
- Filter packages by category
- View package details, including:
  - Destination
  - Price
  - Duration
  - Available seats
  - Rating
  - Itinerary
  - Google Drive brochure link
- Submit booking requests
- Submit package enquiries
- View booking status in real time
- View issued ticket codes
- View submitted enquiries and resolution status

### Administrator Features

- Role-protected administrator dashboard
- Dashboard statistics and KPI overview
- Create tourism packages
- Edit package information
- Activate or deactivate packages
- Delete packages
- Add starter packages to Firestore
- Upload brochures to Google Drive
- Manage customer bookings
- Manage customer enquiries
- Change booking status through:

```text
Pending → Confirmed → Ticket Issued → Completed
```

- Cancel bookings
- Resolve or reopen enquiries
- Automatically decrease available seats when a booking is confirmed
- Generate ticket codes for approved bookings

---

## Project Structure

```text
src/
├── components/
│   ├── admin/
│   ├── auth/
│   ├── common/
│   └── customer/
├── config/
├── context/
├── data/
├── hooks/
├── services/
├── utils/
├── App.jsx
├── index.css
└── main.jsx
```

Important project files:

```text
.env.example
.firebaserc
.gitignore
firebase.json
firestore.indexes.json
firestore.rules
package.json
package-lock.json
postcss.config.js
tailwind.config.js
vite.config.js
```

---

# Local Installation

## Requirements

Install the following software before running the project:

- Node.js
- npm
- Git
- Visual Studio Code or another code editor

Check the installations:

```bash
node --version
npm --version
git --version
```

On Windows PowerShell, use `npm.cmd` when PowerShell blocks `npm.ps1`:

```powershell
node --version
npm.cmd --version
git --version
```

---

## 1. Clone the Repository

```bash
git clone https://github.com/sourav98765/Tourism-Management-System-React.git
cd Tourism-Management-System-React
```

Windows PowerShell:

```powershell
Set-Location "$HOME\Downloads"

git clone https://github.com/sourav98765/Tourism-Management-System-React.git

Set-Location ".\Tourism-Management-System-React"
```

---

## 2. Install Dependencies

```bash
npm install
```

Windows PowerShell:

```powershell
npm.cmd install
```

---

## 3. Create the Environment File

Copy `.env.example` to `.env`.

Linux or macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item ".env.example" ".env"
```

Open the file:

```powershell
notepad .env
```

Add your Firebase Web App configuration:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id

VITE_GOOGLE_DRIVE_FOLDER_ID=
VITE_USE_FIREBASE_EMULATORS=false
```

Do not add quotation marks, commas, or spaces around `=`.

The `.env` file is ignored by Git and must not be uploaded to GitHub.

---

## 4. Start the Development Server

```bash
npm run dev
```

Windows PowerShell:

```powershell
npm.cmd run dev
```

Open the address displayed by Vite, normally:

```text
http://localhost:5173/
```

---

# Firebase Configuration

## 1. Create a Firebase Project

1. Open Firebase Console.
2. Create a new Firebase project.
3. Add a Web App.
4. Copy the Firebase Web App configuration.
5. Add the values to the local `.env` file.

The Firebase configuration is available from:

```text
Firebase Console
→ Project settings
→ General
→ Your apps
→ Web app
→ SDK setup and configuration
→ Config
```

---

## 2. Enable Authentication

Open:

```text
Firebase Console
→ Authentication
→ Sign-in method
```

Enable:

- Email/Password
- Google

Under:

```text
Authentication
→ Settings
→ Authorized domains
```

Add:

```text
localhost
```

Also add the Firebase Hosting domain or any other production domain used by the application.

---

## 3. Create Cloud Firestore

Open:

```text
Firebase Console
→ Firestore Database
→ Create database
```

The application uses these collections:

```text
users
packages
bookings
enquiries
```

You do not need to create the collections manually. Firestore creates them when the application writes its first documents.

---

## 4. Deploy Firestore Rules and Indexes

Install Firebase CLI:

```bash
npm install -g firebase-tools
```

Windows PowerShell:

```powershell
npm.cmd install --global firebase-tools
```

Sign in:

```bash
firebase login
```

Windows PowerShell:

```powershell
firebase.cmd login
```

Connect the local project:

```bash
firebase use --add
```

Windows PowerShell:

```powershell
firebase.cmd use --add
```

Deploy the included Firestore rules and indexes:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

Windows PowerShell:

```powershell
firebase.cmd deploy --only firestore:rules,firestore:indexes
```

The included Firestore rules provide:

- Public read access to tourism package listings
- Customer access only to their own bookings
- Customer access only to their own enquiries
- Administrator-only package management
- Administrator-only booking management
- Administrator-only enquiry management
- Protection against users assigning themselves the administrator role

---

# Create the First Administrator

When a user registers, the application creates a Firestore document at:

```text
users/{firebaseAuthUid}
```

The initial role is:

```text
customer
```

To create the first administrator:

1. Register and sign in to the application.
2. Open Firebase Console.
3. Go to:

```text
Firestore Database
→ Data
→ users
```

4. Open the correct user document.
5. Change:

```text
role: "customer"
```

to:

```text
role: "admin"
```

6. Save the document.
7. Sign out of the application.
8. Sign in again.

The Admin dashboard will then be available.

Do not create a client-side **Make me admin** button. The security rules intentionally prevent users from promoting themselves.

---

# Add Starter Packages

After becoming an administrator:

1. Open the Admin dashboard.
2. Open the Packages section.
3. Click:

```text
Seed starter packages
```

Run this action only once to avoid creating duplicate starter packages.

---

# Google Drive Brochure Uploads

Google Drive integration is optional. The core application can run without it.

## Configuration Steps

1. Open the Google Cloud project connected to Firebase.
2. Enable the Google Drive API.
3. Configure the OAuth consent screen.
4. Add this scope:

```text
https://www.googleapis.com/auth/drive.file
```

5. Add the local development origin:

```text
http://localhost:5173
```

6. Add the Firebase Hosting domain as a production origin.
7. Sign in to the application using Google.
8. Open:

```text
Admin
→ Packages
→ Connect Drive
```

The application:

- Uploads the selected brochure using Google Drive's multipart REST endpoint
- Creates an `anyone: reader` permission
- Saves the Drive file ID in Firestore
- Saves the public `webViewLink` in Firestore

## Optional Drive Folder

Create a Google Drive folder and put its folder ID in `.env`:

```env
VITE_GOOGLE_DRIVE_FOLDER_ID=your_google_drive_folder_id
```

The signed-in Google account must have permission to upload files to that folder.

## Token Expiration

The browser receives a short-lived Google OAuth access token.

When an upload reports an expired or invalid token, use **Connect Drive** again.

For a larger production system requiring background uploads or permanent refresh-token handling, move the Drive upload process to a secure backend or Firebase Cloud Function.

---

# Firestore Data Structure

## `users`

```text
uid
displayName
email
photoURL
role
createdAt
updatedAt
```

## `packages`

```text
name
destination
category
days
price
rating
seats
active
blurb
itinerary[]
brochureUrl
brochureFileId
createdAt
updatedAt
```

## `bookings`

```text
userId
packageId
packageSnapshot{}
name
email
travelers
date
status
code
createdAt
updatedAt
```

## `enquiries`

```text
userId
packageId
packageName
name
email
message
resolved
createdAt
updatedAt
```

---

# Production Build

Create a production build:

```bash
npm run build
```

Windows PowerShell:

```powershell
npm.cmd run build
```

Vite creates the production files inside:

```text
dist/
```

Preview the production build locally:

```bash
npm run preview
```

Windows PowerShell:

```powershell
npm.cmd run preview
```

---

# Deploy to Firebase Hosting

Make sure the project has been built:

```powershell
npm.cmd run build
```

Deploy the website:

```powershell
firebase.cmd deploy --only hosting
```

The included `firebase.json` rewrites application routes to:

```text
index.html
```

This allows the React single-page application to load correctly through Firebase Hosting.

---

# Run the Project on Another Computer

On another Windows computer:

```powershell
Set-Location "$HOME\Downloads"

git clone https://github.com/sourav98765/Tourism-Management-System-React.git

Set-Location ".\Tourism-Management-System-React"

npm.cmd install

Copy-Item ".env.example" ".env"

notepad .env

npm.cmd run dev
```

Add the same Firebase configuration to the new `.env` file.

The second computer will connect to the same Firebase project and use the same:

- Users
- Packages
- Bookings
- Enquiries
- Administrator accounts
- Ticket codes

---

# Update the GitHub Repository

Before making changes:

```bash
git pull origin main
```

After making changes:

```bash
git status
git add .
git commit -m "Describe the changes"
git push origin main
```

---

# Update the Live Website

After editing the source code:

```powershell
git pull origin main
npm.cmd install
npm.cmd run build
firebase.cmd deploy --only hosting
```

Then upload the source changes to GitHub:

```powershell
git add .
git commit -m "Describe the update"
git push origin main
```

---

# Files Excluded from GitHub

The following files and folders are intentionally excluded:

```text
.env
node_modules/
dist/
.firebase/
```

Never upload the real `.env` file or private credentials to GitHub.

The safe environment template is:

```text
.env.example
```

---

# Troubleshooting

## PowerShell Blocks `npm.ps1`

Use:

```powershell
npm.cmd install
npm.cmd run dev
```

Alternatively, allow locally created PowerShell scripts:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## Firebase Authentication Error

Confirm that:

- Email/Password authentication is enabled
- Google authentication is enabled
- `localhost` is listed as an authorized domain
- The production domain is listed as an authorized domain
- The `.env` values belong to the correct Firebase project

## Firestore Permission Error

Deploy the security rules again:

```powershell
firebase.cmd deploy --only firestore:rules,firestore:indexes
```

Also confirm that the administrator account has:

```text
role: "admin"
```

## Packages Do Not Appear

Open the Admin dashboard and run:

```text
Seed starter packages
```

Run it only once.

## Changes Are Not Visible on the Live Website

Rebuild and redeploy:

```powershell
npm.cmd run build
firebase.cmd deploy --only hosting
```

---

## License

This project is intended for educational, demonstration, and portfolio purposes.
