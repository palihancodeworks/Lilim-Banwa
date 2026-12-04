const QUESTIONS_PER_TREE = 10;

const TREES = [
  {
    id: 'narra',
    name: 'Narra',
    hint: 'National tree',
    facts: {
      scientificName: 'Pterocarpus indicus',
      family: 'Fabaceae',
      nativeRange: 'South and Southeast Asia through the western Pacific',
      habitat: 'lowland tropical forests, coastal forests, and areas near streams',
      leaves: 'pinnate leaves with several oval leaflets',
      flowers: 'fragrant yellow-orange flowers arranged in clusters',
      fruit: 'flattened, round pods edged by papery wings',
      feature: 'an extensive root system; mature trees may develop buttress roots',
      use: 'reddish, durable timber used for furniture and fine woodworking',
      ecology: 'its canopy shelters wildlife and its roots help stabilize soil'
    }
  },
  {
    id: 'molave',
    name: 'Molave',
    hint: 'Also called Mulawin · durable hardwood',
    facts: {
      scientificName: 'Vitex parviflora',
      family: 'Lamiaceae',
      nativeRange: 'the Philippines and parts of Indonesia',
      habitat: 'seasonally dry lowland forests',
      leaves: 'opposite compound leaves, often with three leaflets',
      flowers: 'small pale flowers arranged in clusters',
      fruit: 'small, fleshy fruits, each containing a seed',
      feature: 'very dense, durable wood that resists decay',
      use: 'hard timber used for heavy construction and furniture',
      ecology: 'it contributes to the structure of native lowland forests'
    }
  },
  {
    id: 'kamagong',
    name: 'Kamagong',
    hint: 'Philippine ebony',
    facts: {
      scientificName: 'Diospyros blancoi',
      family: 'Ebenaceae',
      nativeRange: 'the Philippines and nearby Southeast Asian islands',
      habitat: 'lowland tropical forests and cultivated gardens',
      leaves: 'simple, leathery leaves, often with a paler underside',
      flowers: 'small, pale flowers',
      fruit: 'round mabolo fruits with fuzzy skin and pale, aromatic flesh',
      feature: 'heartwood that can become very dark and dense',
      use: 'its edible fruit and valued dark timber',
      ecology: 'its flowers and fruit provide resources for insects and wildlife'
    }
  },
  {
    id: 'banaba',
    name: 'Banaba',
    hint: 'Showy flowering tree',
    facts: {
      scientificName: 'Lagerstroemia speciosa',
      family: 'Lythraceae',
      nativeRange: 'South Asia through Southeast Asia, including the Philippines',
      habitat: 'tropical lowland forests and moist places near rivers',
      leaves: 'large, simple leaves that may turn red before falling',
      flowers: 'showy pink-to-purple flowers with crinkled petals',
      fruit: 'woody capsules that split to release small seeds',
      feature: 'a smooth, mottled trunk and a broad crown',
      use: 'ornamental shade planting; dried leaves are also used in traditional teas',
      ecology: 'its large flowers attract bees and other pollinators'
    }
  },
  {
    id: 'ipil',
    name: 'Ipil',
    hint: 'Coastal hardwood',
    facts: {
      scientificName: 'Intsia bijuga',
      family: 'Fabaceae',
      nativeRange: 'the Indo-Pacific, including the Philippines',
      habitat: 'coastal forests and other lowland tropical forests',
      leaves: 'compound leaves made of paired, broad leaflets',
      flowers: 'small greenish-white flowers in clusters',
      fruit: 'flat, woody pods containing hard seeds',
      feature: 'hard, reddish-brown timber that tolerates wet conditions',
      use: 'durable timber used for flooring and furniture',
      ecology: 'coastal stands provide forest habitat and help hold soil in place'
    }
  },
  {
    id: 'dao',
    name: 'Dao',
    hint: 'Buttressed forest tree',
    facts: {
      scientificName: 'Dracontomelon dao',
      family: 'Anacardiaceae',
      nativeRange: 'South and Southeast Asia into the western Pacific',
      habitat: 'lowland rainforests, especially near rivers',
      leaves: 'large pinnate leaves with many leaflets',
      flowers: 'small, pale flowers in branched clusters',
      fruit: 'round, fleshy fruits with a hard central stone',
      feature: 'mature trunks that often develop prominent buttress roots',
      use: 'timber used for boards, furniture, and carving',
      ecology: 'its fruits feed wildlife and its buttress roots help stabilize soil'
    }
  },
  {
    id: 'bakhaw',
    name: 'Mangrove (Bakhaw)',
    hint: 'Coastal guardian',
    facts: {
      scientificName: 'Rhizophora spp.',
      family: 'Rhizophoraceae',
      nativeRange: 'tropical Indo-West Pacific shorelines',
      habitat: 'tidal, muddy shorelines and estuaries in salty water',
      leaves: 'opposite, leathery, oval leaves',
      flowers: 'small, pale-yellow flowers',
      fruit: 'elongated, pencil-like propagules that can take root after falling',
      feature: 'stilt roots that brace the tree in soft tidal mud',
      use: 'planting and restoration projects that protect coastal areas',
      ecology: 'its roots shelter young fish and other animals while reducing erosion'
    }
  },
  {
    id: 'guava',
    name: 'Guava',
    hint: 'Introduced fruit tree',
    facts: {
      scientificName: 'Psidium guajava',
      family: 'Myrtaceae',
      nativeRange: 'Central America and northern South America',
      habitat: 'tropical gardens, farms, and disturbed landscapes',
      leaves: 'opposite oval leaves with prominent veins and an aromatic scent when crushed',
      flowers: 'white flowers with many prominent stamens',
      fruit: 'round or oval berries with many small seeds and white or pink flesh',
      feature: 'flowers and fruit can appear throughout the year in favorable conditions',
      use: 'its fruit is eaten fresh and made into food products',
      ecology: 'its flowers attract insects and its fruit feeds birds and other animals'
    }
  },
  {
    id: 'yakal',
    name: 'Yakal',
    hint: 'Philippine dipterocarp',
    facts: {
      scientificName: 'Shorea astylosa',
      family: 'Dipterocarpaceae',
      nativeRange: 'the Philippines',
      habitat: 'lowland tropical dipterocarp forests',
      leaves: 'simple, alternate, leathery leaves',
      flowers: 'small flowers typical of dipterocarp trees',
      fruit: 'a nut-like fruit with wing-like parts that help it spin as it falls',
      feature: 'heavy, durable hardwood',
      use: 'strong timber traditionally used in construction',
      ecology: 'it forms part of the forest canopy and provides wildlife habitat'
    }
  },
  {
    id: 'tindalo',
    name: 'Tindalo',
    hint: 'Native legume hardwood',
    facts: {
      scientificName: 'Afzelia rhomboidea',
      family: 'Fabaceae',
      nativeRange: 'the Philippines and other parts of Malesia',
      habitat: 'lowland tropical forests',
      leaves: 'pinnate leaves made up of several pairs of leaflets',
      flowers: 'pale flowers growing in clusters',
      fruit: 'large woody pods containing dark seeds',
      feature: 'a mature fruit pod that splits open to expose its seeds',
      use: 'valued hardwood used for furniture and construction',
      ecology: 'it contributes to the canopy and habitat of lowland forests'
    }
  },
  {
    id: 'almaciga',
    name: 'Almaciga',
    hint: 'Philippine kauri',
    facts: {
      scientificName: 'Agathis philippinensis (also treated as Agathis dammara)',
      family: 'Araucariaceae',
      nativeRange: 'the Philippines and parts of Malesia',
      habitat: 'evergreen forests from lowlands to mountain slopes',
      leaves: 'broad, flat, leathery leaves',
      flowers: 'male pollen cones and female seed cones rather than showy flowers',
      fruit: 'large, rounded seed cones that break apart as they mature',
      feature: 'resin that hardens into a material known as Manila copal',
      use: 'its resin has been collected to make varnish and other products',
      ecology: 'it is a large evergreen tree that contributes to forest structure'
    }
  },
  {
    id: 'pili',
    name: 'Pili',
    hint: 'Native nut tree',
    facts: {
      scientificName: 'Canarium ovatum',
      family: 'Burseraceae',
      nativeRange: 'the Philippines',
      habitat: 'lowland tropical forests and cultivated orchards',
      leaves: 'compound leaves arranged along a central stalk',
      flowers: 'small, pale flowers growing in branched clusters',
      fruit: 'an oval fruit with a hard shell around its edible kernel',
      feature: 'an oil-rich kernel enclosed in a hard shell',
      use: 'its kernels are eaten and used in Filipino sweets',
      ecology: 'its fruit and seeds can provide food for wildlife'
    }
  },
  {
    id: 'balete',
    name: 'Balete',
    hint: 'Strangler fig',
    facts: {
      scientificName: 'Ficus spp. (multiple species)',
      family: 'Moraceae',
      nativeRange: 'tropical and subtropical regions worldwide; many species occur in the Philippines',
      habitat: 'tropical forests, gardens, and urban areas',
      leaves: 'simple leaves whose size and shape vary by species',
      flowers: 'tiny flowers hidden inside a hollow, fleshy fig structure',
      fruit: 'small fig-like fruits eaten by many kinds of wildlife',
      feature: 'aerial roots that can descend from branches and thicken into supports',
      use: 'shade and ornamental planting',
      ecology: 'its figs feed birds and bats that disperse the seeds'
    }
  }
];

