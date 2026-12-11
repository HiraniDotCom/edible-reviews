import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

function getFirebaseAdminApp(): App {
    if (getApps().length > 0) {
        return getApps()[0]!;
    }

    // On Firebase App Hosting / Cloud Run, K_SERVICE is set automatically—use native credentials
    if (process.env.K_SERVICE) {
        return initializeApp();
    }

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(
        /^["']|["']$/g,
        "",
    ).replace(/\\n/g, "\n");

    if (projectId && clientEmail && privateKey) {
        return initializeApp({
            credential: cert({
                projectId,
                clientEmail,
                privateKey,
            }),
        });
    }

    return initializeApp();
}

export function getAdminDb() {
    return getFirestore(getFirebaseAdminApp());
}

export function getAdminAuth() {
    return getAuth(getFirebaseAdminApp());
}
