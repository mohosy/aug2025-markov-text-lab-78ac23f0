var sourceEl = document.getElementById('source');
var orderEl = document.getElementById('order');
var lengthEl = document.getElementById('length');
var buildBtn = document.getElementById('build');
var generateBtn = document.getElementById('generate');
var sampleBtn = document.getElementById('sample');
var statsEl = document.getElementById('stats');
var outputEl = document.getElementById('output');

var model = null;

buildBtn.onclick = buildModel;
generateBtn.onclick = generateText;
sampleBtn.onclick = loadSample;

buildModel();

function tokenize(text) {
  return text
    .trim()
    .split(/\s+/)
    .map(function (w) {
      return w.replace(/[^a-zA-Z0-9'\-.,!?;:]/g, '').toLowerCase();
    })
    .filter(function (w) {
      return w.length > 0;
    });
}

function buildModel() {
  var text = sourceEl.value;
  var order = clampInt(orderEl.value, 1, 4, 2);
  var tokens = tokenize(text);

  if (tokens.length <= order) {
    model = null;
    statsEl.textContent = 'Need more words than current order.';
    outputEl.value = '';
    return;
  }

  var map = new Map();

  for (var i = 0; i <= tokens.length - order - 1; i++) {
    var key = tokens.slice(i, i + order).join(' ');
    var next = tokens[i + order];

    if (!map.has(key)) map.set(key, []);
    map.get(key).push(next);
  }

  model = {
    order: order,
    tokens: tokens,
    map: map,
    keys: Array.from(map.keys())
  };

  statsEl.textContent =
    'Built model: order=' + order + ', tokens=' + tokens.length + ', states=' + map.size + '.';
}

function generateText() {
  if (!model) {
    statsEl.textContent = 'Build a model first.';
    return;
  }

  var desired = clampInt(lengthEl.value, 20, 300, 90);
  var order = model.order;
  var startKey = model.keys[Math.floor(Math.random() * model.keys.length)];
  var words = startKey.split(' ');

  while (words.length < desired) {
    var key = words.slice(words.length - order, words.length).join(' ');
    var choices = model.map.get(key);

    if (!choices || choices.length === 0) {
      var fallback = model.keys[Math.floor(Math.random() * model.keys.length)].split(' ');
      words = words.concat(fallback);
      continue;
    }

    var next = choices[Math.floor(Math.random() * choices.length)];
    words.push(next);
  }

  outputEl.value = words.slice(0, desired).join(' ');
}

function loadSample() {
  sourceEl.value =
    'A low satellite passes above the shoreline while programmers debug scripts in small apartments. '\
    + 'Streetlights blink in sequence, buses hiss at each stop, and keyboards answer with soft clicks. '\
    + 'By midnight, half-finished ideas turn into tiny tools, and tiny tools become tomorrow\'s routine.';
  buildModel();
}

function clampInt(v, min, max, fallback) {
  var n = parseInt(v, 10);
  if (isNaN(n)) return fallback;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}