const QUESTION_TYPES = [
  {
    key: 'scientificName',
    prompt: name => `What is the scientific name of ${name}?`,
    explain: (name, answer) => `${name}'s scientific name is ${answer}.`
  },
  {
    key: 'family',
    prompt: name => `Which plant family does ${name} belong to?`,
    explain: (name, answer) => `${name} belongs to the ${answer} family.`
  },
  {
    key: 'nativeRange',
    prompt: name => `Where is ${name} native to?`,
    explain: (name, answer) => `${name} is native to ${answer}.`
  },
  {
    key: 'habitat',
    prompt: name => `Which habitat best fits ${name}?`,
    explain: (name, answer) => `${name} is commonly found in ${answer}.`
  },
  {
    key: 'leaves',
    prompt: name => `Which description best matches the leaves of ${name}?`,
    explain: (name, answer) => `${name} has ${answer}.`
  },
  {
    key: 'flowers',
    prompt: name => `What is a feature of the flowers or cones of ${name}?`,
    explain: (name, answer) => `${name} produces ${answer}.`
  },
  {
    key: 'fruit',
    prompt: name => `What kind of fruit or seed structure does ${name} produce?`,
    explain: (name, answer) => `${name} produces ${answer}.`
  },
  {
    key: 'feature',
    prompt: name => `Which feature is associated with ${name}?`,
    explain: (name, answer) => `A notable feature of ${name} is ${answer}.`
  },
  {
    key: 'use',
    prompt: name => `Which use is associated with ${name}?`,
    explain: (name, answer) => `People value ${name} for ${answer}.`
  },
  {
    key: 'ecology',
    prompt: name => `How does ${name} contribute to its ecosystem?`,
    explain: (name, answer) => `${name} contributes because ${answer}.`
  }
];

