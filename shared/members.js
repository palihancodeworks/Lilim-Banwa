import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import {
    getFirestore, collection, query, where, getDocs
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB32UyowGNzSDA1Rlx7zoPKLQcR7_5vRaY",
    authDomain: "lilim-banwa.firebaseapp.com",
    projectId: "lilim-banwa",
    storageBucket: "lilim-banwa.firebasestorage.app",
    messagingSenderId: "1074115976696",
    appId: "1:1074115976696:web:87ef0d434ca21dc0724a0d"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

const statusEl = document.getElementById('mmStatus');
const emptyEl = document.getElementById('mmEmpty');
const gridEl = document.getElementById('mmGrid');
const searchEl = document.getElementById('mmSearch');
const dateFromEl = document.getElementById('mmDateFrom');
const dateToEl = document.getElementById('mmDateTo');
const locationFilterEl = document.getElementById('mmLocationFilter');
const provinceOptionsEl = document.getElementById('mmProvinceOptions');
const paginationEl = document.getElementById('mmPagination');
const previousPageEl = document.getElementById('mmPreviousPage');
const nextPageEl = document.getElementById('mmNextPage');
const pageStatusEl = document.getElementById('mmPageStatus');

let memberRecords = [];
function pageSizeForViewport() {
    return window.matchMedia('(max-width: 580px)').matches ? 18 : 40;
}

let recordsPerPage = pageSizeForViewport();
let currentPage = 1;
let totalPages = 1;

function escapeHtml(value) {
    const d = document.createElement('div');
    d.textContent = value == null ? '' : value;
    return d.innerHTML;
}

function authorLabel(row) {
    if (row.authorName) return 'by ' + row.authorName;
    return 'Community member';
}

function recordText(value, fallback = '') {
    return typeof value === 'string' ? value.trim() || fallback : fallback;
}

function locationProvince(value) {
    const location = recordText(value);
    if (!location) return '';
    const parts = location.split(',').map(part => part.trim()).filter(Boolean);
    return parts[parts.length - 1] || '';
}

function recordDate(value) {
    if (!value) return '';
    const date = value && typeof value.toDate === 'function'
        ? value.toDate()
        : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

function recordTimestamp(value) {
    if (value && typeof value.toMillis === 'function') return value.toMillis();
    if (value && typeof value.toDate === 'function') return value.toDate().getTime();
    const timestamp = value ? new Date(value).getTime() : 0;
    return Number.isNaN(timestamp) ? 0 : timestamp;
}

function populateProvinceOptions(values) {
    const options = [...new Set(values.filter(Boolean))]
        .sort((a, b) => a.localeCompare(b))
        .map(value => new Option(value, value));
    provinceOptionsEl.replaceChildren(...options);
}

function renderMembers() {
    const searchTerm = searchEl.value.trim().toLocaleLowerCase();
    const dateFrom = dateFromEl.value;
    const dateTo = dateToEl.value;
    const locationFilter = locationFilterEl.value.trim().toLocaleLowerCase();
    const matchingRecords = memberRecords.filter(({ row }) => {
        const treeName = recordText(row.treeName, 'Untitled tree');
        const location = recordText(row.location);
        const createdDate = recordDate(row.createdAt);
        const searchableText = [
            treeName,
            recordText(row.authorName),
            recordText(row.authorEmail),
            location
        ].join(' ').toLocaleLowerCase();
        return searchableText.includes(searchTerm) &&
            (!dateFrom || (createdDate && createdDate >= dateFrom)) &&
            (!dateTo || (createdDate && createdDate <= dateTo)) &&
            (!locationFilter || location.toLocaleLowerCase().includes(locationFilter));
    });

    if (!matchingRecords.length) {
        gridEl.replaceChildren();
        paginationEl.hidden = true;
        emptyEl.textContent = memberRecords.length
            ? 'No trees match your search and filters.'
            : 'No one has started a tree record yet. Be the first — sign in and click "Start your own record" on the homepage.';
        emptyEl.classList.add('is-shown');
        return;
    }

    emptyEl.classList.remove('is-shown');
    totalPages = Math.ceil(matchingRecords.length / recordsPerPage);
    currentPage = Math.min(currentPage, totalPages);
    paginationEl.hidden = totalPages <= 1;
    previousPageEl.disabled = currentPage === 1;
    nextPageEl.disabled = currentPage === totalPages;
    pageStatusEl.textContent = 'Page ' + currentPage + ' of ' + totalPages;

    const frag = document.createDocumentFragment();
    const pageRecords = matchingRecords.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);
    pageRecords.forEach(({ id, row }) => {
        const name = recordText(row.treeName, 'Untitled tree');
        const photo = row.photoUrl || '../img/temp1-optimized.jpg';
        const card = document.createElement('a');
        card.className = 'mm-card';
        card.href = 'record.html?id=' + encodeURIComponent(id) + '&from=members';
        card.innerHTML =
            '<div class="mm-card-photo" style="background-image:url(\'' + escapeHtml(photo) + '\')" role="img" aria-label="' + escapeHtml(name) + '"></div>' +
            '<div class="mm-card-body">' +
                '<h3>' + escapeHtml(name) + '</h3>' +
                '<p class="mm-card-author">' + escapeHtml(authorLabel(row)) + '</p>' +
                '<span class="mm-card-btn">View</span>' +
            '</div>';
        frag.appendChild(card);
    });
    gridEl.replaceChildren(frag);
}

function renderFirstPage() {
    currentPage = 1;
    renderMembers();
}

function changePage(page) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    currentPage = page;
    renderMembers();
    gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

searchEl.addEventListener('input', renderFirstPage);
dateFromEl.addEventListener('input', () => {
    dateToEl.min = dateFromEl.value;
    renderFirstPage();
});
dateToEl.addEventListener('input', () => {
    dateFromEl.max = dateToEl.value;
    renderFirstPage();
});
locationFilterEl.addEventListener('change', renderFirstPage);
locationFilterEl.addEventListener('input', renderFirstPage);
previousPageEl.addEventListener('click', () => changePage(currentPage - 1));
nextPageEl.addEventListener('click', () => changePage(currentPage + 1));
window.addEventListener('resize', () => {
    const pageSize = pageSizeForViewport();
    if (pageSize === recordsPerPage) return;
    recordsPerPage = pageSize;
    currentPage = 1;
    renderMembers();
});

async function loadMembers() {
    try {
        const recordsRef = collection(db, 'records');
        const snap = await getDocs(query(recordsRef, where('published', '==', true)));

        memberRecords = snap.docs
            .map(docSnap => ({ id: docSnap.id, row: docSnap.data() }))
            .sort((a, b) => recordTimestamp(b.row.createdAt) - recordTimestamp(a.row.createdAt));
        populateProvinceOptions(memberRecords.map(({ row }) => locationProvince(row.location)));
        renderMembers();
        statusEl.hidden = true;
    } catch (error) {
        console.error('Could not load members’ trees', error);
        statusEl.textContent = 'Could not load members’ trees right now. Please try again later.';
    }
}

loadMembers();
