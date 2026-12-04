const pairs = [
    { id: 'narra', tree: 'Narra', fact: "The Philippines' national tree, with winged seed pods that glide on the wind." },
    { id: 'dao', tree: 'Dao', fact: 'Grows wall-like buttress roots, often along riverbanks.' },
    { id: 'bakhaw', tree: 'Bakhaw', fact: 'A mangrove that grows in salty coastal water and helps protect shorelines.' },
    { id: 'banaba', tree: 'Banaba', fact: 'Known for clusters of pink-to-purple flowers and leaves brewed as tea.' }
];

const grid = document.getElementById('fmGrid');
const pairsLabel = document.getElementById('fmPairs');
const movesLabel = document.getElementById('fmMoves');
const feedback = document.getElementById('fmFeedback');
const restartButton = document.getElementById('fmRestart');
let cards = [];
let selected = [];
let matchedPairs = 0;
let moves = 0;
let locked = false;
let flipTimeout = 0;

function shuffle(items) {
    const shuffled = items.slice();
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function updateCard(card) {
    const visible = card.flipped || card.matched;
    card.button.textContent = visible ? card.text : '🌿';
    card.button.setAttribute('aria-label', visible ? card.text : 'Hidden tree fact card');
    card.button.classList.toggle('is-flipped', card.flipped && !card.matched);
    card.button.classList.toggle('is-matched', card.matched);
}

function updateScore() {
    pairsLabel.textContent = `${matchedPairs} / ${pairs.length}`;
    movesLabel.textContent = String(moves);
}

function flipCard(card) {
    if (locked || card.flipped || card.matched) return;
    card.flipped = true;
    updateCard(card);
    selected.push(card);

    if (selected.length !== 2) return;

    moves += 1;
    updateScore();
    const [first, second] = selected;
    if (first.pairId === second.pairId) {
        first.matched = true;
        second.matched = true;
        updateCard(first);
        updateCard(second);
        matchedPairs += 1;
        selected = [];
        updateScore();
        if (matchedPairs === pairs.length) {
            feedback.textContent = `Forest matched! You found all four pairs in ${moves} moves.`;
            feedback.classList.add('is-win');
        } else {
            feedback.textContent = `Nice match: ${pairs.find(pair => pair.id === first.pairId).tree}. Keep going!`;
        }
        return;
    }

    locked = true;
    feedback.textContent = 'Not a pair. Take another look, then try different cards.';
    flipTimeout = window.setTimeout(() => {
        first.flipped = false;
        second.flipped = false;
        updateCard(first);
        updateCard(second);
        selected = [];
        locked = false;
        flipTimeout = 0;
    }, 850);
}

function startGame() {
    window.clearTimeout(flipTimeout);
    flipTimeout = 0;
    cards = [];
    selected = [];
    matchedPairs = 0;
    moves = 0;
    locked = false;
    feedback.textContent = 'Find all four tree-and-fact pairs.';
    feedback.classList.remove('is-win');
    updateScore();
    grid.replaceChildren();

    const deck = [];
    pairs.forEach(pair => {
        deck.push({ pairId: pair.id, kind: 'tree', text: pair.tree });
        deck.push({ pairId: pair.id, kind: 'fact', text: pair.fact });
    });

    shuffle(deck).forEach(cardData => {
        const button = document.createElement('button');
        const card = { ...cardData, flipped: false, matched: false, button };
        button.className = 'fm-card';
        button.type = 'button';
        button.setAttribute('aria-label', 'Hidden tree fact card');
        button.textContent = '🌿';
        button.addEventListener('click', () => flipCard(card));
        card.button = button;
        cards.push(card);
        grid.appendChild(button);
    });
}

restartButton.addEventListener('click', startGame);
startGame();