const QUESTIONS = TREES.flatMap(tree => QUESTION_TYPES.map(type => ({
  treeId: tree.id,
  treeName: tree.name,
  factKey: type.key,
  q: type.prompt(tree.name),
  answer: tree.facts[type.key],
  explain: type.explain(tree.name, tree.facts[type.key])
})));

let order = [];
let current = 0;
let score = 0;
let quizMode = 'random';
let selectedTree = null;

const els = {
  startView: document.getElementById('tqStartView'),
  plantOptions: document.getElementById('tqPlantOptions'),
  randomBtn: document.getElementById('tqRandomBtn'),
  shuffleBtn: document.getElementById('tqShuffleBtn'),
  modeLabel: document.getElementById('tqModeLabel'),
  progressFill: document.getElementById('tqProgressFill'),
  progressLabel: document.getElementById('tqProgressLabel'),
  questionText: document.getElementById('tqQuestionText'),
  options: document.getElementById('tqOptions'),
  feedback: document.getElementById('tqFeedback'),
  nextBtn: document.getElementById('tqNextBtn'),
  questionView: document.getElementById('tqQuestionView'),
  resultView: document.getElementById('tqResultView'),
  resultHeadline: document.getElementById('tqResultHeadline'),
  resultScore: document.getElementById('tqResultScore'),
  resultMessage: document.getElementById('tqResultMessage'),
  restartBtn: document.getElementById('tqRestartBtn'),
  chooseBtn: document.getElementById('tqChooseBtn')
};

function shuffle(items) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function showStartView() {
  els.startView.classList.remove('tq-hidden');
  els.questionView.classList.add('tq-hidden');
  els.resultView.classList.add('tq-hidden');
}

function renderPlantOptions() {
  els.plantOptions.replaceChildren();
  TREES.forEach(tree => {
    const button = document.createElement('button');
    const name = document.createElement('strong');
    const hint = document.createElement('span');
    button.type = 'button';
    button.className = 'tq-plant-option';
    name.textContent = tree.name;
    hint.textContent = tree.hint;
    button.append(name, hint);
    button.addEventListener('click', () => startQuiz(tree.id));
    els.plantOptions.appendChild(button);
  });
}

