import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import {
    getFirestore, doc, getDoc, updateDoc, deleteDoc,
    collection, query, where, limit, getDocs
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB32UyowGNzSDA1Rlx7zoPKLQcR7_5vRaY",
    authDomain: "lilim-banwa.firebaseapp.com",
    projectId: "lilim-banwa",
    storageBucket: "lilim-banwa.firebasestorage.app",
    messagingSenderId: "1074115976696",
    appId: "1:1074115976696:web:87ef0d434ca21dc0724a0d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* ---------- sidebar: mobile menu only — this is one continuous scrolling
   page, so the nav links are plain anchors to jump between sections, not
   tabs that swap hidden panes ---------- */
const sidebar = document.getElementById('pSidebar');
const navToggle = document.querySelector('.ps-toggle');

navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
    sidebar.classList.toggle('menu-open', !isOpen);
});
document.getElementById('psMenu').addEventListener('click', event => {
    if (event.target.closest('.ps-tab, a')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open navigation menu');
        sidebar.classList.remove('menu-open');
    }
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open navigation menu');
        sidebar.classList.remove('menu-open');
    }
});

/* ---------- load the record ---------- */
const params = new URLSearchParams(window.location.search);
const recordId = params.get('id');
const returnToMembers = params.get('from') === 'members';

const statusEl = document.getElementById('rStatus');
const contentEl = document.getElementById('rContent');

const fTreeName = document.getElementById('fTreeName');
const fLocation = document.getElementById('fLocation');
const fPhotoInput = document.getElementById('fPhotoInput');
const fPhotoPreview = document.getElementById('fPhotoPreview');
const fPhotoEmpty = document.getElementById('fPhotoEmpty');
const fPhotoBtn = document.getElementById('fPhotoBtn');
const fPhotoSaveBtn = document.getElementById('fPhotoSaveBtn');
const fPhotoRemoveBtn = document.getElementById('fPhotoRemoveBtn');
const fPhotoStatus = document.getElementById('fPhotoStatus');
const fMyTreeNote = document.getElementById('fMyTreeNote');
const fImpactNote = document.getElementById('fImpactNote');
const fStoryNote = document.getElementById('fStoryNote');
const rAvatarImg = document.getElementById('rAvatarImg');
const rAvatarInitial = document.getElementById('rAvatarInitial');
const rProfileName = document.getElementById('rProfileName');
const rProfileEmail = document.getElementById('rProfileEmail');
const psPlants = document.getElementById('psPlants');
const psPlantsList = document.getElementById('psPlantsList');
const mtTreeTitle = document.getElementById('mtTreeTitle');
const rTreeTitle = document.getElementById('rTreeTitle');
const sumTreeName = document.getElementById('sumTreeName');
const sumLocation = document.getElementById('sumLocation');
const sumStarted = document.getElementById('sumStarted');

const rDangerZone = document.getElementById('rDangerZone');
const rDeleteBtn = document.getElementById('rDeleteBtn');
const rDeleteStatus = document.getElementById('rDeleteStatus');
const rPublishControl = document.getElementById('rPublishControl');
const rPublishDescription = document.getElementById('rPublishDescription');
const rPublishBtn = document.getElementById('rPublishBtn');
const rPublishStatus = document.getElementById('rPublishStatus');

const progressForm = document.getElementById('progressForm');
const fProgressDate = document.getElementById('fProgressDate');
const fProgressNote = document.getElementById('fProgressNote');
const progressList = document.getElementById('progressList');
const progressEmpty = document.getElementById('progressEmpty');

const recordsRef = collection(db, 'records');

let recordRef = null;
let recordData = null;
let isOwner = false;
let photoValue = null;

function resizeToDataURL(file, maxDim) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(url);
            let { width, height } = img;
            if (width > height && width > maxDim) {
                height = Math.round(height * (maxDim / width));
                width = maxDim;
            } else if (height > maxDim) {
                width = Math.round(width * (maxDim / height));
                height = maxDim;
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read image')); };
        img.src = url;
    });
}

function showPhoto(value) {
    photoValue = value || null;
    if (photoValue) {
        fPhotoPreview.src = photoValue;
        fPhotoPreview.hidden = false;
        fPhotoEmpty.hidden = true;
        fPhotoRemoveBtn.hidden = !isOwner;
    } else {
        fPhotoPreview.hidden = true;
        fPhotoPreview.src = '';
        fPhotoEmpty.hidden = false;
        fPhotoRemoveBtn.hidden = true;
    }
}

fPhotoBtn.addEventListener('click', () => fPhotoInput.click());

