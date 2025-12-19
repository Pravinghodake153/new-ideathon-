// ===== SafeTeen Chat Module =====
// Handles both Manual (Guided) and AI (Gemini) chat modes

// API Configuration
const GEMINI_API_KEY = 'AIzaSyCh6ALS8uqwAkas6w3VVeCdp9KQMNW79mk';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// DeepSeek API (Fallback)
const DEEPSEEK_API_KEY = 'sk-a8468472d7434971a305f05b9d239c61';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// Chat state
let chatMode = 'manual'; // 'manual' or 'ai'
let conversationHistory = [];
let currentChatState = 'start';

// Forward declare functions for global scope (to fix onclick handlers)
var setChatMode, sendChatMessage, handleChatOptionNew, initChatModule;

// Expanded Manual Chatbot Data
const chatbotDataExpanded = {
    start: {
        message: "Hi there! 👋 I'm here to help you understand your body better. This is a safe, anonymous space. Everything here is educational - not medical advice. What would you like to learn about today?",
        options: [
            { text: "Physical changes", next: "physical" },
            { text: "Emotional changes", next: "emotional" },
            { text: "Hygiene & health", next: "hygiene" },
            { text: "Relationships & social", next: "relationships" },
            { text: "Nutrition & fitness", next: "nutrition" },
            { text: "Sleep & rest", next: "sleep" },
            { text: "Something else", next: "other" }
        ]
    },
    physical: {
        message: "Physical changes during puberty are completely normal! Your body is growing and developing. What would you like to know about?",
        options: [
            { text: "Height/weight changes", next: "physical_height" },
            { text: "Skin changes (acne)", next: "physical_skin" },
            { text: "Voice changes", next: "physical_voice" },
            { text: "Body hair", next: "body_hair" },
            { text: "Menstruation", next: "menstruation" },
            { text: "Something different", next: "physical_other" }
        ]
    },
    physical_height: {
        message: "✅ Height and weight changes are completely normal! During puberty:\n\n• Girls typically grow fastest between 10-14\n• Boys typically grow fastest between 12-16\n• Everyone develops at their own pace\n• Final height is influenced by genetics (80%)\n\n💡 Good nutrition and sleep help healthy growth!",
        options: [
            { text: "Tips for healthy growth", next: "growth_tips" },
            { text: "Back to start", next: "start" }
        ]
    },
    growth_tips: {
        message: "Tips for healthy growth:\n\n🥛 Nutrition:\n• Eat calcium-rich foods (milk, yogurt, green veggies)\n• Get enough protein\n• Vitamin D helps calcium absorption\n\n😴 Sleep:\n• Growth hormone is released during deep sleep\n• Teens need 8-10 hours per night\n\n🏃 Exercise:\n• Regular physical activity strengthens bones\n• Stretching improves posture",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    physical_skin: {
        message: "✅ Acne and skin changes are very common during puberty! About 85% of teens experience acne - you're not alone!\n\n🧴 Tips:\n• Wash face twice daily with mild cleanser\n• Don't pop pimples\n• Drink plenty of water\n• Change pillowcases regularly\n\n💡 Most acne improves in late teens!",
        options: [
            { text: "When to see a doctor", next: "skin_doctor" },
            { text: "Back to start", next: "start" }
        ]
    },
    skin_doctor: {
        message: "⚠️ Consider seeing a doctor if:\n\n• Acne is painful or cystic\n• Over-the-counter treatments don't help\n• Acne is affecting your confidence\n• You notice scarring\n\nA dermatologist can provide safe, effective treatments!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    physical_voice: {
        message: "✅ Voice changes are normal!\n\n👦 For Boys:\n• Usually happens between ages 12-16\n• Voice drops about an octave\n• Voice cracking is temporary\n\n👧 For Girls:\n• Voices also deepen slightly\n• Changes are more subtle\n\n💡 This is completely natural - every adult went through this!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    body_hair: {
        message: "✅ Body hair is completely normal! It can appear in underarms, legs, face, and pubic area.\n\n• Everyone has different amounts - genetics decides\n• There's no 'right' amount\n• Hair removal is a personal choice - it's okay either way\n\n💡 Your body, your choice!",
        options: [
            { text: "Hair removal options", next: "hair_removal" },
            { text: "Back to start", next: "start" }
        ]
    },
    hair_removal: {
        message: "Hair removal options (all optional!):\n\n🪒 Shaving - temporary, easy\n🧴 Hair removal creams - test for allergies first\n✂️ Trimming - simply shortens hair\n🌸 Waxing - lasts longer\n\n⚠️ Tips:\n• Always use clean tools\n• Moisturize after\n• It's 100% okay to NOT remove hair!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    menstruation: {
        message: "✅ Menstruation (periods) is a natural, healthy process!\n\n• Usually starts between ages 9-16\n• Average cycle is 28 days (21-35 is normal)\n• Periods last 3-7 days\n• Irregular periods are common in first 1-2 years",
        options: [
            { text: "Managing period pain", next: "period_pain" },
            { text: "Period products", next: "period_products" },
            { text: "When to see a doctor", next: "period_doctor" },
            { text: "Back to start", next: "start" }
        ]
    },
    period_pain: {
        message: "Managing period pain:\n\n🔥 Heat:\n• Use a heating pad on lower belly\n• Take a warm bath\n\n🏃 Movement:\n• Light exercise helps\n• Gentle stretching\n\n🍵 Other tips:\n• Stay hydrated\n• Rest when needed\n• Pain relievers (with adult guidance)\n\n⚠️ See a doctor if pain is severe.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    period_products: {
        message: "Period product options:\n\n🩹 Pads - Easy to use, good for beginners\n🧻 Tampons - Good for swimming/sports\n🌙 Menstrual cups - Reusable, eco-friendly\n\n💡 Try different options to find what works for you!\n\n⚠️ Change pads/tampons every 4-6 hours for hygiene.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    period_doctor: {
        message: "⚠️ See a doctor if:\n\n• No period by age 16\n• Periods stop for 3+ months\n• Extremely heavy bleeding\n• Severe pain affecting daily life\n• Periods lasting more than 7 days",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    physical_other: {
        message: "Other physical changes during puberty:\n\n• Breast development (all genders)\n• Wider hips or shoulders\n• Muscle development\n• Increased sweating\n• Body odor changes\n\nAll of these are completely normal!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    emotional: {
        message: "Emotional changes are just as important as physical ones! Hormones can affect your mood. What are you experiencing?",
        options: [
            { text: "Mood swings", next: "mood_swings" },
            { text: "Stress or anxiety", next: "stress" },
            { text: "Self-esteem issues", next: "self_esteem" },
            { text: "Crushes & feelings", next: "crushes" },
            { text: "Need help urgently", next: "emergency_help" }
        ]
    },
    mood_swings: {
        message: "✅ Mood swings are very common during puberty!\n\n💡 Tips to manage:\n• Regular exercise releases 'feel-good' hormones\n• Get 8-10 hours of sleep\n• Talk to someone you trust\n• Practice deep breathing\n• Write in a journal\n• Limit social media if it affects your mood\n\n💜 It's okay to feel your feelings!",
        options: [
            { text: "Breathing exercise", next: "breathing" },
            { text: "Back to start", next: "start" }
        ]
    },
    breathing: {
        message: "4-7-8 Breathing Exercise:\n\n1️⃣ Breathe IN through nose for 4 seconds\n2️⃣ HOLD your breath for 7 seconds\n3️⃣ Breathe OUT through mouth for 8 seconds\n4️⃣ Repeat 3-4 times\n\n💡 This activates your body's calm response. Try it when you feel overwhelmed!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    stress: {
        message: "Feeling stressed is normal. What's causing your stress?",
        options: [
            { text: "School pressure", next: "school_stress" },
            { text: "Social situations", next: "social_stress" },
            { text: "Body image", next: "body_image" },
            { text: "Family issues", next: "family_stress" },
            { text: "Back to start", next: "start" }
        ]
    },
    school_stress: {
        message: "Academic pressure is common:\n\n📚 Tips:\n• Break tasks into smaller steps\n• Create a study schedule\n• Take regular breaks\n• Ask for help when needed\n\n💡 Remember: Grades don't define you! One test won't determine your life.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    social_stress: {
        message: "Social situations can be challenging:\n\n💡 Remember:\n• It's okay to feel nervous\n• Quality over quantity in friendships\n• You don't need everyone to like you\n• True friends accept you as you are\n\n🌟 Social skills improve with practice!",
        options: [
            { text: "Making friends", next: "making_friends" },
            { text: "Back to start", next: "start" }
        ]
    },
    making_friends: {
        message: "Tips for making friends:\n\n🤝 Getting started:\n• Join clubs or activities you enjoy\n• Be friendly and approachable\n• Show genuine interest in others\n\n💬 Building friendship:\n• Be a good listener\n• Be reliable\n• Share about yourself too\n\n💡 It's okay to have just a few close friends!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    body_image: {
        message: "Body image concerns are common during puberty:\n\n💜 Remember:\n• Everyone's body is different\n• What you see in media is often edited\n• Focus on what your body can DO\n• Speak kindly to yourself\n\n💡 Your body is doing amazing things - appreciate it!\n\n⚠️ If body thoughts cause significant distress, please talk to an adult.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    family_stress: {
        message: "Family stress is common during teen years:\n\n💡 Tips:\n• Try to see things from their perspective\n• Pick your battles\n• Find calm times to discuss issues\n• Ask for space politely when needed\n\n⚠️ If there's abuse at home, please reach out to Childline: 1098",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    self_esteem: {
        message: "Building healthy self-esteem:\n\n💜 Remember:\n• You are unique and valuable\n• Compare only to your past self\n• Your worth isn't defined by looks or grades\n\n🌟 Tips:\n• Write 3 things you like about yourself daily\n• Celebrate small wins\n• Surround yourself with supportive people",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    crushes: {
        message: "Having crushes is completely normal! 💜\n\n✅ It's normal to:\n• Think about someone a lot\n• Feel nervous around them\n• Have crushes on celebrities\n• Not have any crushes yet\n\n💡 Remember:\n• You don't need to act on every crush\n• Rejection is normal and okay\n• Your worth isn't defined by relationships",
        options: [
            { text: "Healthy relationships", next: "healthy_relationships" },
            { text: "Back to start", next: "start" }
        ]
    },
    healthy_relationships: {
        message: "Signs of healthy relationships:\n\n✅ Healthy:\n• Mutual respect\n• Trust and honesty\n• Supporting each other\n• Feeling safe\n\n❌ Unhealthy:\n• Controlling behavior\n• Constant jealousy\n• Putting you down\n• Making you feel scared\n\n⚠️ If in an unhealthy relationship, talk to a trusted adult.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    emergency_help: {
        message: "🚨 Your mental health matters!\n\nPlease reach out if experiencing:\n• Persistent sadness (2+ weeks)\n• Thoughts of self-harm\n• Losing interest in everything\n• Severe anxiety\n• Feeling hopeless\n\n📞 Indian Helplines:\n• iCall: 9152987821\n• Vandrevala: 1860-2662-345\n• NIMHANS: 080-46110007\n• Childline: 1098",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    relationships: {
        message: "Relationships and social life change during teen years. What would you like to know?",
        options: [
            { text: "Making friends", next: "making_friends" },
            { text: "Peer pressure", next: "peer_pressure" },
            { text: "Crushes & feelings", next: "crushes" },
            { text: "Bullying", next: "bullying" },
            { text: "Back to start", next: "start" }
        ]
    },
    peer_pressure: {
        message: "Dealing with peer pressure:\n\n🛡️ How to resist:\n• It's okay to say 'no'\n• Have an excuse ready\n• Avoid risky situations\n• Find friends who share your values\n• Trust your gut\n\n💡 Real friends will respect your boundaries!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    bullying: {
        message: "Bullying is NEVER okay.\n\n💪 What to do:\n• Tell a trusted adult\n• Don't respond to bullies\n• Save evidence (screenshots)\n• Stay with friends\n• It's NOT your fault\n\n📞 Childline: 1098\n\n💜 You deserve to feel safe.",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    hygiene: {
        message: "Good hygiene is important during puberty! What would you like to know?",
        options: [
            { text: "Body odor", next: "body_odor" },
            { text: "Skin care", next: "physical_skin" },
            { text: "Dental hygiene", next: "dental" },
            { text: "Hair care", next: "hair_care" },
            { text: "Back to start", next: "start" }
        ]
    },
    body_odor: {
        message: "✅ Body odor is normal during puberty!\n\n🚿 Tips to manage:\n• Shower daily\n• Use deodorant/antiperspirant\n• Wear clean clothes every day\n• Natural fabrics (cotton) help\n• Change clothes after exercise\n\n💡 Everyone has some body odor - it's natural!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    dental: {
        message: "Dental hygiene tips:\n\n🦷 Daily care:\n• Brush twice daily (2 minutes)\n• Floss once a day\n• Limit sugary foods/drinks\n\n👨‍⚕️ Visit dentist every 6 months\n🔄 Replace toothbrush every 3 months\n\n💡 Good habits now = healthy teeth for life!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    hair_care: {
        message: "Hair care during puberty:\n\n🧴 Your hair might:\n• Become oilier\n• Change texture\n• Develop dandruff\n\n💡 Tips:\n• Find the right washing frequency\n• Use products for your hair type\n• Don't over-style with heat\n• Dandruff shampoos can help",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    nutrition: {
        message: "Healthy eating for teens:\n\n🍎 Eat more:\n• Fruits and vegetables\n• Whole grains\n• Lean proteins\n• Dairy or alternatives\n• Water!\n\n🍟 Eat less:\n• Sugary drinks and snacks\n• Fast food\n\n💡 Balance is key - treats are okay sometimes!",
        options: [
            { text: "Exercise tips", next: "exercise" },
            { text: "Energy levels", next: "energy" },
            { text: "Back to start", next: "start" }
        ]
    },
    exercise: {
        message: "Exercise for teens:\n\n🎯 Goal: 60 minutes of activity daily\n\n💪 Options:\n• Team sports\n• Running, swimming, cycling\n• Dancing, hiking\n• Yoga, home workouts\n\n💡 Benefits: Better mood, stronger body, better sleep, more energy!",
        options: [
            { text: "Back to start", next: "start" }
        ]
    },
    energy: {
        message: "Feeling tired? Here's why:\n\n😴 Causes:\n• Not enough sleep (need 8-10 hours)\n• Poor nutrition\n• Stress\n• Growth spurts use energy\n\n⚡ Boost energy:\n• Regular sleep schedule\n• Eat regular meals\n• Stay hydrated\n• Get morning sunlight",
        options: [
            { text: "Sleep tips", next: "sleep" },
            { text: "Back to start", next: "start" }
        ]
    },
    sleep: {
        message: "Sleep is crucial for teens!\n\n😴 Why you need 8-10 hours:\n• Growth hormone released during sleep\n• Brain processes learning\n• Mood regulation\n\n🌙 Tips:\n• Same bedtime/wake time daily\n• No screens 1 hour before bed\n• Cool, dark room\n• Avoid caffeine after 2pm",
        options: [
            { text: "Can't sleep?", next: "cant_sleep" },
            { text: "Back to start", next: "start" }
        ]
    },
    cant_sleep: {
        message: "Can't fall asleep? Try:\n\n🌙 Wind-down routine:\n• Dim lights 1 hour before bed\n• Read a book (not phone)\n• Take a warm shower\n• Try 4-7-8 breathing\n\n❌ Avoid:\n• Screens in bed\n• Heavy meals late\n• Napping after 3pm",
        options: [
            { text: "Breathing exercise", next: "breathing" },
            { text: "Back to start", next: "start" }
        ]
    },
    other: {
        message: "Have questions that don't fit? You can:\n\n• Go back and explore topics\n• Visit our Q&A section\n• Check Emergency Help if urgent\n• Switch to AI Mode for free questions\n\nWhat would you like to explore?",
        options: [
            { text: "Physical changes", next: "physical" },
            { text: "Emotional changes", next: "emotional" },
            { text: "Hygiene & health", next: "hygiene" },
            { text: "Relationships", next: "relationships" },
            { text: "Nutrition & fitness", next: "nutrition" }
        ]
    }
};

// Initialize chat
function initChatModule() {
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');

    if (!chatMessages) return;

    // Check for saved chat mode
    const savedMode = sessionStorage.getItem('chatMode');
    if (savedMode) {
        setChatMode(savedMode);
    } else {
        // Start in manual mode
        displayBotMessageNew(chatbotDataExpanded.start);
    }

    // Handle Enter key
    if (chatInput) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
}

// Set chat mode
function setChatMode(mode) {
    chatMode = mode;
    sessionStorage.setItem('chatMode', mode);

    const manualBtn = document.getElementById('manual-mode-btn');
    const aiBtn = document.getElementById('ai-mode-btn');
    const modeDesc = document.getElementById('mode-description');
    const assistantStatus = document.getElementById('assistant-status');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');

    if (manualBtn && aiBtn) {
        if (mode === 'manual') {
            manualBtn.className = 'btn btn-sm btn-primary';
            aiBtn.className = 'btn btn-sm btn-secondary';
            if (modeDesc) modeDesc.innerHTML = '<strong>Guided Mode:</strong> Click options to navigate through health topics step by step.';
            if (assistantStatus) assistantStatus.textContent = '🟢 Guided Mode • Click options below';
            if (chatInput) chatInput.placeholder = 'Type a message or click an option above...';
        } else {
            manualBtn.className = 'btn btn-sm btn-secondary';
            aiBtn.className = 'btn btn-sm btn-primary';
            if (modeDesc) modeDesc.innerHTML = '<strong>AI Mode:</strong> Ask any health question and get AI-powered responses. Remember: For awareness only, not medical advice.';
            if (assistantStatus) assistantStatus.textContent = '🤖 AI Mode • Type your question';
            if (chatInput) chatInput.placeholder = 'Ask me anything about teen health...';
        }
    }

    // Clear chat and start fresh
    if (chatMessages) {
        chatMessages.innerHTML = '';
        conversationHistory = [];
        currentChatState = 'start';

        if (mode === 'manual') {
            displayBotMessageNew(chatbotDataExpanded.start);
        } else {
            displayAIWelcome();
        }
    }
}

// Display AI welcome message
function displayAIWelcome() {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message bot';
    messageDiv.innerHTML = `
    <p>Hi! 👋 I'm SafeTeen AI Assistant, powered by Gemini.</p>
    <p>You can ask me any health-related question in your own words. I'm here to provide educational awareness about puberty, physical changes, emotional health, and more.</p>
    <p><strong>⚠️ Remember:</strong> I provide awareness only, not medical diagnosis. For medical concerns, please consult a healthcare professional.</p>
    <p style="margin-top: 10px; opacity: 0.8;">Try asking: "Why am I feeling moody lately?" or "What are normal changes during puberty?"</p>
  `;
    chatMessages.appendChild(messageDiv);
}

// Send chat message
async function sendChatMessage() {
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    if (!chatInput || !chatInput.value.trim()) return;

    const userMessage = chatInput.value.trim();
    chatInput.value = '';

    // Display user message
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-message user';
    userDiv.innerHTML = `<p>${userMessage}</p>`;
    chatMessages.appendChild(userDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (chatMode === 'ai') {
        // Show typing indicator
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-message bot';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = '<p>Thinking... 💭</p>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const response = await callGeminiAPI(userMessage);

            // Remove typing indicator
            const typing = document.getElementById('typing-indicator');
            if (typing) typing.remove();

            // Display AI response
            const botDiv = document.createElement('div');
            botDiv.className = 'chat-message bot';
            botDiv.innerHTML = `<p>${response.replace(/\n/g, '<br>')}</p>`;
            chatMessages.appendChild(botDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;

        } catch (error) {
            // Remove typing indicator
            const typing = document.getElementById('typing-indicator');
            if (typing) typing.remove();

            console.error('Gemini API Error:', error);
            const errorDiv = document.createElement('div');
            errorDiv.className = 'chat-message bot';
            errorDiv.innerHTML = `<p>Sorry, I couldn't process your request. Please try again or switch to Guided Mode.</p>`;
            chatMessages.appendChild(errorDiv);
        }
    } else {
        // In manual mode, provide a helpful response
        const manualResponse = document.createElement('div');
        manualResponse.className = 'chat-message bot';
        manualResponse.innerHTML = `<p>In Guided Mode, please use the options above to navigate topics. For free-form questions, switch to AI Mode!</p>`;
        chatMessages.appendChild(manualResponse);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Call AI API (Gemini first, DeepSeek fallback)
async function callGeminiAPI(userMessage) {
    conversationHistory.push({
        role: 'user',
        parts: [{ text: userMessage }]
    });

    const systemPrompt = `You are SafeTeen Assistant, an educational health awareness chatbot for teenagers in India. 

IMPORTANT RULES:
1. You provide EDUCATIONAL AWARENESS ONLY, not medical diagnosis
2. Always remind users to consult healthcare professionals for medical concerns
3. Be supportive, non-judgmental, and age-appropriate
4. If someone mentions self-harm or emergency, provide helplines: iCall 9152987821, Childline 1098
5. Keep responses concise (2-3 paragraphs max)
6. Use simple language for teens
7. Topics: puberty, physical changes, emotional health, hygiene, nutrition, relationships, stress
8. Never provide specific medical advice or dosages
9. Be culturally sensitive to Indian teens

User question: ${userMessage}`;

    // Try Gemini first
    try {
        const geminiResponse = await callGeminiDirect(systemPrompt);
        if (geminiResponse) return geminiResponse;
    } catch (geminiError) {
        console.log('Gemini API failed, trying DeepSeek...', geminiError);
    }

    // Fallback to DeepSeek
    try {
        const deepseekResponse = await callDeepSeek(systemPrompt, userMessage);
        if (deepseekResponse) return deepseekResponse;
    } catch (deepseekError) {
        console.error('DeepSeek API also failed:', deepseekError);
    }

    throw new Error('All AI APIs failed');
}

// Direct Gemini API call
async function callGeminiDirect(systemPrompt) {
    const requestBody = {
        contents: [{
            role: 'user',
            parts: [{ text: systemPrompt }]
        }],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
        }
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        throw new Error('Gemini API request failed');
    }

    const data = await response.json();

    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
    }
    throw new Error('No response from Gemini');
}

// DeepSeek API call (fallback)
async function callDeepSeek(systemPrompt, userMessage) {
    const requestBody = {
        model: 'deepseek-chat',
        messages: [
            {
                role: 'system',
                content: systemPrompt
            },
            {
                role: 'user',
                content: userMessage
            }
        ],
        temperature: 0.7,
        max_tokens: 500
    };

    const response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        throw new Error('DeepSeek API request failed');
    }

    const data = await response.json();

    if (data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content;
    }
    throw new Error('No response from DeepSeek');
}

// Display bot message with options
function displayBotMessageNew(data) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message bot';

    let optionsHTML = '';
    if (data.options && chatMode === 'manual') {
        optionsHTML = '<div class="chat-options" style="flex-wrap: wrap;">';
        data.options.forEach(opt => {
            optionsHTML += `<button class="chat-option" onclick="handleChatOptionNew('${opt.next}')">${opt.text}</button>`;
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

// Handle chat option click
function handleChatOptionNew(nextState) {
    const chatMessages = document.getElementById('chat-messages');

    // Disable previous options
    document.querySelectorAll('.chat-option').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
    });

    // Show user's choice
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-message user';
    const selectedOption = chatbotDataExpanded[currentChatState].options.find(o => o.next === nextState);
    if (selectedOption) {
        userMsg.innerHTML = `<p>${selectedOption.text}</p>`;
        chatMessages.appendChild(userMsg);
    }

    // Update state and show next message
    currentChatState = nextState;
    setTimeout(() => {
        if (chatbotDataExpanded[nextState]) {
            displayBotMessageNew(chatbotDataExpanded[nextState]);
        }
    }, 500);
}

// Make functions global
window.setChatMode = setChatMode;
window.sendChatMessage = sendChatMessage;
window.handleChatOptionNew = handleChatOptionNew;
window.initChatModule = initChatModule;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    // Only run on chatbot page
    if (document.getElementById('chat-messages')) {
        initChatModule();
    }
});
