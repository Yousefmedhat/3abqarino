/*
  3abqarino (عبقرينو) V2 — Application Logic
  Login, Walkthrough Voice, Navigation, Quiz, Chat, IDE
*/

const ELEVENLABS_API_KEY = "sk_3f66a9db306f19a96d5d42040bddf52266ace8db88c5a7bc";
const VOICE_ID = "UR972wNGq3zluze0LoIp";

let userName = "";
let userGender = "boy";
let currentAudio = null;

function selectGender(gender) {
  userGender = gender;
  document.querySelectorAll('.gender-option').forEach(el => el.classList.remove('active'));
  if (gender === 'girl') {
    const opt = document.getElementById('optGirl');
    if (opt) opt.classList.add('active');
  } else {
    const opt = document.getElementById('optBoy');
    if (opt) opt.classList.add('active');
  }
}

// ── Lesson Data (for switching content per course) ──
const lessonData = [
  {
    title: 'الـ For Loop — التكرار على مجموعة بيانات',
    video: 'assets/videos/loops_demo.mp4',
    code: `<span class="cm"># الـ For Loop</span>\n\ncolors = [<span class="str">'Red'</span>, <span class="str">'Green'</span>, <span class="str">'Blue'</span>]\n\n<span class="kw">for</span> color <span class="kw">in</span> colors:\n    <span class="fn">print</span>(color)`,
    output: `>>> colors = ['Red', 'Green', 'Blue']\n>>> for color in colors:\n...     print(color)\nRed\nGreen\nBlue\n>>>`
  },
  {
    title: 'أنواع البيانات — Data Types في بايثون',
    video: 'assets/videos/datatypes_demo.mp4',
    code: `<span class="cm"># أنواع البيانات في بايثون</span>\n\nname = <span class="str">"يوسف"</span>    <span class="cm"># String</span>\nage = <span class="num">14</span>          <span class="cm"># Integer</span>\nheight = <span class="num">1.65</span>     <span class="cm"># Float</span>\nis_coder = <span class="kw">True</span>   <span class="cm"># Boolean</span>\n\n<span class="fn">print</span>(<span class="fn">type</span>(name))\n<span class="fn">print</span>(<span class="fn">type</span>(age))`,
    output: `>>> print(type(name))\n<class 'str'>\n>>> print(type(age))\n<class 'int'>\n>>> print(type(height))\n<class 'float'>\n>>> print(type(is_coder))\n<class 'bool'>\n>>>`
  },
  {
    title: 'الدوال Functions في بايثون',
    video: 'assets/videos/functions_demo.mp4',
    code: `<span class="cm"># الدوال في بايثون</span>\n\n<span class="kw">def</span> <span class="fn">greet</span>(name):\n    <span class="fn">print</span>(<span class="str">f"Hello {name}!"</span>)\n\n<span class="fn">greet</span>(<span class="str">"Yousef"</span>)`,
    output: `>>> greet("Yousef")\nHello Yousef!\n>>>`
  }
];

// ══════════════════════════════════
// LOGIN & WALKTHROUGH
// ══════════════════════════════════

function handleLogin(event) {
  event.preventDefault();
  const input = document.getElementById('loginNameInput');
  if (input && input.value.trim() !== '') {
    userName = input.value.trim();
  } else {
    userName = userGender === 'girl' ? 'بطلة البرمجة' : 'بطل البرمجة';
  }

  // Update all user name displays across the app
  document.querySelectorAll('.user-name-display').forEach(el => el.textContent = userName);

  // Update avatars and user titles based on gender
  const avatarSrc = userGender === 'girl' ? 'Sherman_girl.png' : 'Sherman.webp';
  const userLevelText = userGender === 'girl' ? '⭐ المستوى 5 — مبرمجة صاعدة' : '⭐ المستوى 5 — مبرمج صاعد';

  document.querySelectorAll('.sidebar-user img, .profile-avatar img').forEach(img => {
    img.src = avatarSrc;
  });

  const levelEl = document.querySelector('.sidebar-user-level');
  if (levelEl) levelEl.textContent = userLevelText;

  // Hide login, show walkthrough
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('walkthroughScreen').style.display = 'flex';

  // Start the walkthrough voice
  startWalkthrough();
}