fPhotoInput.addEventListener('change', async () => {
    const file = fPhotoInput.files && fPhotoInput.files[0];
    fPhotoInput.value = '';
    if (!file) return;
    fPhotoBtn.disabled = true;
    fPhotoStatus.className = 'r-photo-status';
    fPhotoStatus.textContent = 'Processing photo\u2026';
    try {
        const dataUrl = await resizeToDataURL(file, 900);
        showPhoto(dataUrl);
        fPhotoStatus.textContent = 'Photo ready \u2014 click Save photo';
    } catch (error) {
        console.error('Could not use that photo', error);
        fPhotoStatus.className = 'r-photo-status is-error';
        fPhotoStatus.textContent = 'Could not use that photo. Try a different file.';
    } finally {
        fPhotoBtn.disabled = false;
    }
});

fPhotoRemoveBtn.addEventListener('click', () => {
    showPhoto(null);
    fPhotoStatus.textContent = '';
});

function renderProfileHeader(data, ownerUser) {
    const name = (ownerUser && ownerUser.displayName) || data.authorName ||
        (ownerUser && ownerUser.email ? ownerUser.email.split('@')[0] : 'Tree owner');
    rProfileName.textContent = name;
    rProfileEmail.textContent = (ownerUser && ownerUser.email) || data.authorEmail || '';
    const photoURL = (ownerUser && ownerUser.photoURL) || data.authorPhotoUrl;
    if (photoURL) {
        rAvatarImg.src = photoURL;
        rAvatarImg.hidden = false;
        rAvatarInitial.hidden = true;
        rAvatarImg.onerror = () => {
            if (ownerUser && ownerUser.photoURL && rAvatarImg.src !== ownerUser.photoURL) {
                rAvatarImg.src = ownerUser.photoURL;
                return;
            }
            rAvatarImg.hidden = true;
            rAvatarInitial.textContent = name.charAt(0).toUpperCase();
            rAvatarInitial.hidden = false;
        };
    } else {
        rAvatarImg.onerror = null;
        rAvatarInitial.textContent = name.charAt(0).toUpperCase();
        rAvatarInitial.hidden = false;
        rAvatarImg.hidden = true;
    }
}

async function renderMyPlants(ownerId) {
    try {
        const filters = [where('userId', '==', ownerId)];
        if (!isOwner) filters.push(where('published', '==', true));
        const snap = await getDocs(query(recordsRef, ...filters, limit(4)));
        if (snap.empty) { psPlants.hidden = true; return; }
        const frag = document.createDocumentFragment();
        const plantDocs = snap.docs.sort((a, b) => {
            const aTime = a.data().createdAt && a.data().createdAt.toMillis
                ? a.data().createdAt.toMillis()
                : 0;
            const bTime = b.data().createdAt && b.data().createdAt.toMillis
                ? b.data().createdAt.toMillis()
                : 0;
            return aTime - bTime;
        });
        plantDocs.forEach(docSnap => {
            const d = docSnap.data();
            const isCurrent = docSnap.id === recordId;
            const a = document.createElement('a');
            a.className = 'ps-plant-link' + (isCurrent ? ' is-current' : '');
            a.href = 'record.html?id=' + encodeURIComponent(docSnap.id) + (returnToMembers ? '&from=members' : '');
            if (isCurrent) a.setAttribute('aria-current', 'page');
            a.textContent = d.treeName || 'Untitled tree';
            frag.appendChild(a);
        });
        psPlantsList.replaceChildren(frag);
        psPlants.hidden = false;
    } catch (error) {
        console.error('Could not load your plants list', error);
        psPlants.hidden = true;
    }
}

function escapeHtml(value) {
    const d = document.createElement('div');
    d.textContent = value == null ? '' : value;
    return d.innerHTML;
}

function renderProgress(entries) {
    const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
    if (!sorted.length) {
        progressEmpty.hidden = false;
        progressList.replaceChildren();
        return;
    }
    progressEmpty.hidden = true;
    const frag = document.createDocumentFragment();
    sorted.forEach((entry, index) => {
        const isLatest = index === 0;
        const li = document.createElement('li');
        li.className = 'r-progress-item' + (isLatest ? ' is-latest' : '');
        li.innerHTML =
            '<span class="r-progress-dot"></span>' +
            '<div class="r-progress-body">' +
                '<div class="r-progress-head">' +
                    '<span class="r-progress-date">' + escapeHtml(entry.date) + '</span>' +
                    (isLatest ? '<span class="r-progress-badge">Latest</span>' : '') +
                '</div>' +
                '<span class="r-progress-note">' + escapeHtml(entry.note) + '</span>' +
            '</div>';
        frag.appendChild(li);
    });
    progressList.replaceChildren(frag);
}