function startQuiz(treeId = null) {
  selectedTree = treeId === null ? null : TREES.find(tree => tree.id === treeId);
  if (treeId !== null && !selectedTree) {
    throw new Error(`Unknown tree selected for Tree Quest: ${treeId}`);
  }
  quizMode = selectedTree ? 'plant' : 'random';
  const availableQuestions = selectedTree
    ? QUESTIONS.filter(question => question.treeId === selectedTree.id)
    : QUESTIONS;
  if (availableQuestions.length < QUESTIONS_PER_TREE) {
    throw new Error(`Tree Quest needs ${QUESTIONS_PER_TREE} questions for each quiz.`);
  }
  order = shuffle(availableQuestions).slice(0, QUESTIONS_PER_TREE);
  current = 0;
  score = 0;
  els.startView.classList.add('tq-hidden');
  els.resultView.classList.add('tq-hidden');
  els.questionView.classList.remove('tq-hidden');
  showQuestion();
}

function showQuestion() {
  const question = order[current];
  const total = order.length;
  els.progressLabel.textContent = `Question ${current + 1} of ${total}`;
  els.progressFill.style.width = `${(current / total) * 100}%`;
  els.modeLabel.textContent = quizMode === 'random'
    ? 'Random 10 from all trees'
    : `Tree focus: ${selectedTree.name} · 10 questions`;
  els.shuffleBtn.hidden = quizMode !== 'random';
  els.shuffleBtn.disabled = quizMode !== 'random' || order.length - current < 3;
  els.questionText.textContent = question.q;
  els.feedback.textContent = '';
  els.nextBtn.disabled = true;
  els.nextBtn.textContent = current === total - 1 ? 'See results' : 'Next question';
  els.options.replaceChildren();

  getAnswerOptions(question).forEach(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tq-option';
    button.textContent = option;
    button.addEventListener('click', () => selectAnswer(button, option, question));
    els.options.appendChild(button);
  });
}

function getAnswerOptions(question) {
  const answers = [...new Set(TREES.map(tree => tree.facts[question.factKey]))];
  const distractors = answers.filter(answer => answer !== question.answer);
  if (distractors.length < 3) {
    throw new Error(`Not enough answer choices for Tree Quest category: ${question.factKey}`);
  }
  return shuffle([question.answer, ...shuffle(distractors).slice(0, 3)]);
}

function selectAnswer(button, option, question) {
  const buttons = els.options.querySelectorAll('.tq-option');
  buttons.forEach(item => {
    item.disabled = true;
    if (item.textContent === question.answer) item.classList.add('tq-correct');
  });

  if (option === question.answer) {
    score += 1;
    els.feedback.textContent = `Correct! ${question.explain}`;
  } else {
    button.classList.add('tq-incorrect');
    els.feedback.textContent = `Not quite -- it's ${question.answer}. ${question.explain}`;
  }
  els.nextBtn.disabled = false;
}

function shuffleRemaining() {
  const remaining = order.slice(current + 1);
  if (quizMode !== 'random' || remaining.length < 2) return;
  order.splice(current + 1, remaining.length, ...shuffle(remaining));
  els.modeLabel.textContent = 'Random 10 from all trees · remaining mixed';
}

function nextQuestion() {
  if (current + 1 >= order.length) {
    showResults();
    return;
  }
  current += 1;
  showQuestion();
}

function showResults() {
  const total = order.length;
  els.progressFill.style.width = '100%';
  els.progressLabel.textContent = `${total} ${total === 1 ? 'question' : 'questions'} complete`;
  els.questionView.classList.add('tq-hidden');
  els.resultView.classList.remove('tq-hidden');
  els.resultHeadline.textContent = selectedTree ? `${selectedTree.name} quest complete!` : 'Quest complete!';
  els.resultScore.textContent = `${score} / ${total}`;

  if (score === total) {
    els.resultMessage.textContent = quizMode === 'plant'
      ? `Perfect! You mastered these facts about ${selectedTree.name}.`
      : 'Perfect score! You clearly know your native Philippine trees.';
  } else if (score >= total * 0.6) {
    els.resultMessage.textContent = 'Solid! You can already spot many of these trees in the field.';
  } else {
    els.resultMessage.textContent = 'Good start -- play again to pick up the details you missed.';
  }
  els.restartBtn.textContent = selectedTree ? 'Try this tree again' : 'Shuffle and play again';
}

function restartQuiz() {
  startQuiz(selectedTree ? selectedTree.id : null);
}

els.randomBtn.addEventListener('click', () => startQuiz());
els.shuffleBtn.addEventListener('click', shuffleRemaining);
els.nextBtn.addEventListener('click', nextQuestion);
els.restartBtn.addEventListener('click', restartQuiz);
els.chooseBtn.addEventListener('click', showStartView);

renderPlantOptions();
showStartView();
