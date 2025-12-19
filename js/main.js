// ===== SafeTeen Main JavaScript =====

// DOM Ready
document.addEventListener('DOMContentLoaded', function () {
  initNavigation();
  initThemeToggle();
  initAnimations();
  initAgeSelection();
  initChatbot();
  initQnA();
  initVideoCall();
  initForms();
});

// Cleanup media on page unload
window.addEventListener('beforeunload', function () {
  if (typeof endVideoCall === 'function') {
    endVideoCall();
  }
});

// ===== Navigation =====
function initNavigation() {
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      mobileMenuBtn.classList.toggle('active');
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href').includes(currentPage)) {
      link.classList.add('active');
    }
  });
}

// ===== Theme Toggle =====
function initThemeToggle() {
  const themeToggle = document.querySelector('.theme-toggle');
  if (!themeToggle) return;

  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggle.innerHTML = newTheme === 'dark' ? '🌙' : '☀️';
  });
}

// ===== Scroll Animations =====
function initAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-slideUp');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.card, .feature-card, .stat-card').forEach(el => {
    observer.observe(el);
  });
}

// ===== Age Selection =====
function initAgeSelection() {
  const ageCards = document.querySelectorAll('.age-card');
  const continueBtn = document.getElementById('age-continue-btn');

  ageCards.forEach(card => {
    card.addEventListener('click', () => {
      ageCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      const ageGroup = card.dataset.age;
      sessionStorage.setItem('ageGroup', ageGroup);

      if (continueBtn) {
        continueBtn.disabled = false;
        continueBtn.classList.remove('btn-secondary');
        continueBtn.classList.add('btn-primary');
      }
    });
  });

  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      const selectedAge = sessionStorage.getItem('ageGroup');
      if (selectedAge) {
        window.location.href = 'dashboard.html';
      }
    });
  }
}

