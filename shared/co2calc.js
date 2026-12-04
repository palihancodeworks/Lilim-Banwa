// CO2 Calculator -- estimates kg CO2/year absorbed per tree based on age,
// interpolating between commonly cited reference points, then scales by
// tree count and compares against the EPA's typical passenger vehicle figure.

// Reference points: [age in years, kg CO2 absorbed per year]
// Sources: carbon-info.org generic young-tree model (~2.5kg at 0-5yrs),
// scaling up to the widely cited mature-tree figure of ~21-22kg/year
// (Arbor Day Foundation / American Forests: "more than 48 lbs/year").
const POINTS = [
  [0, 2],
  [5, 5],
  [10, 12],
  [20, 22],
];
const MATURE_RATE = 22; // kg CO2/year, flat for anything past the last point

function ratePerTree(age) {
  if (age <= 0) return POINTS[0][1];
  for (let i = 0; i < POINTS.length - 1; i++) {
    const [a0, r0] = POINTS[i];
    const [a1, r1] = POINTS[i + 1];
    if (age >= a0 && age <= a1) {
      const t = (age - a0) / (a1 - a0);
      return r0 + t * (r1 - r0);
    }
  }
  return MATURE_RATE;
}

const EPA_CAR_KG_PER_DAY = 4600 / 365; // 4.6 metric tons/year -> kg/day

const els = {
  count: document.getElementById('coCount'),
  age: document.getElementById('coAge'),
  btn: document.getElementById('coCalcBtn'),
  yearly: document.getElementById('coYearly'),
  cars: document.getElementById('coCars'),
  note: document.getElementById('coNote'),
};

function calculate() {
  const count = Math.max(1, parseInt(els.count.value, 10) || 1);
  const age = Math.max(0, parseFloat(els.age.value) || 0);

  const perTree = ratePerTree(age);
  const totalKg = perTree * count;
  const carDays = totalKg / EPA_CAR_KG_PER_DAY;

  els.yearly.textContent = totalKg.toFixed(1);
  els.cars.textContent = carDays.toFixed(1);

  const treeWord = count === 1 ? 'tree' : 'trees';
  els.note.textContent = `At roughly ${age} year${age === 1 ? '' : 's'} old, ${count} ${treeWord} absorbing about ${perTree.toFixed(1)} kg CO₂/year each adds up to ${totalKg.toFixed(1)} kg this year.`;
}

els.btn.addEventListener('click', calculate);
els.count.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
els.age.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });

calculate();