function setReadOnly() {
    [fTreeName, fLocation, fMyTreeNote, fImpactNote, fStoryNote].forEach(el => { el.disabled = true; });
    fPhotoBtn.hidden = true;
    fPhotoSaveBtn.hidden = true;
    fPhotoRemoveBtn.hidden = true;
    document.querySelectorAll('.r-save').forEach(btn => { btn.hidden = true; });
    rPublishControl.hidden = true;
    progressForm.hidden = true;
}

function renderPublishControl() {
    const isPublished = recordData.published === true;
    rPublishBtn.textContent = isPublished ? 'Unpublish from Members’ Trees' : 'Publish to Members’ Trees';
    rPublishDescription.textContent = isPublished
        ? 'Your documentary is visible to other members in Members’ Trees.'
        : 'Your documentary is private until you publish it.';
    rPublishControl.hidden = !isOwner;
}

function updateTreeTitle() {
    const treeName = fTreeName.value.trim();
    mtTreeTitle.textContent = treeName || 'Why I chose this tree';
    rTreeTitle.textContent = treeName || 'Untitled tree';
}
fTreeName.addEventListener('input', updateTreeTitle);

function monthLabel(createdAt) {
    const created = createdAt && createdAt.toMillis ? createdAt.toMillis() : Date.now();
    const months = Math.max(1, Math.floor((Date.now() - created) / (30 * 24 * 60 * 60 * 1000)) + 1);
    return 'Month ' + months;
}

function fillForm(data) {
    fTreeName.value = data.treeName || '';
    fLocation.value = data.location || '';
    showPhoto(data.photoUrl || null);
    fMyTreeNote.value = data.myTreeNote || '';
    updateTreeTitle();
    fImpactNote.value = data.impactNote || '';
    fStoryNote.value = data.storyNote || '';
    renderProgress(Array.isArray(data.progress) ? data.progress : []);

    sumTreeName.textContent = data.treeName || 'Not set yet';
    sumLocation.textContent = data.location || 'Not set yet';
    sumStarted.textContent = monthLabel(data.createdAt);
}

async function loadRecord() {
    if (!recordId) {
        statusEl.textContent = 'No tree profile was specified.';
        return;
    }
    try {
        recordRef = doc(db, 'records', recordId);
        const snap = await getDoc(recordRef);
        if (!snap.exists()) {
            statusEl.textContent = 'This tree profile could not be found.';
            return;
        }
        recordData = snap.data();
        isOwner = Boolean(auth.currentUser && auth.currentUser.uid === recordData.userId);
        if (!isOwner && recordData.published !== true) {
            statusEl.textContent = 'This documentary is private or unavailable.';
            return;
        }
        const ownerUser = isOwner ? auth.currentUser : null;
        renderProfileHeader(recordData, ownerUser);

        fillForm(recordData);
        if (!isOwner) setReadOnly();
        renderMyPlants(recordData.userId);
        if (isOwner) {
            const ownerProfile = {};
            if (auth.currentUser.displayName && auth.currentUser.displayName !== recordData.authorName) {
                ownerProfile.authorName = auth.currentUser.displayName;
            }
            if (auth.currentUser.email && auth.currentUser.email !== recordData.authorEmail) {
                ownerProfile.authorEmail = auth.currentUser.email;
            }
            if (auth.currentUser.photoURL && auth.currentUser.photoURL !== recordData.authorPhotoUrl) {
                ownerProfile.authorPhotoUrl = auth.currentUser.photoURL;
            }
            if (Object.keys(ownerProfile).length) {
                try {
                    await updateDoc(recordRef, ownerProfile);
                    Object.assign(recordData, ownerProfile);
                } catch (error) {
                    console.error('Could not save owner Google profile details', error);
                }
            }
        }
        rDangerZone.hidden = !isOwner;
        renderPublishControl();

        document.title = 'Lilim Banwa';
        statusEl.hidden = true;
        contentEl.hidden = false;
    } catch (error) {
        console.error('Could not load this tree profile', error);
        statusEl.textContent = error.code === 'permission-denied'
            ? 'This documentary is private or unavailable.'
            : 'This tree profile could not be loaded just now.';
    }
}

onAuthStateChanged(auth, () => { loadRecord(); });

/* ---------- publishing this record ---------- */
rPublishBtn.addEventListener('click', async () => {
    if (!isOwner || !recordRef || rPublishBtn.disabled) return;
    const published = recordData.published !== true;
    rPublishBtn.disabled = true;
    rPublishStatus.className = 'r-save-status';
    rPublishStatus.textContent = published ? 'Publishing…' : 'Unpublishing…';
    try {
        await updateDoc(recordRef, { published });
        recordData.published = published;
        renderPublishControl();
        rPublishStatus.className = 'r-save-status is-ok';
        rPublishStatus.textContent = published
            ? 'Your documentary is now visible in Members’ Trees.'
            : 'Your documentary is no longer visible to other members.';
    } catch (error) {
        console.error('Could not update documentary visibility', error);
        rPublishStatus.className = 'r-save-status is-error';
        rPublishStatus.textContent = 'Could not change visibility. Please try again.';
    } finally {
        rPublishBtn.disabled = false;
    }
});

