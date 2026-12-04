// ---------- Lilim Banwa: Google sign-in and shared records ---------- 
// Firebase handles both identity and the records data: Authentication for
// Google sign-in, Firestore for the records themselves. Every visitor's 
// Firestore access is enforced by the security rules on the server - this
// file only asks, the rules decide.

import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import {
    getAuth,  
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    onAuthStateChanged,
    signOut,
    reauthenticateWithPopup,
    deleteUser
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    getCountFromServer,
    serverTimestamp  
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB32UyowGNzSDA1Rlx7zoPKLQcR7_5vRaY",
    authDomain: "lilim-banwa.firebaseapp.com",
    projectId: "lilim-banwa",
    storageBucket: "lilim-banwa.firebasestorage.app",
    messagingSenderId: "1074115976696",
    appId: "1:1074115976696:web:87ef0d434ca21dc0724a0d"
};
// Safe in client code: restricted by Firebase's own key restrictions and by 
// the Firestore security rules, not by secrecy.

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);  
const googleProvider = new GoogleAuthProvider();

// Popups are unreliable on mobile browsers: they can be blocked outright, or
// (the error actually seen in testing) mobile Chrome's storage partitioning
// loses the pending-sign-in state that lives in sessionStorage, so the popup
// comes back with "missing initial state". A full-page redirect sidesteps
// both, at the cost of a page reload instead of a popup.
const isMobileBrowser = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

// After a redirect sign-in, the browser comes back here on a fresh load;
// onAuthStateChanged (below) already repaints the nav for the signed-in
// user, this just adds the same "Welcome" dialog a popup sign-in shows.
getRedirectResult(auth).then(result => {
    if (result && result.user) showWelcome(result.user);
}).catch(error => {
    console.error('Sign-in (redirect) failed', error);
    alert('Sign-in did not work. Please try again.');
});

/* ---------- elements ---------- */
const navSignInBtn  = document.getElementById('navSignInBtn');
const navUserChip   = document.getElementById('navUserChip'); 
const navAccountMenu = document.getElementById('navAccountMenu');
const navSignOutBtn = document.getElementById('navSignOutBtn');
const navDeleteAccountBtn = document.getElementById('navDeleteAccountBtn');
const navAuth       = document.getElementById('navAuth');
const navUserAvatar = document.getElementById('navUserAvatar');
const navUserName   = document.getElementById('navUserName');
const navUserEmail  = document.getElementById('navUserEmail');
const actionConfirmDialog = document.getElementById('actionConfirmDialog');
const actionConfirmTitle = document.getElementById('actionConfirmTitle');
const actionConfirmMessage = document.getElementById('actionConfirmMessage');
const actionConfirmAccept = document.getElementById('actionConfirmAccept');
const welcomeDialog = document.getElementById('welcomeDialog');
const welcomeTitle = document.getElementById('welcomeTitle');
const heroSignInBtn = document.getElementById('heroSignInBtn');
const joinBtn       = document.getElementById('joinBtn');
const joinNote      = document.getElementById('joinNote');

const myProfilesHead = document.getElementById('myProfilesHead');
const myProfileList  = document.getElementById('myProfileList');
const MAX_RECORDS = 4;

let currentUser = null;

function requestConfirmation({ title, message, confirmLabel, danger = false }) {
    if (!actionConfirmDialog || !actionConfirmTitle || !actionConfirmMessage || !actionConfirmAccept) {
        console.error('The confirmation dialog is unavailable.');
        alert('Could not open the confirmation. No changes were made.');
        return Promise.resolve(false);
    }

    actionConfirmTitle.textContent = title;
    actionConfirmMessage.textContent = message;
    actionConfirmAccept.textContent = confirmLabel;
    actionConfirmAccept.classList.toggle('is-danger', danger);
    actionConfirmDialog.returnValue = 'cancel';

    return new Promise(resolve => {
        actionConfirmDialog.addEventListener('close', () => {
            resolve(actionConfirmDialog.returnValue === 'confirm');
        }, { once: true });
        actionConfirmDialog.showModal();
    });
}

if (actionConfirmDialog) {
    actionConfirmDialog.addEventListener('click', event => {
        if (event.target === actionConfirmDialog) actionConfirmDialog.close('cancel');
    });
}

if (welcomeDialog) {
    welcomeDialog.addEventListener('click', event => {
        if (event.target === welcomeDialog) welcomeDialog.close();
    });
}

