import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import {
    getFirestore, doc, getDoc, updateDoc,
    collection, query, where, orderBy, limit, getDocs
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

const statusEl = document.getElementById('rStatus');
const contentEl = document.getElementById('rContent');

const fTreeName = document.getElementById('fTreeName');
const fLocation = document.getElementById('fLocation');
const fPhotoInput = document.getElementById('fPhotoInput');
const fPhotoPreview = document.getElementById('fPhotoPreview');
const fPhotoEmpty = document.getElementById('fPhotoEmpty');
const fPhotoBtn = document.getElementById('fPhotoBtn');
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
const sumTreeName = document.getElementById('sumTreeName');
const sumLocation = document.getElementById('sumLocation');
const sumStarted = document.getElementById('sumStarted');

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
        fPhotoStatus.textContent = 'Photo ready \u2014 click Save in My Tree';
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

function renderProfileHeader(user) {
    const name = user.displayName || (user.email ? user.email.split('@')[0] : 'You');
    rProfileName.textContent = name;
    rProfileEmail.textContent = user.email || '';
    if (user.photoURL) {
        rAvatarImg.src = user.photoURL;
        rAvatarImg.hidden = false;
        rAvatarInitial.hidden = true;
    } else {
        rAvatarInitial.textContent = name.charAt(0).toUpperCase();
        rAvatarInitial.hidden = false;
        rAvatarImg.hidden = true;
    }
}

async function renderMyPlants(uid) {
    try {
        const snap = await getDocs(query(recordsRef, where('userId', '==', uid), orderBy('createdAt', 'asc'), limit(4)));
        if (snap.empty) { psPlants.hidden = true; return; }
        const frag = document.createDocumentFragment();
        snap.forEach(docSnap => {
            const d = docSnap.data();
            const a = document.createElement('a');
            a.className = 'ps-plant-link' + (docSnap.id === recordId ? ' is-current' : '');
            a.href = 'record.html?id=' + docSnap.id;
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
    fPhotoRemoveBtn.hidden = true;
    document.querySelectorAll('.r-save').forEach(btn => { btn.hidden = true; });
    progressForm.hidden = true;
}

function updateTreeTitle() {
    mtTreeTitle.textContent = fTreeName.value.trim() || 'Why I chose this tree';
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

        if (auth.currentUser) renderProfileHeader(auth.currentUser);

        fillForm(recordData);
        if (!isOwner) setReadOnly();
        if (isOwner) renderMyPlants(auth.currentUser.uid);

        document.title = 'Lilim Banwa';
        statusEl.hidden = true;
        contentEl.hidden = false;
    } catch (error) {
        console.error('Could not load this tree profile', error);
        statusEl.textContent = 'This tree profile could not be loaded just now.';
    }
}

onAuthStateChanged(auth, () => { loadRecord(); });

/* ---------- saving each section ---------- */
const paneFields = {
    overview: () => ({ storyNote: fStoryNote.value.trim() }),
    mytree: () => ({
        treeName: fTreeName.value.trim(),
        location: fLocation.value.trim() || null,
        photoUrl: photoValue || null,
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
