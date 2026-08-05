/* 
  3abqarino (عبقرينو) — Web Application Logic & ElevenLabs Speech Integration
*/

const ELEVENLABS_API_KEY = "sk_8590c52994c5ab131e76d0829898cdb69d30f9ed1df0c4c4";
const VOICE_ID = "UR972wNGq3zluze0LoIp"; // Custom/Adam Voice

// State
let userName = "بطل البرمجة";
let currentAudio = null;

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initQuiz();
});

// ── Screen Navigation ──
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
  }
}

// ── Step 1: Handle Name Submission & Trigger Greeting ──
async function handleNameSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('userNameInput');
  if (input && input.value.trim() !== '') {
    userName = input.value.trim();
  }

  // Update UI user name tags
  document.querySelectorAll('.display-user-name').forEach(el => el.textContent = userName);

  // Switch to Greeting Screen
  showScreen('screenGreeting');

  // Start 3abqarino Greeting Speech & Typing
  await triggerMascotGreeting(userName);
}

// ── Step 2: ElevenLabs Live Voice & Synced Typing ──
async function triggerMascotGreeting(name) {
  const speechBubbleText = document.getElementById('speechText');
  const waveBar = document.getElementById('voiceWaveBar');
  const continueBtn = document.getElementById('continueToDashBtn');
  
  if (continueBtn) continueBtn.style.display = 'none';
  
  // Display loading state until ElevenLabs audio arrives
  if (speechBubbleText) {
    speechBubbleText.innerHTML = '<span style="color: var(--accent-cyan); font-weight: 600;">عبقرينو بيجهز الكلام... ⏳</span>';
  }
  
  // Natural Egyptian conversational phrasing (like the videos)
  const fullText = `أهلاً بيك يا ${name}! أنا عبقْرينو، صاحبك ومساعدك الذكي في البرمجة. هكون معاك خطوة بخطوة عشان نعمل ألعاب وفيديوهات جامدة جداً سوا. جاهز تبدأ المغامرة معايا؟`;
  
  // Call ElevenLabs API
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
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.85
        }
      })
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs HTTP Error: ${response.status}`);
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    
    if (currentAudio) {
      currentAudio.pause();
    }
    
    currentAudio = new Audio(audioUrl);
    // Standard normal speed (1.0x) to preserve the high quality voice depth from the videos
    currentAudio.playbackRate = 1.0;
    
    // Start audio & wave animation
    if (waveBar) waveBar.classList.add('speaking');
    currentAudio.play();
    
    // Synced typing effect matching standard natural speech speed
    typeTextEffect(speechBubbleText, fullText, 45);
    
    currentAudio.onended = () => {
      if (waveBar) waveBar.classList.remove('speaking');
      if (continueBtn) continueBtn.style.display = 'flex';
    };
    
  } catch (err) {
    console.warn("Speech API fallback or error:", err);
    if (waveBar) waveBar.classList.add('speaking');
    typeTextEffect(speechBubbleText, fullText, 45);
    setTimeout(() => {
      if (waveBar) waveBar.classList.remove('speaking');
      if (continueBtn) continueBtn.style.display = 'flex';
    }, 6000);
  }
}

// Typing Text Effect Helper
function typeTextEffect(element, text, speed) {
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

// Proceed from Greeting to Dashboard
function goToDashboard() {
  if (currentAudio) {
    currentAudio.pause();
  }
  showScreen('screenDashboard');
}

// ── Tab Switching Logic ──
function initNavigation() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));

      btn.classList.add('active');
      const targetView = document.getElementById(btn.dataset.tab);
      if (targetView) {
        targetView.classList.add('active');
      }
    });
  });
}

// ── Playlist Video Swapper ──
function playLesson(videoSrc, title, desc, element) {
  const player = document.getElementById('mainCourseVideo');
  const titleEl = document.getElementById('videoTitle');
  const descEl = document.getElementById('videoDesc');

  if (player) {
    player.src = videoSrc;
    player.play();
  }
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;

  document.querySelectorAll('.lesson-item').forEach(item => item.classList.remove('active'));
  if (element) element.classList.add('active');
}

// ── Interactive Quiz Logic ──
function initQuiz() {
  const options = document.querySelectorAll('.option-btn');
  const quizFeedback = document.getElementById('quizFeedback');

  options.forEach(opt => {
    opt.addEventListener('click', () => {
      options.forEach(o => {
        o.classList.remove('correct', 'wrong');
        o.disabled = true;
      });

      const isCorrect = opt.dataset.correct === "true";
      if (isCorrect) {
        opt.classList.add('correct');
        if (quizFeedback) {
          quizFeedback.innerHTML = `<span style="color: var(--accent-emerald);">إجابة ممتازة يا بطل! 🎉 الـ range(3) بتطبع الأرقام 0 و 1 و 2.</span>`;
        }
      } else {
        opt.classList.add('wrong');
        const correctOpt = document.querySelector('.option-btn[data-correct="true"]');
        if (correctOpt) correctOpt.classList.add('correct');
        if (quizFeedback) {
          quizFeedback.innerHTML = `<span style="color: var(--accent-rose);">إجابة قريبة! 💡 الإجابة الصحيحة هي 0، 1، 2 لأن بايثون بيبدأ من 0.</span>`;
        }
      }
    });
  });
}