function showWelcome(user) {
    if (!welcomeDialog || !welcomeTitle) {
        console.error('The sign-in welcome dialog is unavailable.');
        return;
    }

    if (welcomeDialog.open) return;

    const name = user.displayName || (user.email ? user.email.split('@')[0] : 'there');
    welcomeTitle.textContent = `Welcome, ${name}!`;
    try {
        welcomeDialog.showModal();
    } catch (error) {
        console.error('Unable to show the sign-in welcome dialog.', error);
    }
}

function googleIcon(size) {
    return '<svg viewBox="0 0 48 48" width="' + size + '" height="' + size + '" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6 29.6 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.2-5.1l-6.5-5.5C29.6 35 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.7l6.5 5.5C41.3 36 44 30.5 44 24c0-1.3-.1-2.7-.4-3.5z"/></svg>';
}
function treeIcon(size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>';
}

/* ---------- Google sign-in: buttons open the Google popup directly ---------- */  
async function startSignIn(button) {
    if (button) button.disabled = true;
    const restoreButton = () => {
        if (button) button.disabled = false;
    };
    // Restore the button when the user returns from closing the Google popup,
    // even if the popup promise does not settle promptly in their browser.
    window.addEventListener('focus', restoreButton, { once: true });
    try {
        if (isMobileBrowser) {
            // Navigates away to Google and back - no code after this line
            // runs until the browser returns with getRedirectResult() above.
            await signInWithRedirect(auth, googleProvider);
            return;
        }
        const credential = await signInWithPopup(auth, googleProvider);
        showWelcome(credential.user);
    } catch (error) {
        if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
            console.error('Sign-in failed', error);
            alert('Sign-in did not work. Please try again.');
        }
    } finally {
        window.removeEventListener('focus', restoreButton);
        restoreButton();
    }
}

// Signed out: these open Google sign-in. Signed in: they become "My Profile"
// and scroll down to your own record form instead of just vanishing. 
function goToMyRecord() {
    const target = document.getElementById('myProfilesHead') || document.getElementById('profiles');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function handleCtaClick(btn) {
    if (currentUser) goToMyRecord();
    else startSignIn(btn);
}

if (navSignInBtn) navSignInBtn.addEventListener('click', () => startSignIn(navSignInBtn));
[heroSignInBtn, joinBtn].forEach(btn => {
    if (btn) btn.addEventListener('click', () => handleCtaClick(btn));
});

function closeAccountMenu() {
    if (navAccountMenu) navAccountMenu.hidden = true;
    if (navUserChip) navUserChip.setAttribute('aria-expanded', 'false');
}

if (navUserChip && navAccountMenu) {
    navUserChip.addEventListener('click', () => {
        const isOpen = !navAccountMenu.hidden;
        navAccountMenu.hidden = isOpen;
        navUserChip.setAttribute('aria-expanded', String(!isOpen));
    });
    document.addEventListener('click', event => {
        if (navAuth && !navAuth.contains(event.target)) closeAccountMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !navAccountMenu.hidden) {
            closeAccountMenu();
            navUserChip.focus();
        }
    });
}

if (navSignOutBtn) {
    navSignOutBtn.addEventListener('click', async () => {
        closeAccountMenu();
        if (!await requestConfirmation({
            title: 'Sign out?',
            message: 'You can sign back in whenever you want to manage your tree records.',
            confirmLabel: 'Sign out'
        })) return;
        try { await signOut(auth); }
        catch (error) {
            console.error('Sign-out failed', error);
            alert('Sign-out did not work. Please try again.');
        }
    });
}