async function startWalkthrough() {
  const speechEl = document.getElementById('wtSpeechText');
  const waveBar = document.getElementById('wtWaveBar');
  const skipBtn = document.getElementById('wtSkipBtn');

  const isGirl = userGender === 'girl';
  const fullText = isGirl
    ? `أهلاً بيكي يا ${userName}! أنا عبقرينو، مساعدك الذكي في البرمجة. هكون معاكِ طول الرحلة، هنتعلم سوا خطوة بخطوة. هعملك فيديوهات مخصوصة تشرحلك كل حاجة بطريقة ممتعة. وكمان تقدري تتكلمي معايا لايف وتسأليني أي سؤال مش فاهماه، وهشرحهولك فوراً. وهعملك كويزات وتمارين عشان نتأكد إنك فاهمة كويس. وكمان هتابع مواعيدك وهفكركِ بالمذاكرة. جاهزة نبدأ المغامرة؟`
    : `أهلاً بيك يا ${userName}! أنا عبقرينو، مساعدك الذكي في البرمجة. هكون معاك طول الرحلة، هنتعلم سوا خطوة بخطوة. هعملك فيديوهات مخصوصة تشرحلك كل حاجة بطريقة ممتعة. وكمان تقدر تتكلم معايا لايف وتسألني أي سؤال مش فاهمه، وهشرحهولك فوراً. وهعملك كويزات وتمارين عشان نتأكد إنك فاهم كويس. وكمان هتابع مواعيدك وهفكرك بالمذاكرة. جاهز نبدأ المغامرة؟`;

  // Show loading state
  if (speechEl) speechEl.innerHTML = '<span style="color: var(--accent-blue);">عبقرينو بيجهز الكلام... ⏳</span>';


  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text: fullText,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.45, similarity_boost: 0.85 }
      })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    if (currentAudio) currentAudio.pause();
    currentAudio = new Audio(audioUrl);
    currentAudio.playbackRate = 1.0;

    // Start audio + wave animation + typing
    if (waveBar) waveBar.classList.add('speaking');
    currentAudio.play();
    typeText(speechEl, fullText, 45);

    currentAudio.onended = () => {
      if (waveBar) waveBar.classList.remove('speaking');
      if (skipBtn) { skipBtn.textContent = 'يلا نبدأ! 🚀'; skipBtn.style.opacity = '1'; }
    };

  } catch (err) {
    console.warn('Voice API error:', err);
    // Fallback: just type the text
    if (waveBar) waveBar.classList.add('speaking');
    typeText(speechEl, fullText, 45);
    setTimeout(() => {
      if (waveBar) waveBar.classList.remove('speaking');
      if (skipBtn) { skipBtn.textContent = 'يلا نبدأ! 🚀'; skipBtn.style.opacity = '1'; }
    }, 6000);
  }

  // Make skip button visible immediately (faded) so user can skip
  if (skipBtn) { skipBtn.style.display = 'inline-flex'; skipBtn.style.opacity = '0.6'; }
}

function typeText(element, text, speed) {
  let i = 0;
  element.textContent = '';
  const timer = setInterval(() => {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
    } else {
      clearInterval(timer);
    }
  }, speed);
}

function enterApp() {
  if (currentAudio) currentAudio.pause();
  document.getElementById('walkthroughScreen').style.display = 'none';
  document.getElementById('appShellMain').style.display = 'flex';
}

// ══════════════════════════════════
// NAVIGATION
// ══════════════════════════════════

