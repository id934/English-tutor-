let score = 0, streakCount = 0, quizDone = 0, wordsLearned = 0;
let currentWord = 0, currentQ = 0, quizScore = 0, answered = false;

const words = [
  { word: "Eloquent", type: "adjective", meaning: "Fluent or persuasive in speaking or writing; expressing ideas with grace.", example: '"She gave an eloquent speech that moved the entire audience."' },
  { word: "Ambiguous", type: "adjective", meaning: "Open to more than one interpretation; not having one obvious meaning.", example: '"The instructions were ambiguous, leaving everyone confused."' },
  { word: "Perseverance", type: "noun", meaning: "Continued effort to do or achieve something despite difficulties.", example: '"Her perseverance finally paid off when she earned her degree."' },
  { word: "Benevolent", type: "adjective", meaning: "Well-meaning and kindly; charitable and generous.", example: '"The benevolent teacher stayed after school to help struggling students."' },
  { word: "Concise", type: "adjective", meaning: "Giving a lot of information clearly in a few words.", example: '"Please write a concise summary of the article."' },
  { word: "Diligent", type: "adjective", meaning: "Having or showing careful and persistent work or effort.", example: '"He was a diligent student who never missed a deadline."' },
  { word: "Inference", type: "noun", meaning: "A conclusion reached by reasoning from evidence.", example: '"We can make an inference about the character from their actions."' },
  { word: "Resilient", type: "adjective", meaning: "Able to recover quickly from difficult conditions.", example: '"Children are often surprisingly resilient after setbacks."' },
  { word: "Verbose", type: "adjective", meaning: "Using more words than needed; long-winded.", example: '"His verbose explanation took 20 minutes but could have been 2."' },
  { word: "Advocate", type: "verb/noun", meaning: "To publicly recommend or support a cause.", example: '"She advocates for equal education opportunities in her community."' },
];

const questions = [
  { q: 'What is the correct past tense of "go"?', sub: "Grammar: Irregular Verbs", options: ["goed", "went", "gone", "goes"], answer: 1, explain: '"Went" is the simple past tense of "go".' },
  { q: "Which sentence uses the present perfect correctly?", sub: "Grammar: Tense", options: ["I have went to school.", "She has eat breakfast.", "They have visited Rome.", "He have worked here."], answer: 2, explain: '"They have visited Rome" is correct: subject + have + past participle.' },
  { q: 'What does "eloquent" mean?', sub: "Vocabulary", options: ["Very quiet", "Speaking fluently and persuasively", "Difficult to understand", "Nervous and shy"], answer: 1, explain: '"Eloquent" means expressing ideas clearly and persuasively.' },
  { q: 'Choose the correct article: "She is ___ engineer."', sub: "Grammar: Articles", options: ["a", "an", "the", "no article"], answer: 1, explain: 'Use "an" before vowel sounds. "Engineer" starts with a vowel sound.' },
  { q: 'Which word is a synonym for "diligent"?', sub: "Vocabulary: Synonyms", options: ["lazy", "careless", "hardworking", "confused"], answer: 2, explain: '"Diligent" means hardworking and careful.' },
  { q: 'Complete: "If I ___ rich, I would travel the world."', sub: "Grammar: Conditionals", options: ["am", "were", "will be", "had been"], answer: 1, explain: 'The second conditional uses "were" for hypothetical situations.' },
  { q: 'What does "ambiguous" mean?', sub: "Vocabulary", options: ["Very clear", "Having multiple meanings", "Extremely large", "Easy to do"], answer: 1, explain: '"Ambiguous" means something can be understood in more than one way.' },
  { q: 'Which is the correct comparative form of "good"?', sub: "Grammar: Comparatives", options: ["gooder", "more good", "better", "best"], answer: 2, explain: '"Better" is the irregular comparative of "good".' },
];

const fillData = [
  { sentence: "I ___ (visit) London twice in my life.", answer: "have visited" },
  { sentence: "She ___ (work) here since 2019.", answer: "has worked" },
  { sentence: "They ___ (never / try) sushi before.", answer: "have never tried" },
];

function switchTab(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('nav-' + id).classList.add('active');
  if (id === 'chat') {
    const hasKey = localStorage.getItem('eb_api_key') || document.getElementById('apiKeyInput').value;
    document.getElementById('apiNotice').style.display = hasKey ? 'none' : 'block';
  }
}

function addScore(pts) {
  score += pts;
  document.getElementById('totalScore').textContent = score;
}

function updateStats() {
  document.getElementById('streakCount').textContent = streakCount;
  document.getElementById('quizDone').textContent = quizDone;
  document.getElementById('wordsLearned').textContent = wordsLearned;
}

function renderWord() {
  const w = words[currentWord];
  document.getElementById('vocabWord').textContent = w.word;
  document.getElementById('vocabType').textContent = w.type;
  document.getElementById('vocabMeaning').textContent = w.meaning;
  document.getElementById('vocabExample').textContent = w.example;
  document.getElementById('wordIndex').textContent = currentWord + 1;
  document.getElementById('wordTotal').textContent = words.length;
}

function nextWord() { currentWord = (currentWord + 1) % words.length; renderWord(); }
function prevWord() { currentWord = (currentWord - 1 + words.length) % words.length; renderWord(); }
function markLearned() { wordsLearned++; addScore(5); updateStats(); nextWord(); }