if (navDeleteAccountBtn) {
    navDeleteAccountBtn.addEventListener('click', async () => {
        const user = currentUser;
        if (!user || !await requestConfirmation({
            title: 'Delete your account?',
            message: 'This permanently deletes your Lilim Banwa account and all your tree records. This cannot be undone. Your Google account will not be affected.',
            confirmLabel: 'Delete account',
            danger: true
        })) return;

        closeAccountMenu();
        navDeleteAccountBtn.disabled = true;
        if (navUserChip) navUserChip.disabled = true;

        let deletionStage = 'verification';
        try {
            await reauthenticateWithPopup(user, googleProvider);

            deletionStage = 'record lookup';
            const userRecords = await getDocs(query(recordsRef, where('userId', '==', user.uid)));
            deletionStage = 'record deletion';
            for (const record of userRecords.docs) {
                await deleteDoc(record.ref);
            }

            deletionStage = 'account';
            await deleteUser(user);
            deletionStage = 'sign out';
            await signOut(auth);
        } catch (error) {
            console.error('Account deletion failed', error);
            if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
                alert('Account deletion was cancelled. No records were deleted.');
            } else if (deletionStage === 'record lookup') {
                alert('Could not load your records. Your account was not deleted, and no records were deleted. Please try again.');
            } else if (deletionStage === 'record deletion') {
                alert('Could not remove all your records. Your account was not deleted; some records may already have been removed. Please try again.');
            } else if (deletionStage === 'sign out') {
                alert('Your account and records were deleted, but the sign-in session could not be cleared automatically. Please refresh the page.');
            } else if (deletionStage === 'account') {
                alert('Your records were removed, but your account could not be deleted. Please try again.');
            } else {
                alert('Could not verify your account, so nothing was deleted. Please try again.');
            }
        } finally {
            navDeleteAccountBtn.disabled = false;
            if (navUserChip) navUserChip.disabled = false;
        }
    });
}

/* ---------- reflect who is signed in ---------- */
let lastUserId = undefined;

function paintAuth(user) {
    const id = user ? user.uid : null;
    const sameAsBefore = id === lastUserId;
    lastUserId = id;
    currentUser = user;

    const signedIn = Boolean(user);
    const name = (user && (user.displayName || (user.email ? user.email.split('@')[0] : null))) || 'You';

    if (navSignInBtn)  navSignInBtn.hidden  = signedIn;
    if (navUserChip)   navUserChip.hidden   = !signedIn;
    if (!signedIn) closeAccountMenu();
    if (heroSignInBtn) {
        heroSignInBtn.innerHTML = signedIn 
            ? treeIcon(15) + '<span>My Profile</span>'
            : googleIcon(15) + '<span>Sign in</span>';
    }
    if (joinBtn) {
        joinBtn.innerHTML = signedIn
            ? treeIcon(16) + '<span>My Profile</span>'  
            : googleIcon(16) + '<span>Start your own record</span>';
    }

    if (signedIn) {
        if (navUserName) navUserName.textContent = name;
        if (navUserEmail) navUserEmail.textContent = user.email || 'Email unavailable';
        if (navUserAvatar) {
            if (user.photoURL) { navUserAvatar.src = user.photoURL; navUserAvatar.hidden = false; }
            else navUserAvatar.hidden = true;
        }
    } else if (navUserEmail) {
        navUserEmail.textContent = '';
    }
    if (joinNote) {
        joinNote.textContent = signedIn
            ? 'You are signed in as ' + name + '. Manage your tree profiles below.'
            : 'Free, and it takes one tap with your Google account.';  
    }
    if (!sameAsBefore) renderMyProfiles();
}

onAuthStateChanged(auth, paintAuth);

/* ---------- your profile: up to 4 of the signed-in user's own tree
   records, shown as small cards; "+" adds another while under the cap ---------- */
function escapeHtml(value) {
    const d = document.createElement('div');
    d.textContent = value == null ? '' : value;
    return d.innerHTML;
}

const recordsRef = collection(db, 'records');
const addIcon = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function animateMemberCount(output, total) {
    if (!total || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        output.textContent = String(total);
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            const duration = 900;
            const begin = performance.now();
            const ease = t => 1 - Math.pow(1 - t, 3);
            function tick(now) {
                const progress = Math.min((now - begin) / duration, 1);
                output.textContent = String(Math.round(total * ease(progress)));
                if (progress < 1) requestAnimationFrame(tick);
                else output.textContent = String(total);
            }
            requestAnimationFrame(tick);
        });
    }, { threshold: 0.5 });
    observer.observe(output);
}

async function loadMemberCount() {
    const output = document.getElementById('memberCount');
    if (!output) return;
    try {
        const snapshot = await getCountFromServer(query(recordsRef, where('published', '==', true)));
        const creatorDocumentaries = document.querySelectorAll(
            '#profiles > .profile-list:not(.profile-list-sm) > .pcard'
        ).length;
        animateMemberCount(output, snapshot.data().count + creatorDocumentaries);
    } catch (error) {
        console.error('Could not load the documentary count', error);
        output.textContent = '—';
    }
}

loadMemberCount();
window.addEventListener('pageshow', event => {
    if (event.persisted) loadMemberCount();
});