// ===== Chatbot =====
const chatbotData = {
  start: {
    message: "Hi there! 👋 I'm here to help you understand your body better. This is a safe, anonymous space. Everything here is educational - not medical advice. What would you like to learn about today?",
    options: [
      { text: "Physical changes", next: "physical" },
      { text: "Emotional changes", next: "emotional" },
      { text: "Hygiene & health", next: "hygiene" },
      { text: "Something else", next: "other" }
    ]
  },
  physical: {
    message: "Physical changes during puberty are completely normal! Your body is growing and developing. Are you experiencing any of these?",
    options: [
      { text: "Height/weight changes", next: "physical_height" },
      { text: "Skin changes (acne)", next: "physical_skin" },
      { text: "Voice changes", next: "physical_voice" },
      { text: "Something different", next: "physical_other" }
    ]
  },
  physical_height: {
    message: "✅ This is completely normal! During puberty, you might grow quickly (growth spurts) or feel like you're growing slower than others. Everyone develops at their own pace. This usually happens between ages 10-16 for girls and 12-18 for boys.",
    options: [
      { text: "Learn more", next: "physical_height_more" },
      { text: "Ask something else", next: "start" }
    ]
  },
  physical_height_more: {
    message: "Growth patterns vary widely:\n\n• Girls typically grow fastest between 10-14\n• Boys typically grow fastest between 12-16\n• Final height is influenced by genetics\n• Good nutrition and sleep help healthy growth\n\n💡 Tip: If you're concerned about your growth, a doctor can help!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  physical_skin: {
    message: "✅ Acne and skin changes are very common during puberty! Hormones cause your skin to produce more oil, which can lead to pimples. About 85% of teens experience acne - you're not alone!",
    options: [
      { text: "Tips to manage", next: "physical_skin_tips" },
      { text: "When to see a doctor", next: "physical_skin_doctor" },
      { text: "Ask something else", next: "start" }
    ]
  },
  physical_skin_tips: {
    message: "Here are some gentle skincare tips:\n\n• Wash your face twice daily with mild cleanser\n• Don't pop pimples (it can cause scarring)\n• Keep hair clean and off your face\n• Drink plenty of water\n• Eat a balanced diet\n• Change pillowcases regularly\n\n💡 Most acne improves in late teens/early twenties!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  physical_skin_doctor: {
    message: "⚠️ Consider seeing a doctor if:\n\n• Acne is painful or cystic\n• Over-the-counter treatments don't help\n• Acne is affecting your confidence\n• You notice scarring\n\nA dermatologist can provide safe, effective treatments!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  physical_voice: {
    message: "✅ Voice changes are normal, especially for boys! The voice box (larynx) grows larger during puberty, causing the voice to deepen. Sometimes it might 'crack' or squeak - this is temporary!",
    options: [
      { text: "Tell me more", next: "physical_voice_more" },
      { text: "Ask something else", next: "start" }
    ]
  },
  physical_voice_more: {
    message: "About voice changes:\n\n• Usually happens between ages 12-16 for boys\n• Girls' voices also deepen slightly\n• Voice cracking is temporary (few months)\n• Final voice develops by late teens\n\n💡 This is completely natural - every adult went through this!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  physical_other: {
    message: "There are many physical changes during puberty. Some common ones include:\n\n• Body hair growth\n• Body odor changes\n• Breast development (all genders)\n• Menstruation (periods)\n• Muscle development\n\nAll of these are completely normal!",
    options: [
      { text: "Tell me about menstruation", next: "menstruation" },
      { text: "Tell me about body hair", next: "body_hair" },
      { text: "Back to start", next: "start" }
    ]
  },
  menstruation: {
    message: "✅ Menstruation (periods) is a natural, healthy process! It usually starts between ages 9-16. The average cycle is 28 days, but it can vary from 21-35 days. Periods typically last 3-7 days.",
    options: [
      { text: "Is irregular period normal?", next: "menstruation_irregular" },
      { text: "Managing period pain", next: "menstruation_pain" },
      { text: "Back to start", next: "start" }
    ]
  },
  menstruation_irregular: {
    message: "✅ Yes! Irregular periods are very common, especially in the first 1-2 years. Your body is still adjusting.\n\n⚠️ See a doctor if:\n• No period by age 16\n• Periods suddenly stop for 3+ months\n• Extremely heavy bleeding\n• Severe pain that affects daily life",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  menstruation_pain: {
    message: "Mild cramps are normal. Here are some tips:\n\n• Use a heating pad on your lower belly\n• Light exercise can help\n• Stay hydrated\n• Over-the-counter pain relievers (with adult guidance)\n• Rest when needed\n\n⚠️ See a doctor if pain is severe or affects daily activities.",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  body_hair: {
    message: "✅ Body hair is completely normal! It can appear in underarms, legs, face, and pubic area. Everyone has different amounts - this is determined by genetics. There's no 'right' amount of body hair.",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  emotional: {
    message: "Emotional changes are just as important as physical ones! During puberty, hormones can affect your mood. What are you experiencing?",
    options: [
      { text: "Mood swings", next: "emotional_mood" },
      { text: "Stress or anxiety", next: "emotional_stress" },
      { text: "Feeling different", next: "emotional_different" },
      { text: "Something else", next: "start" }
    ]
  },
  emotional_mood: {
    message: "✅ Mood swings are very common during puberty! Hormonal changes can make you feel happy one moment and upset the next. This is temporary and usually improves as you get older.",
    options: [
      { text: "Tips to manage", next: "emotional_mood_tips" },
      { text: "When to seek help", next: "emotional_help" },
      { text: "Back to start", next: "start" }
    ]
  },
  emotional_mood_tips: {
    message: "Here are some helpful strategies:\n\n• Regular exercise releases 'feel-good' hormones\n• Get enough sleep (8-10 hours for teens)\n• Talk to someone you trust\n• Practice deep breathing\n• Write in a journal\n• Eat balanced meals\n• Limit social media if it affects your mood",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  emotional_stress: {
    message: "Feeling stressed is normal, but managing it is important. What's making you feel stressed?",
    options: [
      { text: "School pressure", next: "stress_school" },
      { text: "Social situations", next: "stress_social" },
      { text: "Body image", next: "stress_body" },
      { text: "Other", next: "emotional_help" }
    ]
  },
  stress_school: {
    message: "Academic pressure is very common:\n\n• Break tasks into smaller steps\n• Create a study schedule\n• Take regular breaks\n• Ask for help when needed\n• Remember: grades don't define you!\n\n💡 If stress feels overwhelming, talk to a counselor.",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  stress_social: {
    message: "Social situations can be challenging:\n\n• It's okay to feel nervous\n• Quality over quantity in friendships\n• You don't need everyone to like you\n• Practice saying 'no' when uncomfortable\n• True friends accept you as you are\n\n💡 Social skills improve with practice and time!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  stress_body: {
    message: "Body image concerns are very common during puberty:\n\n• Everyone's body is different and changes at different rates\n• What you see in media is often edited\n• Focus on what your body can DO, not just how it looks\n• Avoid comparing yourself to others\n• Speak kindly to yourself\n\n⚠️ If thoughts about your body are causing distress, please talk to a trusted adult.",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  emotional_different: {
    message: "It's common to feel 'different' during puberty. You might be questioning your identity, interests, or where you fit in. This is a normal part of growing up!\n\n💡 Remember: Being different isn't bad - it's what makes you unique!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  emotional_help: {
    message: "🚨 Your mental health matters!\n\nPlease reach out if you're experiencing:\n• Persistent sadness (2+ weeks)\n• Thoughts of self-harm\n• Losing interest in everything\n• Severe anxiety\n• Feeling hopeless\n\n📞 iCall: 9152987821\n📞 Vandrevala Foundation: 1860-2662-345\n📞 NIMHANS: 080-46110007",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  hygiene: {
    message: "Good hygiene is important during puberty as your body changes! What would you like to know about?",
    options: [
      { text: "Body odor", next: "hygiene_odor" },
      { text: "Skin care", next: "physical_skin" },
      { text: "Dental hygiene", next: "hygiene_dental" },
      { text: "Back to start", next: "start" }
    ]
  },
  hygiene_odor: {
    message: "✅ Body odor is normal during puberty!\n\nTips to manage:\n• Shower daily\n• Use deodorant/antiperspirant\n• Wear clean clothes\n• Natural fabrics (cotton) help\n• Change clothes after exercise\n\n💡 Everyone has some body odor - it's completely natural!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  hygiene_dental: {
    message: "Dental hygiene is important:\n\n• Brush twice daily (2 minutes)\n• Floss once a day\n• Limit sugary foods and drinks\n• Visit dentist every 6 months\n• Replace toothbrush every 3 months\n\n💡 Good dental habits now = healthy teeth for life!",
    options: [
      { text: "Back to start", next: "start" }
    ]
  },
  other: {
    message: "I understand you might have questions that don't fit the categories. Remember, this is a safe space. You can:\n\n• Go back and explore topics\n• Visit our Q&A section for more\n• Check Emergency Help if urgent\n\nWould you like to explore something?",
    options: [
      { text: "Physical changes", next: "physical" },
      { text: "Emotional changes", next: "emotional" },
      { text: "Hygiene & health", next: "hygiene" }
    ]
  }
};

let currentChatState = 'start';

function initChatbot() {
  // OLD CHATBOT - Disabled. New chatbot is in chat.js
  // The new chat.js handles both manual and AI modes
  return;
}

function displayBotMessage(data) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;

  const messageDiv = document.createElement('div');
  messageDiv.className = 'chat-message bot';

  let optionsHTML = '';
  if (data.options) {
    optionsHTML = '<div class="chat-options">';
    data.options.forEach(opt => {
      optionsHTML += `<button class="chat-option" onclick="handleChatOption('${opt.next}')">${opt.text}</button>`;
    });
    optionsHTML += '</div>';
  }

  messageDiv.innerHTML = `
    <p>${data.message.replace(/\n/g, '<br>')}</p>
    ${optionsHTML}
  `;

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleChatOption(nextState) {
  const chatMessages = document.getElementById('chat-messages');

  // Disable previous options
  document.querySelectorAll('.chat-option').forEach(btn => {
    btn.disabled = true;
    btn.style.opacity = '0.5';
  });

  // Show user's choice
  const userMsg = document.createElement('div');
  userMsg.className = 'chat-message user';
  const selectedOption = chatbotData[currentChatState].options.find(o => o.next === nextState);
  userMsg.innerHTML = `<p>${selectedOption.text}</p>`;
  chatMessages.appendChild(userMsg);

  // Update state and show next message
  currentChatState = nextState;
  setTimeout(() => {
    displayBotMessage(chatbotData[nextState]);
  }, 500);
}

// Make function global
window.handleChatOption = handleChatOption;

// ===== Q&A =====
const sampleQuestions = [
  {
    id: 1,
    question: "Is it normal to feel confused about growing up?",
    answer: "Absolutely! Feeling confused or overwhelmed during puberty is completely normal. Your body and mind are going through many changes. It's okay to have questions and to feel uncertain sometimes.",
    votes: 47,
    category: "emotional"
  },
  {
    id: 2,
    question: "Why do I feel tired all the time?",
    answer: "During puberty, your body needs more sleep (8-10 hours). Growth and hormonal changes require extra energy. Make sure you're getting enough rest, eating well, and staying active. If fatigue persists, consider talking to a doctor.",
    votes: 35,
    category: "physical"
  },
  {
    id: 3,
    question: "Is it okay to not want to date?",
    answer: "Yes, 100%! There's no 'right' age to start dating or having crushes. Everyone develops at their own pace. Focus on what feels comfortable for you.",
    votes: 62,
    category: "emotional"
  },
  {
    id: 4,
    question: "How do I talk to my parents about personal things?",
    answer: "Start with topics you're more comfortable with. Choose a calm moment. You can also write a letter if talking feels hard. Remember, adults were once teens too - they understand more than you might think!",
    votes: 28,
    category: "emotional"
  },
  {
    id: 5,
    question: "Are mood swings normal?",
    answer: "Very normal! Hormonal changes during puberty can cause mood swings. You might feel happy one moment and upset the next. This usually stabilizes as you get older. Exercise, sleep, and talking to someone can help.",
    votes: 54,
    category: "emotional"
  }
];

function initQnA() {
  const qaContainer = document.getElementById('qa-container');
  if (!qaContainer) return;

  const savedQuestions = JSON.parse(localStorage.getItem('safeteen_questions') || '[]');
  const allQuestions = [...sampleQuestions, ...savedQuestions];

  renderQuestions(allQuestions);

  // Handle new question submission
  const qaForm = document.getElementById('qa-form');
  if (qaForm) {
    qaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('qa-input');
      if (input.value.trim()) {
        const newQuestion = {
          id: Date.now(),
          question: input.value.trim(),
          answer: "Thank you for your question! Our moderators will review and provide an answer soon. In the meantime, you might find helpful information in our Chatbot or Myth vs Fact sections.",
          votes: 0,
          category: "pending",
          isNew: true
        };

        savedQuestions.push(newQuestion);
        localStorage.setItem('safeteen_questions', JSON.stringify(savedQuestions));

        renderQuestions([...sampleQuestions, ...savedQuestions]);
        input.value = '';

        showAlert('Your question has been submitted anonymously!', 'success');
      }
    });
  }
}

function renderQuestions(questions) {
  const qaContainer = document.getElementById('qa-container');
  if (!qaContainer) return;

  qaContainer.innerHTML = questions.map(q => `
    <div class="card qa-card">
      ${q.isNew ? '<span class="card-badge new">New</span>' : ''}
      <p class="qa-question">${q.question}</p>
      <p class="qa-answer">${q.answer}</p>
      <div class="qa-actions">
        <button class="qa-vote ${isVoted(q.id) ? 'active' : ''}" onclick="voteQuestion(${q.id})">
          👍 <span id="votes-${q.id}">${q.votes}</span> helpful
        </button>
        <button class="qa-vote" onclick="reportQuestion(${q.id})">
          🚩 Report
        </button>
      </div>
    </div>
  `).join('');
}

function voteQuestion(id) {
  const votedQuestions = JSON.parse(localStorage.getItem('safeteen_votes') || '[]');

  if (votedQuestions.includes(id)) {
    showAlert('You have already voted on this question', 'warning');
    return;
  }

  votedQuestions.push(id);
  localStorage.setItem('safeteen_votes', JSON.stringify(votedQuestions));

  const voteSpan = document.getElementById(`votes-${id}`);
  if (voteSpan) {
    voteSpan.textContent = parseInt(voteSpan.textContent) + 1;
  }

  document.querySelector(`[onclick="voteQuestion(${id})"]`).classList.add('active');
}

function isVoted(id) {
  const votedQuestions = JSON.parse(localStorage.getItem('safeteen_votes') || '[]');
  return votedQuestions.includes(id);
}

function reportQuestion(id) {
  showAlert('Thank you for reporting. Our moderators will review this.', 'info');
}

window.voteQuestion = voteQuestion;
window.reportQuestion = reportQuestion;

// ===== Video Call =====
let videoStream = null;
let callTimer = null;
let callSeconds = 0;
let isMuted = false;
let isCameraOff = false;

function initVideoCall() {
  const startCallBtn = document.getElementById('start-call-btn');
  const endCallBtn = document.getElementById('end-call-btn');
  const videoFeed = document.getElementById('video-feed');
  const faceBlurToggle = document.getElementById('face-blur-toggle');

  if (!startCallBtn) return;

  startCallBtn.addEventListener('click', startVideoCall);

  if (endCallBtn) {
    endCallBtn.addEventListener('click', endVideoCall);
  }

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyVideoFilter(btn.dataset.filter);
    });
  });

  // Voice modifier buttons
  document.querySelectorAll('.voice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.voice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showAlert(`Voice modifier: ${btn.dataset.voice} activated`, 'info');
    });
  });

  // Face blur toggle
  if (faceBlurToggle) {
    faceBlurToggle.addEventListener('change', () => {
      if (faceBlurToggle.checked) {
        videoFeed.classList.add('filter-blur');
      } else {
        videoFeed.classList.remove('filter-blur');
      }
    });
  }
}

