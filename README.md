# Tourism Management System

A complete React + Vite rebuild of the supplied vanilla JavaScript tourism application.

## Technology stack

- React.js
- Vite
- Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- Google Drive API integration
- Framer Motion
- Lucide React Icons

## Included functionality

### Customer

- Browse active tourism packages
- Search by package or destination
- Filter by category
- View price, seats, itinerary, rating, and Drive brochure
- Register or sign in using email/password
- Sign in with Google
- Submit booking requests
- Submit package enquiries
- View live booking status and issued ticket code
- View submitted enquiries and resolution status

### Admin

- Role-protected dashboard
- KPI overview
- Create, edit, activate, deactivate, and delete packages
- Seed the original starter packages into Firestore
- Upload brochures to Google Drive and store public links in Firestore
- Advance bookings through Pending → Confirmed → Ticket Issued → Completed
- Decrease package seats transactionally when a booking is confirmed
- Cancel bookings
- Resolve or reopen enquiries

## 1. Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, copy the environment file with:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

## 2. Create the Firebase project

1. Open Firebase Console and create a project.
2. Add a Web App to the project.
3. Copy the Firebase web configuration values into `.env`.
4. In **Authentication → Sign-in method**, enable:
   - Email/Password
   - Google
5. Create a Cloud Firestore database.
6. Add `localhost` and your production domain to **Authentication → Settings → Authorized domains**.

## 3. Deploy Firestore security rules

Install the Firebase CLI and authenticate:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes
```

The included rules provide:

- Public read access to package listings
- Customer access only to their own bookings and enquiries
- Admin-only package management and booking/enquiry updates
- Protection against clients assigning themselves the admin role

## 4. Create the first administrator

The app automatically creates a customer profile at:

```text
users/{firebaseAuthUid}
```

After signing in once, open Firestore Console and change that user's document:

```json
{
  "role": "admin"
}
```

Sign out and sign back in. The Admin dashboard will then be available.

Do not add a client-side “make me admin” button. The security rules intentionally block self-promotion.

## 5. Enable Google Drive brochure uploads

1. Open the Google Cloud project connected to Firebase.
2. Enable **Google Drive API**.
3. Configure the OAuth consent screen.
4. Add the scope:

```text
https://www.googleapis.com/auth/drive.file
```

5. Add your development and production origins to the OAuth client configuration.
6. Sign in with Google, open Admin → Packages, and choose **Connect Drive**.

The app uploads the selected brochure using Drive's multipart REST endpoint, creates an `anyone: reader` permission, and stores `webViewLink` and the Drive file ID in the package document.

Optional: create a Drive folder and put its ID in:

```env
VITE_GOOGLE_DRIVE_FOLDER_ID=your_folder_id
```

The signed-in Google account must have permission to add files to that folder.

## 6. Firestore collections

### `users`

```text
uid, displayName, email, photoURL, role, createdAt, updatedAt
```

### `packages`

```text
name, destination, category, days, price, rating, seats, active,
blurb, itinerary[], brochureUrl, brochureFileId, createdAt, updatedAt
```

### `bookings`

```text
userId, packageId, packageSnapshot{}, name, email, travelers, date,
status, code, createdAt, updatedAt
```

### `enquiries`

```text
userId, packageId, packageName, name, email, message,
resolved, createdAt, updatedAt
```

## 7. Production build and Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

Vite outputs the application to `dist/`. The included `firebase.json` rewrites all routes to `index.html`.

## Important Google Drive note

The browser receives a short-lived Google OAuth access token. If an upload reports an expired or invalid token, use **Connect Drive** again. For a larger production system requiring background uploads or permanent refresh-token handling, move the Drive upload flow to a trusted backend or Cloud Function.