/* ---------- saving each section ---------- */
const paneFields = {
    overview: () => ({ storyNote: fStoryNote.value.trim() }),
    mytree: () => ({
        treeName: fTreeName.value.trim(),
        location: fLocation.value.trim() || null,
        myTreeNote: fMyTreeNote.value.trim()
    }),
    impact: () => ({ impactNote: fImpactNote.value.trim() })
};

document.querySelectorAll('.r-save').forEach(button => {
    button.addEventListener('click', async () => {
        if (!isOwner || !recordRef) return;
        const pane = button.dataset.pane;
        const statusText = document.querySelector('.r-save-status[data-pane="' + pane + '"]');
        button.disabled = true;
        if (statusText) { statusText.className = 'r-save-status'; statusText.textContent = 'Saving…'; }
        try {
            const updates = paneFields[pane]();
            await updateDoc(recordRef, updates);
            Object.assign(recordData, updates);
            if (pane === 'mytree') {
                updateTreeTitle();
                sumTreeName.textContent = recordData.treeName || 'Not set yet';
                sumLocation.textContent = recordData.location || 'Not set yet';
            }
            if (statusText) { statusText.className = 'r-save-status is-ok'; statusText.textContent = 'Saved.'; }
        } catch (error) {
            console.error('Could not save', error);
            if (statusText) { statusText.className = 'r-save-status is-error'; statusText.textContent = 'That did not save. Please try again.'; }
        } finally {
            button.disabled = false;
        }
    });
});

fPhotoSaveBtn.addEventListener('click', async () => {
    if (!isOwner || !recordRef) return;
    fPhotoSaveBtn.disabled = true;
    fPhotoStatus.className = 'r-photo-status';
    fPhotoStatus.textContent = 'Saving photo\u2026';
    try {
        await updateDoc(recordRef, { photoUrl: photoValue });
        recordData.photoUrl = photoValue;
        fPhotoStatus.className = 'r-photo-status is-ok';
        fPhotoStatus.textContent = 'Photo saved.';
    } catch (error) {
        console.error('Could not save the plant photo', error);
        fPhotoStatus.className = 'r-photo-status is-error';
        fPhotoStatus.textContent = 'Could not save the photo. Please try again.';
    } finally {
        fPhotoSaveBtn.disabled = false;
    }
});

/* ---------- adding a progress update ---------- */
fProgressDate.valueAsDate = new Date();

progressForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!isOwner || !recordRef) return;
    const submitBtn = progressForm.querySelector('button');
    submitBtn.disabled = true;
    try {
        const entries = Array.isArray(recordData.progress) ? recordData.progress.slice() : [];
        entries.push({ date: fProgressDate.value, note: fProgressNote.value.trim() });
        await updateDoc(recordRef, { progress: entries });
        recordData.progress = entries;
        renderProgress(entries);
        fProgressNote.value = '';
        fProgressDate.valueAsDate = new Date();
    } catch (error) {
        console.error('Could not add that update', error);
        alert('Could not add that update. Please try again.');
    } finally {
        submitBtn.disabled = false;
    }
});

/* ---------- deleting this record ---------- */
rDeleteBtn.addEventListener('click', async () => {
    if (!isOwner || !recordRef) return;
    const treeLabel = (recordData && recordData.treeName) ? ('"' + recordData.treeName + '"') : 'this tree record';
    if (!confirm('Delete ' + treeLabel + '? This cannot be undone, and it will disappear from the Members\' Trees page too.')) return;

    rDeleteBtn.disabled = true;
    rDeleteStatus.className = 'r-save-status';
    rDeleteStatus.textContent = 'Deleting\u2026';
    try {
        await deleteDoc(recordRef);
        rDeleteStatus.className = 'r-save-status is-ok';
        rDeleteStatus.textContent = returnToMembers
            ? 'Deleted. Returning to Members\' Trees\u2026'
            : 'Deleted. Taking you back\u2026';
        setTimeout(() => {
            window.location.href = returnToMembers ? 'members.html' : '../index.html#profiles';
        }, 900);
    } catch (error) {
        console.error('Could not delete this record', error);
        rDeleteStatus.className = 'r-save-status is-error';
        rDeleteStatus.textContent = 'Could not delete this record. Please try again.';
        rDeleteBtn.disabled = false;
    }
});