function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const page = document.getElementById(pageId);
  if (page) page.classList.add('active');

  const nav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (nav) nav.classList.add('active');

  const bc = document.getElementById('breadcrumb');
  const names = {
    'pageDashboard': 'الرئيسية',
    'pageCourses': 'الكورسات',
    'pageLesson': 'الدرس',
    'pagePractice': 'التمارين',
    'pageTutor': 'عبقرينو لايف',
    'pageProfile': 'الملف الشخصي'
  };
  if (bc) bc.innerHTML = `الرئيسية / <span class="bc-active">${names[pageId] || ''}</span>`;
}

function openLesson(courseIdx) {
  const data = lessonData[courseIdx] || lessonData[0];

  // Update lesson title
  const titleEl = document.getElementById('lessonTitle');
  if (titleEl) titleEl.textContent = data.title;

  // Update video source
  const videoEl = document.getElementById('lessonVideo');
  if (videoEl) {
    videoEl.src = data.video;
    videoEl.load();
  }

  // Update IDE code
  const ideEditor = document.getElementById('ideEditor');
  if (ideEditor) ideEditor.innerHTML = data.code;

  // Reset output
  const output = document.getElementById('ideOutput');
  if (output) output.innerHTML = '<span style="color: var(--text-muted);">اضغط "شغّل الكود" لرؤية النتيجة...</span>';

  // Store current lesson index for run button
  window._currentLessonIdx = courseIdx;

  navigateTo('pageLesson');
}

// ══════════════════════════════════
// INIT
// ══════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Sidebar nav
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.page;
      if (target) navigateTo(target);
    });
  });

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // Lesson tabs
  document.querySelectorAll('.lesson-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.lesson-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.lesson-tab-content').forEach(c => c.style.display = 'none');
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.style.display = 'block';
    });
  });

  initQuiz();
  initIDE();
  initChat();
});

// ══════════════════════════════════
// MOCK IDE
// ══════════════════════════════════

function initIDE() {
  const runBtn = document.getElementById('runCodeBtn');
  const output = document.getElementById('ideOutput');
  if (!runBtn || !output) return;

  runBtn.addEventListener('click', () => {
    output.textContent = '>>> Running...\n';
    runBtn.disabled = true;
    runBtn.textContent = '⏳ جاري التنفيذ...';

    const idx = window._currentLessonIdx || 0;
    const data = lessonData[idx] || lessonData[0];

    setTimeout(() => {
      output.textContent = data.output;
      runBtn.disabled = false;
      runBtn.innerHTML = '▶ شغّل الكود';
    }, 1200);
  });
}

// ══════════════════════════════════
// QUIZ
// ══════════════════════════════════

const quizData = [
  {
    q: 'ما هو ناتج تنفيذ الكود التالي؟',
    code: 'for i in range(3):\n    print(i)',
    options: ['1 ، 2 ، 3', '0 ، 1 ، 2', '0 ، 1 ، 2 ، 3', '1 ، 2'],
    correct: 1,
    explanation: 'الـ range(3) بتبدأ من 0 وبتوقف قبل 3، يعني بتطبع 0، 1، 2.'
  },
  {
    q: 'أنهي نوع بيانات بيمثل الجملة "Hello" في بايثون؟',
    code: null,
    options: ['Integer', 'String', 'Boolean', 'Float'],
    correct: 1,
    explanation: 'أي حاجة بين علامتي تنصيص "" بتكون من نوع String أو نص.'
  },
  {
    q: 'إيه اللي هيحصل لو نسيت تزود العداد في الـ while loop؟',
    code: 'count = 1\nwhile count <= 3:\n    print(count)',
    options: ['هيطبع 1, 2, 3', 'مش هيطبع حاجة', 'Infinite Loop (تكرار لا نهائي)', 'Error'],
    correct: 2,
    explanation: 'لما بننسى نزود العداد الشرط بيفضل True على طول وبندخل في Infinite Loop!'
  }
];

let currentQuestion = 0;

function initQuiz() { renderQuestion(); }