function renderQuestion() {
  if (currentQ >= questions.length) { showResult(); return; }
  const q = questions[currentQ];
  document.getElementById('quizQ').textContent = q.q;
  document.getElementById('quizSub').textContent = q.sub;
  document.getElementById('qNum').textContent = currentQ + 1;
  document.getElementById('qTotal').textContent = questions.length;
  document.getElementById('qScore').textContent = quizScore;
  document.getElementById('qProgress').style.width = ((currentQ + 1) / questions.length * 100) + '%';
  const grid = document.getElementById('optionsGrid');
  grid.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.onclick = () => selectAnswer(i, btn);
    grid.appendChild(btn);
  });
  document.getElementById('quizFeedback').classList.remove('show', 'wrong');
  document.getElementById('nextQBtn').style.display = 'none';
  answered = false;
}

function selectAnswer(i, btn) {
  if (answered) return;
  answered = true;
  const q = questions[currentQ];
  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
  const fb = document.getElementById('quizFeedback');
  if (i === q.answer) {
    btn.classList.add('correct');
    quizScore++; streakCount++;
    addScore(10);
    fb.textContent = '✅ Correct! ' + q.explain;
    fb.classList.add('show');
    fb.classList.remove('wrong');
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.option-btn')[q.answer].classList.add('correct');
    streakCount = 0;
    fb.textContent = '❌ Not quite. ' + q.explain;
    fb.classList.add('show', 'wrong');
  }
  document.getElementById('nextQBtn').style.display = 'inline-block';
}

function nextQuestion() { currentQ++; renderQuestion(); }

function showResult() {
  document.getElementById('optionsGrid').innerHTML = '';
  document.getElementById('quizFeedback').classList.remove('show');
  document.getElementById('nextQBtn').style.display = 'none';
  const pct = Math.round(quizScore / questions.length * 100);
  document.getElementById('resultTitle').textContent = pct >= 70 ? '🎉 Well Done!' : '📚 Keep Practicing!';
  document.getElementById('resultMsg').textContent = `You scored ${quizScore} out of ${questions.length} (${pct}%). ${pct >= 70 ? 'Excellent work!' : 'Review and try again!'}`;
  document.getElementById('quizResult').classList.add('show');
  quizDone++;
  updateStats();
}

function restartQuiz() {
  currentQ = 0; quizScore = 0;
  document.getElementById('quizResult').classList.remove('show');
  renderQuestion();
}

function renderFills() {
  const container = document.getElementById('fillExercises');
  container.innerHTML = '';
  fillData.forEach((item, i) => {
    const parts = item.sentence.split('___');
    const div = document.createElement('div');
    div.style.cssText = 'margin-bottom:0.9rem;';
    div.innerHTML = `<div class="fill-sentence">${parts[0]}<input class="fill-input" id="fill_${i}" placeholder="..." autocomplete="off">${parts[1]}</div>`;
    container.appendChild(div);
  });
}

function checkFills() {
  fillData.forEach((item, i) => {
    const inp = document.getElementById('fill_' + i);
    inp.classList.remove('correct', 'wrong');
    if (inp.value.trim().toLowerCase() === item.answer.toLowerCase()) {
      inp.classList.add('correct'); addScore(8);
    } else {
      inp.classList.add('wrong');
      inp.placeholder = item.answer;
    }
  });
}

function resetFills() {
  fillData.forEach((_, i) => {
    const inp = document.getElementById('fill_' + i);
    inp.value = ''; inp.classList.remove('correct', 'wrong'); inp.placeholder = '...';
  });
}

function setPrompt(text) {
  document.getElementById('chatInput').value = text;
  document.getElementById('chatInput').focus();
}

document.getElementById('apiKeyInput').addEventListener('input', function() {
  if (this.value.startsWith('sk-ant-')) {
    localStorage.setItem('eb_api_key', this.value);
    document.getElementById('apiNotice').style.display = 'none';
  }
});

const savedKey = localStorage.getItem('eb_api_key');
if (savedKey) {
  document.getElementById('apiKeyInput').value = savedKey;
  document.getElementById('apiNotice').style.display = 'none';
}

async function sendChat() {
  const input = document.getElementById('chatInput');
  const apiKey = document.getElementById('apiKeyInput').value.trim() || localStorage.getItem('eb_api_key') || '';
  const msg = input.value.trim();
  if (!msg) return;
  if (!apiKey || !apiKey.startsWith('sk-ant-')) {
    document.getElementById('apiNotice').style.display = 'block';
    document.getElementById('apiKeyInput').focus();
    return;
  }
  input.value = '';
  const box = document.getElementById('chatBox');
  const sendBtn = document.getElementById('chatSendBtn');
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.textContent = msg;
  box.appendChild(userDiv);
  const loadDiv = document.createElement('div');
  loadDiv.className = 'chat-msg ai loading';
  loadDiv.textContent = 'Thinking...';
  box.appendChild(loadDiv);
  box.scrollTop = box.scrollHeight;
  sendBtn.disabled = true;
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: "You are a friendly encouraging English language tutor. Help with grammar, vocabulary, idioms and conversation practice. Keep responses clear, concise and educational. Be warm and supportive. Keep responses under 200 words unless a detailed explanation is needed.",
        messages: [{ role: "user", content: msg }]
      })
    });
    const data = await response.json();
    const reply = data.content?.map(c => c.text || '').join('') || "Sorry I could not respond. Check your API key.";
    loadDiv.classList.remove('loading');
    loadDiv.textContent = reply;
  } catch (e) {
    loadDiv.classList.remove('loading');
    loadDiv.textContent = "⚠️ Could not connect. Check your API key and internet.";
  }
  sendBtn.disabled = false;
  box.scrollTop = box.scrollHeight;
}

renderWord();
renderQuestion();
renderFills();

