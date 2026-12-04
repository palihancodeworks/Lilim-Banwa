// Owner-only inline editing for a profile tab page.
//
// Each content page that wants this sets, before loading this module:
//   <script>
//     window.EDITABLE_CONFIG = { pageId: 'p1-overview', ownerEmail: 'juztherbelina@gmail.com' };
//   </script>
//   <script type="module" src="../shared/editable.js"></script>
//
// Any element tagged data-field="someKey" becomes editable text/HTML when the
// signed-in user's email matches ownerEmail, and is saved to Firestore under
// profilePages/{pageId}.fields.someKey. Any <img data-field-img="someKey">
// gets a small "change photo" button; the picked photo is resized client-side
// and stored as a data URL under profilePages/{pageId}.images.someKey (this
// project's Storage isn't enabled, since that needs the paid Blaze plan, so
// photos are kept small and saved straight into the Firestore document instead
// of an uploaded file).
//
// Everyone (signed in or not) loads whatever was last saved, so visitors see
// the owner's edits.

import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    getDoc,
    writeBatch,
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

const cfg = window.EDITABLE_CONFIG;

if (cfg && cfg.pageId && cfg.ownerEmail) {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);

    const pageId = cfg.pageId;
    const ownerEmail = cfg.ownerEmail.toLowerCase();

    let saved = { fields: {}, images: {} };
    let dirty = false;
    let editingEnabled = false;
    let saveBtn = null;
    let statusEl = null;

    function formatDate(date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${month}/${day}/${date.getFullYear()}`;
    }

    function applySaved() {
        const fields = saved.fields || {};
        const images = saved.images || {};
        document.querySelectorAll('[data-field]').forEach(el => {
            const key = el.dataset.field;
            if (Object.prototype.hasOwnProperty.call(fields, key)) {
                el.innerHTML = fields[key];
            }
        });
        const lastUpdated = document.querySelector('[data-field="lastUpdated"]');
        if (lastUpdated && saved.updatedAt && typeof saved.updatedAt.toDate === 'function') {
            lastUpdated.textContent = formatDate(saved.updatedAt.toDate());
        }
        document.querySelectorAll('[data-field-img]').forEach(el => {
            const key = el.dataset.fieldImg;
            if (images[key]) el.src = images[key];
        });
    }

    async function loadSaved() {
        try {
            const snap = await getDoc(doc(db, 'profilePages', pageId));
            if (snap.exists()) {
                saved = snap.data();
                applySaved();
            }
        } catch (err) {
            console.error('editable.js: could not load saved content', err);
        }
    }

    function markDirty() {
        dirty = true;
        if (saveBtn) saveBtn.disabled = false;
        if (statusEl) statusEl.textContent = '';
    }

    async function saveAll() {
        const updatedDate = formatDate(new Date());
        const lastUpdated = document.querySelector('[data-field="lastUpdated"]');

        const fields = {};
        document.querySelectorAll('[data-field]').forEach(el => {
            fields[el.dataset.field] = el.innerHTML.trim();
        });
        if (lastUpdated) fields.lastUpdated = updatedDate;
        const images = Object.assign({}, saved.images);
        document.querySelectorAll('[data-field-img]').forEach(el => {
            images[el.dataset.fieldImg] = el.getAttribute('src');
        });
        const nextSaved = { fields, images, ownerEmail, updatedAt: serverTimestamp() };
        const batch = writeBatch(db);
        batch.set(doc(db, 'profilePages', pageId), nextSaved, { merge: true });

        const overviewPageId = `${pageId.split('-')[0]}-overview`;
        if (pageId !== overviewPageId) {
            batch.set(doc(db, 'profilePages', overviewPageId), {
                fields: { lastUpdated: updatedDate },
                ownerEmail,
                updatedAt: serverTimestamp()
            }, { merge: true });
        }

        await batch.commit();
        saved = nextSaved;
        if (lastUpdated) lastUpdated.textContent = updatedDate;
    }

    function buildEditBar() {
        const bar = document.createElement('div');
        bar.className = 'edit-bar';
        bar.innerHTML =
            '<span class="edit-bar-label">Editing — click any text or photo to change it</span>' +
            '<button type="button" class="edit-save" disabled>Save changes</button>' +
            '<span class="edit-status" aria-live="polite"></span>';
        document.body.appendChild(bar);
        saveBtn = bar.querySelector('.edit-save');
        statusEl = bar.querySelector('.edit-status');

        saveBtn.addEventListener('click', async () => {
            saveBtn.disabled = true;
            statusEl.textContent = 'Saving…';
            try {
                await saveAll();
                dirty = false;
                statusEl.textContent = 'Saved';
                setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 2500);
            } catch (err) {
                console.error('editable.js: save failed', err);
                statusEl.textContent = 'Could not save — try again';
                saveBtn.disabled = false;
            }
        });
    }

    function wireTextFields() {
        document.querySelectorAll('[data-field]').forEach(el => {
            if (el.dataset.field === 'lastUpdated') return;
            el.setAttribute('contenteditable', 'true');
            el.addEventListener('input', markDirty);
        });
    }

    // Resizes an image file down to fit within maxDim on its longest side and
    // re-encodes it as a JPEG data URL, so a saved photo stays well under
    // Firestore's 1 MiB per-document limit even though there's no file
    // storage behind this — the image lives right inside the saved document.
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

    function wireImageFields() {
        document.querySelectorAll('[data-field-img]').forEach(img => {
            const wrap = document.createElement('span');
            wrap.className = 'edit-img-wrap';
            const target = img.closest('.ov-avatar-frame') || img;
            target.parentNode.insertBefore(wrap, target);
            wrap.appendChild(target);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'edit-img-btn';
            btn.setAttribute('aria-label', 'Change photo');
            btn.innerHTML = '&#9998;';
            wrap.appendChild(btn);

            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.hidden = true;
            wrap.appendChild(input);

            btn.addEventListener('click', () => input.click());
            input.addEventListener('change', async () => {
                const file = input.files && input.files[0];
                if (!file) return;
                btn.disabled = true;
                if (statusEl) statusEl.textContent = 'Processing photo…';
                try {
                    const dataUrl = await resizeToDataURL(file, 900);
                    img.src = dataUrl;
                    markDirty();
                    if (statusEl) statusEl.textContent = 'Photo ready — click Save changes';
                } catch (err) {
                    console.error('editable.js: photo processing failed', err);
                    if (statusEl) statusEl.textContent = 'Could not use that photo';
                } finally {
                    btn.disabled = false;
                    input.value = '';
                }
            });
        });
    }

    function enableEditing() {
        if (editingEnabled) return;
        editingEnabled = true;
        document.body.classList.add('edit-mode');
        buildEditBar();
        wireTextFields();
        wireImageFields();
        window.addEventListener('beforeunload', (e) => {
            if (dirty) { e.preventDefault(); e.returnValue = ''; }
        });
    }

    (async function init() {
        await loadSaved();
        onAuthStateChanged(auth, (user) => {
            const isOwner = !!(user && user.email && user.email.toLowerCase() === ownerEmail);
            if (isOwner) enableEditing();
        });
    })();
}