function renderQuestion() {
  if (currentQuestion >= quizData.length) { showQuizResults(); return; }

  const q = quizData[currentQuestion];
  const qText = document.getElementById('quizQuestionText');
  const qCode = document.getElementById('quizCodeBlock');
  const qOpts = document.getElementById('quizOptions');
  const qExpl = document.getElementById('quizExplanation');
  const qNext = document.getElementById('quizNextBtn');
  const qProg = document.getElementById('quizProgressText');
  const qFill = document.getElementById('quizProgressFill');

  if (qText) qText.textContent = q.q;
  if (qCode) {
    if (q.code) { qCode.textContent = q.code; qCode.style.display = 'block'; }
    else { qCode.style.display = 'none'; }
  }
  if (qExpl) { qExpl.classList.remove('show'); qExpl.textContent = ''; }
  if (qNext) qNext.classList.remove('show');
  if (qProg) qProg.textContent = `سؤال ${currentQuestion + 1} من ${quizData.length}`;
  if (qFill) qFill.style.width = `${((currentQuestion) / quizData.length) * 100}%`;

  if (qOpts) {
    qOpts.innerHTML = '';
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleQuizAnswer(i));
      qOpts.appendChild(btn);
    });
  }
}

function handleQuizAnswer(idx) {
  const q = quizData[currentQuestion];
  const opts = document.querySelectorAll('.quiz-opt');
  const qExpl = document.getElementById('quizExplanation');
  const qNext = document.getElementById('quizNextBtn');

  opts.forEach((o, i) => {
    o.classList.add('disabled');
    if (i === q.correct) o.classList.add('correct');
    if (i === idx && idx !== q.correct) o.classList.add('wrong');
  });

  if (qExpl) {
    qExpl.textContent = (idx === q.correct ? '✅ إجابة ممتازة يا بطل! ' : '💡 ') + q.explanation;
    qExpl.classList.add('show');
  }
  if (qNext) qNext.classList.add('show');
}

function nextQuestion() { currentQuestion++; renderQuestion(); }

function showQuizResults() {
  const container = document.getElementById('quizContainer');
  if (container) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px 20px;">
        <div style="font-size: 4rem; margin-bottom: 16px;">🎉</div>
        <h2 style="font-size: 1.6rem; font-weight: 900; margin-bottom: 8px;">أحسنت يا بطل!</h2>
        <p style="color: var(--text-secondary); margin-bottom: 24px;">خلّصت الكويز بتاع الـ Loops — استمر كده!</p>
        <div style="display: flex; justify-content: center; gap: 16px;">
          <button class="btn btn-blue" onclick="currentQuestion=0;location.reload();">أعد الاختبار</button>
          <button class="btn btn-ghost" onclick="navigateTo('pageDashboard')">الرئيسية</button>
        </div>
      </div>
    `;
  }
}

// ══════════════════════════════════
// CHAT
// ══════════════════════════════════

function initChat() {
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSendBtn');
  if (!input || !sendBtn) return;

  const send = () => {
    const text = input.value.trim();
    if (!text) return;
    addChatMessage(text, 'user');
    input.value = '';
    setTimeout(() => {
      addChatMessage('سؤال جميل! خليني أشرحلك الموضوع ده بطريقة بسيطة...', 'bot');
    }, 1000);
  };

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      input.value = chip.textContent.trim();
      send();
    });
  });
}

function addChatMessage(text, sender) {
  const container = document.getElementById('chatMessages');
  if (!container) return;
  const msg = document.createElement('div');
  msg.className = `chat-msg ${sender}`;
  if (sender === 'bot') {
    msg.innerHTML = `<img src="Sherman.webp" class="chat-msg-avatar" alt="عبقرينو"><div class="chat-bubble">${text}</div>`;
  } else {
    msg.innerHTML = `<div class="chat-msg-avatar user-avatar">أنا</div><div class="chat-bubble">${text}</div>`;
  }
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}