function toggleMute() {
  const muteBtn = document.getElementById('mute-btn');
  if (!videoStream) return;

  isMuted = !isMuted;

  // Toggle audio tracks
  videoStream.getAudioTracks().forEach(track => {
    track.enabled = !isMuted;
  });

  // Update button appearance
  if (isMuted) {
    muteBtn.textContent = '🔇';
    muteBtn.classList.add('btn-muted');
    showAlert('Microphone muted', 'info');
  } else {
    muteBtn.textContent = '🎤';
    muteBtn.classList.remove('btn-muted');
    showAlert('Microphone unmuted', 'success');
  }
}

function toggleCamera() {
  const cameraBtn = document.getElementById('camera-btn');
  const videoFeed = document.getElementById('video-feed');
  if (!videoStream) return;

  isCameraOff = !isCameraOff;

  // Toggle video tracks
  videoStream.getVideoTracks().forEach(track => {
    track.enabled = !isCameraOff;
  });

  // Update button appearance and video visibility
  if (isCameraOff) {
    cameraBtn.textContent = '🚫';
    cameraBtn.classList.add('btn-muted');
    videoFeed.style.opacity = '0.3';
    showAlert('Camera hidden', 'info');
  } else {
    cameraBtn.textContent = '📷';
    cameraBtn.classList.remove('btn-muted');
    videoFeed.style.opacity = '1';
    showAlert('Camera visible', 'success');
  }
}