let myProfilesLoading = false;
let myProfileCreating = false;
async function renderMyProfiles() {
    if (!myProfileList || !myProfilesHead) return;
    if (!currentUser) {
        myProfilesHead.hidden = true;
        myProfileList.hidden = true;
        myProfileList.replaceChildren();
        return;
    }
    if (myProfilesLoading) return;
    myProfilesLoading = true;

    // Show the row as soon as we know someone is signed in, independent of
    // whether the query below succeeds -- otherwise a query error (missing
    // index, rules) leaves this silently invisible with no sign anything
    // is wrong.
    myProfilesHead.hidden = false;
    myProfileList.hidden = false;

    try {
        const snap = await getDocs(query(recordsRef, where('userId', '==', currentUser.uid), orderBy('createdAt', 'asc'), limit(MAX_RECORDS)));
        const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));

        const name = currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'You');
        const email = currentUser.email || '';
        const avatar = currentUser.photoURL || 'img/prfleaf.png';

        const frag = document.createDocumentFragment();
        rows.forEach(row => {
            // Each card shows the photo from that specific tree's own
            // documentation, when it has one -- falling back to a generic
            // forest photo (not the user's tiny avatar) for a record with
            // no photo uploaded yet.
            const cardPhoto = row.photoUrl || 'img/temp1-optimized.jpg';
            const card = document.createElement('a');
            card.className = 'pcard pcard-sm tilt';
            card.href = 'shared/record.html?id=' + encodeURIComponent(row.id);
            card.innerHTML =
                '<div class="pcard-banner-sm" style="background-image:url(\'' + escapeHtml(cardPhoto) + '\')" role="img" aria-label="' + escapeHtml(row.treeName || name) + '"></div>' +
                '<h2>' + escapeHtml(row.treeName || name) + '</h2>' +
                '<span class="pcard-btn">View</span>';
            frag.appendChild(card);
        });

        // Always show MAX_RECORDS slots total: real record cards first,
        // then one "+" tile per remaining empty slot.
        for (let i = rows.length; i < MAX_RECORDS; i++) {
            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'pcard-add';
            addBtn.setAttribute('aria-label', 'Add another tree profile');
            addBtn.innerHTML = addIcon;
            addBtn.addEventListener('click', () => addMyProfile(addBtn));
            frag.appendChild(addBtn);
        }

        myProfileList.replaceChildren(frag);
    } catch (error) {
        console.error('Could not load your profiles', error);
        // Fall back to 4 empty add-tiles so sign-in still shows *something*
        // actionable instead of a blank gap under the heading.
        const frag = document.createDocumentFragment();
        for (let i = 0; i < MAX_RECORDS; i++) {
            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'pcard-add';
            addBtn.setAttribute('aria-label', 'Add another tree profile');
            addBtn.innerHTML = addIcon;
            addBtn.addEventListener('click', () => addMyProfile(addBtn));
            frag.appendChild(addBtn);
        }
        myProfileList.replaceChildren(frag);
    } finally {
        myProfilesLoading = false;
    }
}

async function addMyProfile(button) {
    if (!currentUser || myProfileCreating) return;
    myProfileCreating = true;
    button.disabled = true;
    try {
        let existingRecords;
        try {
            existingRecords = await getDocs(query(
                recordsRef,
                where('userId', '==', currentUser.uid),
                limit(MAX_RECORDS)
            ));
        } catch (error) {
            console.error('Could not verify your documentary record limit', error);
            alert('Could not check your existing documentary records. No new record was added. Please try again.');
            return;
        }

        if (existingRecords.size >= MAX_RECORDS) {
            alert('You can have up to ' + MAX_RECORDS + ' documentary records.');
            await renderMyProfiles();
            return;
        }

        const ref = await addDoc(recordsRef, {
            userId: currentUser.uid,
            authorName: currentUser.displayName || '',
            authorEmail: currentUser.email || '',
            authorPhotoUrl: currentUser.photoURL || '',
            treeName: '',
            scienceNote: '',
            myTreeNote: '',
            impactNote: '',
            progress: [],
            published: false,
            createdAt: serverTimestamp()
        });
        window.location.href = 'shared/record.html?id=' + encodeURIComponent(ref.id);
    } catch (error) {
        console.error('Could not create a new profile', error);
        alert('Could not create a new profile. Please try again.');
    } finally {
        myProfileCreating = false;
        if (button.isConnected) button.disabled = false;
    }
}
