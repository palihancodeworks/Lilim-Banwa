const stages = [
    { id: 'seed', name: 'Seed', clue: 'A young plant begins inside.' },
    { id: 'germination', name: 'Germination', clue: 'Water wakes the seed; a root starts to grow.' },
    { id: 'sprout', name: 'Sprout', clue: 'A new shoot pushes toward the light.' },
    { id: 'seedling', name: 'Seedling', clue: 'The young plant grows its first leaves.' },
    { id: 'sapling', name: 'Sapling', clue: 'A young tree grows taller and sturdier.' },
    { id: 'mature', name: 'Mature tree', clue: 'The tree is established and can reproduce.' }
];

const options = document.getElementById('ssOptions');
const orderList = document.getElementById('ssOrder');
const count = document.getElementById('ssCount');
const undoButton = document.getElementById('ssUndo');
const checkButton = document.getElementById('ssCheck');
const restartButton = document.getElementById('ssRestart');
const feedback = document.getElementById('ssFeedback');
let chosen = [];
let solved = false;

function shuffle(items) {
    const shuffled = items.slice();
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function updateOrder() {
    orderList.replaceChildren();
    chosen.forEach((stageId, index) => {
        const stage = stages.find(item => item.id === stageId);
        const item = document.createElement('li');
        const number = document.createElement('span');
        const remove = document.createElement('button');
        number.className = 'ss-order-number';
        number.textContent = String(index + 1);
        remove.className = 'ss-remove';
        remove.type = 'button';
        remove.dataset.stage = stageId;
        remove.setAttribute('aria-label', `Remove ${stage.name} from your order`);
        remove.textContent = stage.name;
        item.append(number, remove);
        orderList.appendChild(item);
    });

    count.textContent = `${chosen.length} of ${stages.length} chosen`;
    undoButton.disabled = chosen.length === 0 || solved;
    checkButton.disabled = chosen.length !== stages.length || solved;
}

function renderOptions() {
    options.replaceChildren();
    shuffle(stages).forEach(stage => {
        const button = document.createElement('button');
        const name = document.createElement('strong');
        const clue = document.createElement('span');
        button.className = 'ss-option';
        button.type = 'button';
        button.dataset.stage = stage.id;
        name.textContent = stage.name;
        clue.textContent = stage.clue;
        button.append(name, clue);
        button.addEventListener('click', () => {
            if (solved || chosen.includes(stage.id)) return;
            chosen.push(stage.id);
            button.disabled = true;
            feedback.textContent = '';
            feedback.className = 'ss-feedback';
            updateOrder();
        });
        options.appendChild(button);
    });
}

function removeStage(stageId) {
    if (solved) return;
    const index = chosen.indexOf(stageId);
    if (index < 0) return;
    chosen.splice(index, 1);
    const option = options.querySelector(`[data-stage="${stageId}"]`);
    if (option) option.disabled = false;
    feedback.textContent = '';
    feedback.className = 'ss-feedback';
    updateOrder();
}

function checkOrder() {
    const correct = chosen.every((stageId, index) => stageId === stages[index].id);
    if (correct) {
        solved = true;
        feedback.textContent = 'Perfect order! Germination starts the seed growing, then the sprout develops into a seedling, sapling, and mature tree.';
        feedback.className = 'ss-feedback is-correct';
        options.querySelectorAll('button').forEach(button => { button.disabled = true; });
        updateOrder();
        checkButton.disabled = true;
    } else {
        feedback.textContent = 'Not quite. A seed has to germinate before its shoot becomes a sprout. Move steps around and try again.';
        feedback.className = 'ss-feedback is-try-again';
    }
}

function restart() {
    chosen = [];
    solved = false;
    feedback.textContent = '';
    feedback.className = 'ss-feedback';
    renderOptions();
    updateOrder();
}

orderList.addEventListener('click', event => {
    const button = event.target.closest('.ss-remove');
    if (button) removeStage(button.dataset.stage);
});
undoButton.addEventListener('click', () => {
    if (chosen.length) removeStage(chosen[chosen.length - 1]);
});
checkButton.addEventListener('click', checkOrder);
restartButton.addEventListener('click', restart);

restart();