async function startVideoCall() {
  const videoFeed = document.getElementById('video-feed');
  const videoPlaceholder = document.getElementById('video-placeholder');
  const startCallBtn = document.getElementById('start-call-btn');
  const endCallBtn = document.getElementById('end-call-btn');
  const videoControls = document.querySelector('.video-controls');

  try {
    videoStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
      audio: true
    });

    videoFeed.srcObject = videoStream;
    videoFeed.style.display = 'block';
    videoFeed.style.opacity = '1';
    if (videoPlaceholder) videoPlaceholder.style.display = 'none';
    startCallBtn.style.display = 'none';
    endCallBtn.style.display = 'inline-flex';
    if (videoControls) videoControls.style.display = 'flex';

    // Reset mute/camera states
    isMuted = false;
    isCameraOff = false;

    // Start timer
    callSeconds = 0;
    callTimer = setInterval(updateCallTimer, 1000);

    showAlert('Call connected! Remember, your privacy is protected.', 'success');

  } catch (err) {
    console.error('Error accessing camera:', err);
    showAlert('Unable to access camera. Please check permissions.', 'danger');
  }
}

function endVideoCall() {
  const videoFeed = document.getElementById('video-feed');
  const videoPlaceholder = document.getElementById('video-placeholder');
  const startCallBtn = document.getElementById('start-call-btn');
  const endCallBtn = document.getElementById('end-call-btn');
  const videoControls = document.querySelector('.video-controls');
  const muteBtn = document.getElementById('mute-btn');
  const cameraBtn = document.getElementById('camera-btn');

  // AGGRESSIVE CLEANUP
  // Step 1: Pause video first
  if (videoFeed) {
    videoFeed.pause();
  }

  // Step 2: Stop all tracks from the video element
  if (videoFeed && videoFeed.srcObject) {
    const tracks = videoFeed.srcObject.getTracks();
    tracks.forEach(track => {
      console.log('Stopping track:', track.kind);
      track.stop();
    });
    videoFeed.srcObject = null;
  }

  // Step 3: Also stop tracks from our videoStream variable
  if (videoStream) {
    const allTracks = videoStream.getTracks();
    allTracks.forEach(track => {
      console.log('Stopping stored track:', track.kind);
      track.stop();
    });
    videoStream = null;
  }

  // Step 4: Force reload empty video element
  if (videoFeed) {
    videoFeed.load();
    videoFeed.style.display = 'none';
    videoFeed.style.opacity = '1';
  }
  if (videoPlaceholder) videoPlaceholder.style.display = 'flex';
  if (startCallBtn) startCallBtn.style.display = 'inline-flex';
  if (endCallBtn) endCallBtn.style.display = 'none';
  if (videoControls) videoControls.style.display = 'none';

  // Reset button states
  isMuted = false;
  isCameraOff = false;

  if (muteBtn) {
    muteBtn.textContent = '🎤';
    muteBtn.classList.remove('btn-muted');
  }
  if (cameraBtn) {
    cameraBtn.textContent = '📷';
    cameraBtn.classList.remove('btn-muted');
  }

  // Stop and reset timer
  if (callTimer) {
    clearInterval(callTimer);
    callTimer = null;
  }
  callSeconds = 0;
  const timerDisplay = document.getElementById('call-timer');
  if (timerDisplay) {
    timerDisplay.textContent = '00:00';
  }

  showAlert('Call ended. Microphone and camera released.', 'info');
}

function updateCallTimer() {
  callSeconds++;
  const minutes = Math.floor(callSeconds / 60);
  const seconds = callSeconds % 60;
  const timerDisplay = document.getElementById('call-timer');
  if (timerDisplay) {
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

function applyVideoFilter(filter) {
  const videoFeed = document.getElementById('video-feed');
  if (!videoFeed) return;

  // Remove all filters first
  videoFeed.classList.remove('filter-glow', 'filter-sunset', 'filter-cool', 'filter-soft', 'filter-love');

  if (filter && filter !== 'none') {
    videoFeed.classList.add(`filter-${filter}`);
  }
}

window.startVideoCall = startVideoCall;
window.endVideoCall = endVideoCall;
window.toggleMute = toggleMute;
window.toggleCamera = toggleCamera;

// ===== Forms =====
function initForms() {
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showAlert('Thank you for your feedback! We appreciate your input.', 'success');
      contactForm.reset();
    });
  }
}

// ===== Utility Functions =====
function showAlert(message, type = 'info') {
  const alertsContainer = document.getElementById('alerts-container') || createAlertsContainer();

  const alert = document.createElement('div');
  alert.className = `alert alert-${type} animate-slideUp`;
  alert.innerHTML = `
    <span>${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'danger' ? '❌' : 'ℹ️'}</span>
    <span>${message}</span>
  `;

  alertsContainer.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = '0';
    setTimeout(() => alert.remove(), 300);
  }, 4000);
}

function createAlertsContainer() {
  const container = document.createElement('div');
  container.id = 'alerts-container';
  container.style.cssText = 'position: fixed; top: 80px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; max-width: 400px;';
  document.body.appendChild(container);
  return container;
}

// ===== Anonymous Login Simulation =====
function anonymousLogin() {
  // Simulate Firebase anonymous login
  const anonymousId = 'anon_' + Math.random().toString(36).substr(2, 9);
  sessionStorage.setItem('anonymousId', anonymousId);
  sessionStorage.setItem('isLoggedIn', 'true');

  showAlert('Logged in anonymously! Your privacy is protected.', 'success');

  setTimeout(() => {
    window.location.href = 'age-select.html';
  }, 1500);
}

function googleLogin() {
  // Simulate Google login (optional)
  showAlert('Google login would connect here. For privacy, we recommend anonymous login.', 'info');
}

window.anonymousLogin = anonymousLogin;
window.googleLogin = googleLogin;

// ===== Myth vs Fact =====
function initMythCards() {
  const mythCards = document.querySelectorAll('.myth-fact-card');

  mythCards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
    });
  });
}

// Initialize myth cards if on that page
if (document.querySelector('.myth-fact-card')) {
  initMythCards();
}
