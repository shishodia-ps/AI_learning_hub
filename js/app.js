/**
 * AI Engineer Hub - Main Application Logic
 * Handles: routing, search, topic display, quiz engine, progress tracking
 */

(function() {
    'use strict';

    // ============================================================
    // STATE
    // ============================================================
    const state = {
        currentPage: 'home',
        currentTopic: null,
        topicFilter: { category: 'all', difficulty: 'all', status: 'all' },
        topicPage: 1,
        topicsPerPage: 30,
        quiz: {
            questions: [],
            currentIndex: 0,
            answers: {},
            mode: 'practice',
            startTime: null,
            timerInterval: null
        }
    };

    // Load progress from localStorage
    const progress = {
        readTopics: JSON.parse(localStorage.getItem('aeh_readTopics') || '[]'),
        quizResults: JSON.parse(localStorage.getItem('aeh_quizResults') || '{}'),
        totalCorrect: parseInt(localStorage.getItem('aeh_totalCorrect') || '0'),
        totalAttempted: parseInt(localStorage.getItem('aeh_totalAttempted') || '0')
    };

    function saveProgress() {
        localStorage.setItem('aeh_readTopics', JSON.stringify(progress.readTopics));
        localStorage.setItem('aeh_quizResults', JSON.stringify(progress.quizResults));
        localStorage.setItem('aeh_totalCorrect', progress.totalCorrect.toString());
        localStorage.setItem('aeh_totalAttempted', progress.totalAttempted.toString());
    }

    // ============================================================
    // HELPERS
    // ============================================================
    const $ = id => document.getElementById(id);
    const $$ = sel => document.querySelectorAll(sel);
    const topics = typeof ALL_TOPICS !== 'undefined' ? ALL_TOPICS : [];
    const questions = typeof ALL_QUESTIONS !== 'undefined' ? ALL_QUESTIONS : [];
    const categories = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];

    function getCategoryInfo(catId) {
        return categories.find(c => c.id === catId) || { id: catId, name: catId, icon: '📌', order: 99 };
    }

    function getTopicsForCategory(catId) {
        return topics.filter(t => t.category === catId);
    }

    function getQuestionsForCategory(catId) {
        return questions.filter(q => q.category === catId);
    }

    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    // ============================================================
    // NAVIGATION
    // ============================================================
    function navigateTo(page, data) {
        // Hide all pages
        $$('.page').forEach(p => p.classList.remove('active'));

        // Update sidebar
        $$('.nav-item').forEach(n => n.classList.remove('active'));
        const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
        if (navItem) navItem.classList.add('active');

        state.currentPage = page;

        switch(page) {
            case 'home':
                $('page-home').classList.add('active');
                renderHome();
                break;
            case 'topics':
                $('page-topics').classList.add('active');
                if (data && data.category) {
                    $('category-filter').value = data.category;
                    state.topicFilter.category = data.category;
                }
                state.topicPage = 1;
                renderTopicsList();
                break;
            case 'topic-detail':
                $('page-topic-detail').classList.add('active');
                state.currentTopic = data;
                renderTopicDetail(data);
                // Keep topics nav active
                const topicsNav = document.querySelector('.nav-item[data-page="topics"]');
                if (topicsNav) topicsNav.classList.add('active');
                break;
            case 'quiz':
                $('page-quiz').classList.add('active');
                showQuizSetup();
                break;
            case 'progress':
                $('page-progress').classList.add('active');
                renderProgress();
                break;
            case 'roadmap':
                $('page-roadmap').classList.add('active');
                renderRoadmap();
                break;
            case 'notes':
                $('page-notes').classList.add('active');
                renderNotes();
                break;
            case 'cca-exam':
                $('page-cca-exam').classList.add('active');
                renderCCAStudy();
                break;
        }

        updateMiniStats();
        window.scrollTo(0, 0);
    }

    // ============================================================
    // HOME PAGE
    // ============================================================
    function renderHome() {
        const totalRead = progress.readTopics.length;
        const pct = topics.length ? Math.round((totalRead / topics.length) * 100) : 0;
        $('home-topics').textContent = topics.length;
        $('home-categories').textContent = categories.length;
        $('home-questions').textContent = questions.length;
        $('home-progress').textContent = pct + '%';

        const grid = $('home-categories-grid');
        const sortedCats = [...categories].sort((a, b) => a.order - b.order);

        grid.innerHTML = sortedCats.map(cat => {
            const catTopics = getTopicsForCategory(cat.id);
            const catQuestions = getQuestionsForCategory(cat.id);
            const readCount = catTopics.filter(t => progress.readTopics.includes(t.id)).length;
            const pct = catTopics.length ? Math.round((readCount / catTopics.length) * 100) : 0;

            return `
                <div class="category-card" onclick="window.AEH.navigateTo('topics', {category: '${cat.id}'})">
                    <div class="cat-icon">${cat.icon}</div>
                    <h3>${cat.name}</h3>
                    <p>${catTopics.length} topics · ${catQuestions.length} questions</p>
                    <div class="cat-meta">
                        <span>${readCount}/${catTopics.length} read</span>
                        <span>${pct}%</span>
                    </div>
                    <div class="cat-progress">
                        <div class="cat-progress-fill" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ============================================================
    // TOPICS LIST
    // ============================================================
    function renderTopicsList() {
        let filtered = [...topics];

        // Apply filters
        if (state.topicFilter.category !== 'all') {
            filtered = filtered.filter(t => t.category === state.topicFilter.category);
        }
        if (state.topicFilter.difficulty !== 'all') {
            filtered = filtered.filter(t => t.difficulty === state.topicFilter.difficulty);
        }
        if (state.topicFilter.status === 'read') {
            filtered = filtered.filter(t => progress.readTopics.includes(t.id));
        } else if (state.topicFilter.status === 'unread') {
            filtered = filtered.filter(t => !progress.readTopics.includes(t.id));
        }

        // Sort by category order, then by id
        filtered.sort((a, b) => {
            const catA = getCategoryInfo(a.category).order;
            const catB = getCategoryInfo(b.category).order;
            if (catA !== catB) return catA - catB;
            return a.id.localeCompare(b.id);
        });

        const totalPages = Math.ceil(filtered.length / state.topicsPerPage);
        const start = (state.topicPage - 1) * state.topicsPerPage;
        const pageTopics = filtered.slice(start, start + state.topicsPerPage);

        const list = $('topics-list');
        list.innerHTML = pageTopics.map((t, i) => {
            const isRead = progress.readTopics.includes(t.id);
            const cat = getCategoryInfo(t.category);
            return `
                <div class="topic-item ${isRead ? 'read' : ''}" onclick="window.AEH.navigateTo('topic-detail', '${t.id}')">
                    <div class="topic-number">#${start + i + 1}</div>
                    <div class="topic-info">
                        <div class="topic-title">${t.title}</div>
                        <div class="topic-cat">${cat.icon} ${cat.name}</div>
                    </div>
                    <span class="topic-difficulty ${t.difficulty}">${t.difficulty}</span>
                    <div class="topic-check">${isRead ? '✓' : ''}</div>
                </div>
            `;
        }).join('');

        // Pagination
        if (totalPages > 1) {
            let paginationHTML = '<div class="pagination">';
            if (state.topicPage > 1) {
                paginationHTML += `<button onclick="window.AEH.topicPageNav(${state.topicPage - 1})">←</button>`;
            }
            for (let p = 1; p <= totalPages; p++) {
                if (p === 1 || p === totalPages || Math.abs(p - state.topicPage) <= 2) {
                    paginationHTML += `<button class="${p === state.topicPage ? 'active' : ''}" onclick="window.AEH.topicPageNav(${p})">${p}</button>`;
                } else if (Math.abs(p - state.topicPage) === 3) {
                    paginationHTML += `<button disabled>...</button>`;
                }
            }
            if (state.topicPage < totalPages) {
                paginationHTML += `<button onclick="window.AEH.topicPageNav(${state.topicPage + 1})">→</button>`;
            }
            paginationHTML += '</div>';
            list.innerHTML += paginationHTML;
        }

        // Show count
        const header = document.querySelector('#page-topics .page-header h2');
        if (header) header.textContent = `All Topics (${filtered.length})`;
    }

    // ============================================================
    // TOPIC DETAIL
    // ============================================================
    function renderTopicDetail(topicId) {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) {
            $('topic-detail-content').innerHTML = '<p>Topic not found.</p>';
            return;
        }

        const cat = getCategoryInfo(topic.category);
        const isRead = progress.readTopics.includes(topic.id);
        const relatedQuestions = questions.filter(q => q.category === topic.category).slice(0, 3);

        // Find prev/next topics in same category
        const catTopics = topics.filter(t => t.category === topic.category);
        const idx = catTopics.findIndex(t => t.id === topic.id);
        const prevTopic = idx > 0 ? catTopics[idx - 1] : null;
        const nextTopic = idx < catTopics.length - 1 ? catTopics[idx + 1] : null;

        $('topic-detail-content').innerHTML = `
            <button class="back-btn" onclick="window.AEH.navigateTo('topics', {category: '${topic.category}'})">← Back to ${cat.name}</button>
            <div class="td-header">
                <div class="td-category">${cat.icon} ${cat.name}</div>
                <h2 class="td-title">${topic.title}</h2>
                <div class="td-meta">
                    <span class="topic-difficulty ${topic.difficulty}">${topic.difficulty}</span>
                    <span>Topic #${topics.indexOf(topic) + 1} of ${topics.length}</span>
                </div>
            </div>
            <div style="margin-bottom: 24px;">
                <button class="mark-read-btn ${isRead ? 'read' : ''}" onclick="window.AEH.toggleRead('${topic.id}')">
                    ${isRead ? '✓ Marked as Read' : 'Mark as Read'}
                </button>
            </div>
            <div class="td-body">
                ${topic.description ? `<p>${topic.description}</p>` : ''}
                ${topic.content || ''}
            </div>
            ${topic.keyPoints ? `
                <div class="td-key-points">
                    <h4>Key Takeaways</h4>
                    <ul>
                        ${topic.keyPoints.map(kp => `<li>${kp}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            ${relatedQuestions.length ? `
                <div class="td-questions">
                    <h4>Test Your Knowledge</h4>
                    ${relatedQuestions.map(q => {
                        const idx = q.options.map((_, i) => i);
                        const sh = shuffleArray(idx);
                        const sOpts = sh.map(i => q.options[i]);
                        const sCorrect = sh.indexOf(q.correct);
                        return `
                        <div class="td-question-item" onclick="this.classList.toggle('expanded')">
                            <div class="tdq-text">${q.question}</div>
                            <div class="tdq-options">
                                ${sOpts.map((opt, oi) => `
                                    <div class="tdq-option" onclick="event.stopPropagation(); this.classList.add('${oi === sCorrect ? 'correct' : 'wrong'}'); this.parentElement.querySelector('.tdq-option:nth-child(${sCorrect + 1})').classList.add('correct');">
                                        ${String.fromCharCode(65 + oi)}. ${opt}
                                    </div>
                                `).join('')}
                                <p style="margin-top: 12px; font-size: 13px; color: var(--text-muted);"><strong>Explanation:</strong> ${q.explanation}</p>
                            </div>
                        </div>
                    `}).join('')}
                </div>
            ` : ''}
            <div class="td-nav">
                ${prevTopic ? `<button onclick="window.AEH.navigateTo('topic-detail', '${prevTopic.id}')">← ${prevTopic.title.slice(0, 30)}${prevTopic.title.length > 30 ? '...' : ''}</button>` : '<div></div>'}
                ${nextTopic ? `<button onclick="window.AEH.navigateTo('topic-detail', '${nextTopic.id}')">${nextTopic.title.slice(0, 30)}${nextTopic.title.length > 30 ? '...' : ''} →</button>` : '<div></div>'}
            </div>
        `;
    }

    function toggleRead(topicId) {
        const idx = progress.readTopics.indexOf(topicId);
        if (idx >= 0) {
            progress.readTopics.splice(idx, 1);
        } else {
            progress.readTopics.push(topicId);
        }
        saveProgress();
        renderTopicDetail(topicId);
        updateMiniStats();
    }

    // ============================================================
    // QUIZ ENGINE
    // ============================================================
    function showQuizSetup() {
        $('quiz-setup').style.display = '';
        $('quiz-active').style.display = 'none';
        $('quiz-results').style.display = 'none';

        // Populate category dropdown
        const sel = $('quiz-category');
        sel.innerHTML = '<option value="all">All Categories</option>' +
            categories.sort((a, b) => a.order - b.order).map(c =>
                `<option value="${c.id}">${c.icon} ${c.name} (${getQuestionsForCategory(c.id).length})</option>`
            ).join('');
    }

    function startQuiz() {
        const category = $('quiz-category').value;
        const difficulty = $('quiz-difficulty').value;
        const countSel = $('quiz-count').value;
        const mode = $('quiz-mode').value;

        let pool = [...questions];

        if (category !== 'all') pool = pool.filter(q => q.category === category);
        if (difficulty !== 'all') pool = pool.filter(q => q.difficulty === difficulty);
        if (mode === 'missed') {
            pool = pool.filter(q => progress.quizResults[q.id] === false);
        }

        if (pool.length === 0) {
            alert('No questions match your filters. Try different settings.');
            return;
        }

        pool = shuffleArray(pool);
        const count = countSel === 'all' ? pool.length : Math.min(parseInt(countSel), pool.length);

        // Shuffle options for each question so correct answer isn't always B
        const selected = pool.slice(0, count).map(q => {
            const indices = q.options.map((_, i) => i);
            const shuffled = shuffleArray(indices);
            return {
                ...q,
                options: shuffled.map(i => q.options[i]),
                correct: shuffled.indexOf(q.correct)
            };
        });

        state.quiz = {
            questions: selected,
            currentIndex: 0,
            answers: {},
            mode: mode,
            startTime: Date.now(),
            timerInterval: null
        };

        $('quiz-setup').style.display = 'none';
        $('quiz-active').style.display = '';
        $('quiz-results').style.display = 'none';

        $('quiz-total').textContent = state.quiz.questions.length;

        // Start timer
        state.quiz.timerInterval = setInterval(updateTimer, 1000);

        renderQuizQuestion();
    }

    function updateTimer() {
        if (!state.quiz.startTime) return;
        const elapsed = Math.floor((Date.now() - state.quiz.startTime) / 1000);
        $('quiz-timer').textContent = formatTime(elapsed);
    }

    function renderQuizQuestion() {
        const q = state.quiz.questions[state.quiz.currentIndex];
        if (!q) return;

        const cat = getCategoryInfo(q.category);
        const idx = state.quiz.currentIndex;
        const total = state.quiz.questions.length;

        $('quiz-current').textContent = idx + 1;
        $('quiz-progress-fill').style.width = ((idx + 1) / total * 100) + '%';

        $('quiz-q-category').textContent = cat.icon + ' ' + cat.name;
        $('quiz-q-difficulty').textContent = q.difficulty;
        $('quiz-q-difficulty').className = 'quiz-difficulty-tag topic-difficulty ' + q.difficulty;
        $('quiz-q-text').textContent = q.question;

        const answered = state.quiz.answers[q.id] !== undefined;
        const selectedAnswer = state.quiz.answers[q.id];

        const optionsHTML = q.options.map((opt, i) => {
            let classes = 'quiz-option-btn';
            if (answered) {
                classes += ' answered';
                if (i === q.correct) classes += ' correct';
                if (i === selectedAnswer && i !== q.correct) classes += ' wrong';
                if (i === selectedAnswer) classes += ' selected';
            }
            return `
                <button class="${classes}" onclick="window.AEH.selectAnswer(${i})" ${answered ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span>${opt}</span>
                </button>
            `;
        }).join('');

        $('quiz-options-list').innerHTML = optionsHTML;

        // Show/hide explanation
        if (answered && state.quiz.mode === 'practice') {
            $('quiz-explanation').style.display = '';
            $('quiz-explanation-text').textContent = q.explanation;
        } else {
            $('quiz-explanation').style.display = 'none';
        }

        // Update score
        const correct = Object.entries(state.quiz.answers).filter(([id, ans]) => {
            const qq = state.quiz.questions.find(q => q.id === id);
            return qq && ans === qq.correct;
        }).length;
        $('quiz-score-live').textContent = correct;

        // Navigation buttons
        $('quiz-prev').disabled = idx === 0;
        if (idx === total - 1) {
            $('quiz-next').style.display = 'none';
            $('quiz-finish').style.display = '';
        } else {
            $('quiz-next').style.display = '';
            $('quiz-finish').style.display = 'none';
        }
    }

    function selectAnswer(optIndex) {
        const q = state.quiz.questions[state.quiz.currentIndex];
        if (state.quiz.answers[q.id] !== undefined) return;

        state.quiz.answers[q.id] = optIndex;

        // Record in progress
        progress.quizResults[q.id] = (optIndex === q.correct);
        progress.totalAttempted++;
        if (optIndex === q.correct) progress.totalCorrect++;
        saveProgress();

        renderQuizQuestion();

        // Auto-advance in exam mode after short delay
        if (state.quiz.mode === 'exam') {
            setTimeout(() => {
                if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
                    quizNext();
                }
            }, 500);
        }
    }

    function quizNext() {
        if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
            state.quiz.currentIndex++;
            renderQuizQuestion();
        }
    }

    function quizPrev() {
        if (state.quiz.currentIndex > 0) {
            state.quiz.currentIndex--;
            renderQuizQuestion();
        }
    }

    function finishQuiz() {
        clearInterval(state.quiz.timerInterval);
        const elapsed = Math.floor((Date.now() - state.quiz.startTime) / 1000);

        $('quiz-active').style.display = 'none';
        $('quiz-results').style.display = '';

        const total = state.quiz.questions.length;
        let correct = 0;

        state.quiz.questions.forEach(q => {
            if (state.quiz.answers[q.id] === q.correct) correct++;
        });

        const pct = Math.round((correct / total) * 100);

        $('result-percent').textContent = pct + '%';
        $('result-correct').textContent = correct;
        $('result-wrong').textContent = total - correct;
        $('result-time').textContent = formatTime(elapsed);

        // Animate circle
        const circumference = 339.292;
        const offset = circumference - (pct / 100 * circumference);
        const circle = $('result-circle-fill');
        circle.style.stroke = pct >= 70 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)';
        setTimeout(() => { circle.style.strokeDashoffset = offset; }, 100);

        // Category breakdown
        const catResults = {};
        state.quiz.questions.forEach(q => {
            if (!catResults[q.category]) catResults[q.category] = { correct: 0, total: 0 };
            catResults[q.category].total++;
            if (state.quiz.answers[q.id] === q.correct) catResults[q.category].correct++;
        });

        $('result-breakdown').innerHTML = Object.entries(catResults).map(([catId, data]) => {
            const cat = getCategoryInfo(catId);
            const catPct = Math.round((data.correct / data.total) * 100);
            const color = catPct >= 70 ? 'var(--success)' : catPct >= 50 ? 'var(--warning)' : 'var(--danger)';
            return `
                <div class="result-cat-item">
                    <span>${cat.icon}</span>
                    <span class="rci-name">${cat.name}</span>
                    <div class="rci-bar"><div class="rci-bar-fill" style="width: ${catPct}%; background: ${color};"></div></div>
                    <span class="rci-score" style="color: ${color};">${data.correct}/${data.total}</span>
                </div>
            `;
        }).join('');
    }

    // ============================================================
    // PROGRESS PAGE
    // ============================================================
    function renderProgress() {
        const totalTopics = topics.length;
        const readCount = progress.readTopics.length;
        const readPct = totalTopics ? Math.round((readCount / totalTopics) * 100) : 0;
        const quizPct = progress.totalAttempted ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100) : 0;

        // Count categories with 100% completion
        let catsComplete = 0;
        categories.forEach(cat => {
            const catTopics = getTopicsForCategory(cat.id);
            const allRead = catTopics.length > 0 && catTopics.every(t => progress.readTopics.includes(t.id));
            if (allRead) catsComplete++;
        });
        const catsPct = categories.length ? Math.round((catsComplete / categories.length) * 100) : 0;

        // Update rings
        updateRing('topics-ring', 'topics-ring-text', readPct);
        updateRing('quiz-ring', 'quiz-ring-text', quizPct);
        updateRing('cats-ring', 'cats-ring-text', catsPct);

        $('progress-topics-read').textContent = readCount;
        $('progress-topics-total').textContent = totalTopics;
        $('progress-correct').textContent = progress.totalCorrect;
        $('progress-attempted').textContent = progress.totalAttempted;
        $('progress-cats-done').textContent = catsComplete;
        $('progress-cats-total').textContent = categories.length;

        // Category breakdown
        const sortedCats = [...categories].sort((a, b) => a.order - b.order);
        $('category-progress-list').innerHTML = sortedCats.map(cat => {
            const catTopics = getTopicsForCategory(cat.id);
            const catRead = catTopics.filter(t => progress.readTopics.includes(t.id)).length;
            const pct = catTopics.length ? Math.round((catRead / catTopics.length) * 100) : 0;

            return `
                <div class="cat-progress-item">
                    <div class="cpi-icon">${cat.icon}</div>
                    <div class="cpi-info">
                        <div class="cpi-name">${cat.name}</div>
                        <div class="cpi-bar">
                            <div class="cpi-bar-fill" style="width: ${pct}%"></div>
                        </div>
                    </div>
                    <div class="cpi-stat">${catRead}/${catTopics.length}</div>
                </div>
            `;
        }).join('');
    }

    function updateRing(ringId, textId, pct) {
        const circumference = 339.292;
        const offset = circumference - (pct / 100 * circumference);
        const ring = $(ringId);
        const text = $(textId);
        if (ring) {
            setTimeout(() => { ring.style.strokeDashoffset = offset; }, 100);
            ring.style.stroke = pct >= 70 ? 'var(--success)' : pct >= 30 ? 'var(--accent)' : 'var(--danger)';
        }
        if (text) text.textContent = pct + '%';
    }

    // ============================================================
    // ROADMAP
    // ============================================================
    function renderRoadmap() {
        const phases = [
            {
                title: "Phase 1: Foundations",
                duration: "Weeks 1-3",
                desc: "Build your understanding of how LLMs work, API basics, and prompt engineering fundamentals. This is the groundwork everything else builds on.",
                categories: ["llm-fundamentals", "prompt-engineering", "claude-api"]
            },
            {
                title: "Phase 2: RAG & Retrieval",
                duration: "Weeks 4-6",
                desc: "Master retrieval-augmented generation — the most common production AI pattern. Learn chunking, embeddings, vector databases, and evaluation.",
                categories: ["rag-architecture", "vector-databases", "llamaindex"]
            },
            {
                title: "Phase 3: Agents & Tool Use",
                duration: "Weeks 7-9",
                desc: "Build AI agents that can take actions. Learn function calling, agent design patterns, and multi-agent systems.",
                categories: ["ai-agents-core", "function-calling", "ai-agents-patterns", "multi-agent"]
            },
            {
                title: "Phase 4: MCP & Orchestration",
                duration: "Weeks 10-12",
                desc: "Master the Model Context Protocol and LLM orchestration frameworks. Connect your agents to real-world tools and services.",
                categories: ["mcp-protocol", "langchain-ecosystem", "claude-code"]
            },
            {
                title: "Phase 5: Full-Stack AI",
                duration: "Weeks 13-15",
                desc: "Build complete AI applications with frontend, backend, databases, and streaming. Learn the full-stack AI engineering toolkit.",
                categories: ["api-design", "streaming-realtime", "frontend-ai", "databases-orm"]
            },
            {
                title: "Phase 6: Infrastructure & DevOps",
                duration: "Weeks 16-18",
                desc: "Deploy and operate AI systems in production. Docker, Kubernetes, CI/CD, and monitoring for AI workloads.",
                categories: ["docker-containers", "kubernetes-ai", "cicd-ai", "deployment-strategies"]
            },
            {
                title: "Phase 7: Production Excellence",
                duration: "Weeks 19-21",
                desc: "Make your AI systems reliable, secure, and cost-effective. Testing, monitoring, guardrails, and optimization.",
                categories: ["testing-eval", "monitoring-observability", "auth-security", "guardrails-safety"]
            },
            {
                title: "Phase 8: Mastery",
                duration: "Weeks 22-24",
                desc: "Advanced topics: cost optimization, context management, memory systems, AI product design, and career growth.",
                categories: ["cost-optimization", "context-management", "memory-state", "ai-product-design", "career-ecosystem"]
            }
        ];

        $('roadmap-timeline').innerHTML = phases.map((phase, i) => {
            const phaseCats = phase.categories.map(cid => getCategoryInfo(cid));
            return `
                <div class="roadmap-phase">
                    <div class="rp-title">${phase.title}</div>
                    <div class="rp-duration">${phase.duration}</div>
                    <div class="rp-desc">${phase.desc}</div>
                    <div class="rp-topics">
                        ${phaseCats.map(c => `
                            <span class="rp-topic-tag" onclick="window.AEH.navigateTo('topics', {category: '${c.id}'})">
                                ${c.icon} ${c.name}
                            </span>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    // ============================================================
    // SEARCH
    // ============================================================
    function setupSearch() {
        const input = $('global-search');
        const dropdown = $('search-results');

        input.addEventListener('input', () => {
            const query = input.value.trim().toLowerCase();
            if (query.length < 2) {
                dropdown.classList.remove('visible');
                return;
            }

            const results = [];

            // Search topics
            topics.forEach(t => {
                if (t.title.toLowerCase().includes(query) ||
                    t.description.toLowerCase().includes(query)) {
                    results.push({ type: 'topic', item: t });
                }
            });

            // Search questions
            questions.forEach(q => {
                if (q.question.toLowerCase().includes(query)) {
                    results.push({ type: 'question', item: q });
                }
            });

            // Search categories
            categories.forEach(c => {
                if (c.name.toLowerCase().includes(query)) {
                    results.push({ type: 'category', item: c });
                }
            });

            if (results.length === 0) {
                dropdown.innerHTML = '<div class="search-result-item"><span class="sr-title">No results found</span></div>';
            } else {
                dropdown.innerHTML = results.slice(0, 15).map(r => {
                    if (r.type === 'topic') {
                        const cat = getCategoryInfo(r.item.category);
                        return `
                            <div class="search-result-item" onclick="window.AEH.navigateTo('topic-detail', '${r.item.id}'); document.getElementById('search-results').classList.remove('visible');">
                                <div class="sr-type">Topic</div>
                                <div class="sr-title">${r.item.title}</div>
                                <div class="sr-category">${cat.icon} ${cat.name}</div>
                            </div>
                        `;
                    } else if (r.type === 'question') {
                        return `
                            <div class="search-result-item" onclick="window.AEH.navigateTo('quiz'); document.getElementById('search-results').classList.remove('visible');">
                                <div class="sr-type">Question</div>
                                <div class="sr-title">${r.item.question.slice(0, 80)}...</div>
                                <div class="sr-category">${getCategoryInfo(r.item.category).name}</div>
                            </div>
                        `;
                    } else {
                        return `
                            <div class="search-result-item" onclick="window.AEH.navigateTo('topics', {category: '${r.item.id}'}); document.getElementById('search-results').classList.remove('visible');">
                                <div class="sr-type">Category</div>
                                <div class="sr-title">${r.item.icon} ${r.item.name}</div>
                                <div class="sr-category">${getTopicsForCategory(r.item.id).length} topics</div>
                            </div>
                        `;
                    }
                }).join('');
            }

            dropdown.classList.add('visible');
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                dropdown.classList.remove('visible');
            }
        });
    }

    // ============================================================
    // MINI STATS & THEME
    // ============================================================
    function updateMiniStats() {
        $('topics-read-count').textContent = progress.readTopics.length;
        const quizPct = progress.totalAttempted ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100) : 0;
        $('quiz-score-mini').textContent = quizPct;
        $('topic-count').textContent = topics.length;
        $('question-count').textContent = questions.length;
    }

    function setupTheme() {
        const saved = localStorage.getItem('aeh_theme');
        if (saved === 'light') {
            document.body.classList.add('light-theme');
            $('theme-toggle').textContent = '☀️';
        }

        $('theme-toggle').addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            localStorage.setItem('aeh_theme', isLight ? 'light' : 'dark');
            $('theme-toggle').textContent = isLight ? '☀️' : '🌙';
        });
    }

    // ============================================================
    // INITIALIZATION
    // ============================================================
    function init() {
        // Setup navigation
        $$('.nav-item').forEach(nav => {
            nav.addEventListener('click', (e) => {
                e.preventDefault();
                navigateTo(nav.dataset.page);
            });
        });

        // Setup sidebar toggle
        $('sidebar-toggle').addEventListener('click', () => {
            $('sidebar').classList.toggle('open');
        });
        $('sidebar-close').addEventListener('click', () => {
            $('sidebar').classList.remove('open');
        });

        // Setup filters
        $('category-filter').innerHTML = '<option value="all">All Categories</option>' +
            categories.sort((a, b) => a.order - b.order).map(c =>
                `<option value="${c.id}">${c.icon} ${c.name}</option>`
            ).join('');

        ['category-filter', 'difficulty-filter', 'status-filter'].forEach(id => {
            $(id).addEventListener('change', () => {
                state.topicFilter.category = $('category-filter').value;
                state.topicFilter.difficulty = $('difficulty-filter').value;
                state.topicFilter.status = $('status-filter').value;
                state.topicPage = 1;
                renderTopicsList();
            });
        });

        // Quiz buttons
        $('start-quiz').addEventListener('click', startQuiz);
        $('quiz-next').addEventListener('click', quizNext);
        $('quiz-prev').addEventListener('click', quizPrev);
        $('quiz-finish').addEventListener('click', finishQuiz);
        $('quiz-retry').addEventListener('click', () => showQuizSetup());
        $('quiz-review').addEventListener('click', () => {
            state.quiz.currentIndex = 0;
            $('quiz-results').style.display = 'none';
            $('quiz-active').style.display = '';
            renderQuizQuestion();
        });

        // Reset progress
        $('reset-progress').addEventListener('click', () => {
            if (confirm('Reset all progress? This cannot be undone.')) {
                progress.readTopics = [];
                progress.quizResults = {};
                progress.totalCorrect = 0;
                progress.totalAttempted = 0;
                saveProgress();
                navigateTo(state.currentPage);
            }
        });

        setupSearch();
        setupTheme();
        updateMiniStats();
        updateNotesCount();
        navigateTo('home');

        console.log(`AI Engineer Hub loaded: ${topics.length} topics, ${questions.length} questions across ${categories.length} categories`);
    }

    // ============================================================
    // NOTES
    // ============================================================
    function getNotes() {
        return JSON.parse(localStorage.getItem('aeh_notes') || '[]');
    }

    function saveNotes(notes) {
        localStorage.setItem('aeh_notes', JSON.stringify(notes));
        updateNotesCount();
    }

    function updateNotesCount() {
        const notes = getNotes();
        const el = $('notes-count');
        if (el) el.textContent = notes.length;
    }

    function addNote() {
        const title = $('note-title').value.trim();
        if (!title) { $('note-title').focus(); return; }

        const note = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: title,
            body: $('note-body').value.trim(),
            type: $('note-type').value,
            category: $('note-category').value,
            priority: $('note-priority').value,
            done: false,
            createdAt: new Date().toISOString()
        };

        const notes = getNotes();
        notes.unshift(note);
        saveNotes(notes);

        // Clear form
        $('note-title').value = '';
        $('note-body').value = '';
        $('note-type').value = 'topic-request';
        $('note-priority').value = 'normal';

        renderNotes();
    }

    function toggleNoteDone(id) {
        const notes = getNotes();
        const note = notes.find(n => n.id === id);
        if (note) { note.done = !note.done; saveNotes(notes); renderNotes(); }
    }

    function deleteNote(id) {
        const notes = getNotes().filter(n => n.id !== id);
        saveNotes(notes);
        renderNotes();
    }

    let notesFilter = 'all';

    function filterNotes(filter) {
        notesFilter = filter;
        $$('.filter-chip').forEach(c => c.classList.remove('active'));
        const btn = document.querySelector(`.filter-chip[data-filter="${filter}"]`);
        if (btn) btn.classList.add('active');
        renderNotes();
    }

    function renderNotes() {
        const notes = getNotes();
        const list = $('notes-list');
        const empty = $('notes-empty');

        // Populate category dropdown
        const catSelect = $('note-category');
        if (catSelect && catSelect.options.length <= 1) {
            CATEGORIES.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.id;
                opt.textContent = c.icon + ' ' + c.name;
                catSelect.appendChild(opt);
            });
        }

        // Stats
        const pending = notes.filter(n => !n.done).length;
        const done = notes.filter(n => n.done).length;
        const totalEl = $('notes-total');
        const pendingEl = $('notes-pending');
        const doneEl = $('notes-done');
        if (totalEl) totalEl.textContent = notes.length;
        if (pendingEl) pendingEl.textContent = pending;
        if (doneEl) doneEl.textContent = done;

        // Filter
        let filtered = notes;
        if (notesFilter === 'pending') filtered = notes.filter(n => !n.done);
        else if (notesFilter === 'done') filtered = notes.filter(n => n.done);
        else if (notesFilter === 'high') filtered = notes.filter(n => n.priority === 'high' && !n.done);

        if (filtered.length === 0) {
            list.style.display = 'none';
            empty.style.display = 'block';
        } else {
            list.style.display = 'flex';
            empty.style.display = 'none';

            const typeLabels = {
                'topic-request': '📚 Topic Request',
                'deep-dive': '🔍 Deep Dive',
                'question-idea': '❓ Question Idea',
                'personal-note': '💡 Personal Note',
                'bug-fix': '🐛 Bug Fix'
            };

            list.innerHTML = filtered.map(n => {
                const cat = CATEGORIES.find(c => c.id === n.category);
                const date = new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                return `
                <div class="note-card ${n.done ? 'done' : ''} ${n.priority === 'high' ? 'high-priority' : ''}">
                    <input type="checkbox" class="note-checkbox" ${n.done ? 'checked' : ''} onchange="AEH.toggleNoteDone('${n.id}')">
                    <div class="note-content">
                        <div class="note-title-text">${n.title}</div>
                        ${n.body ? `<div class="note-body-text">${n.body}</div>` : ''}
                        <div class="note-meta">
                            <span class="note-tag type-${n.type}">${typeLabels[n.type] || n.type}</span>
                            ${cat ? `<span class="note-tag">${cat.icon} ${cat.name}</span>` : ''}
                            ${n.priority === 'high' ? '<span class="note-tag type-bug-fix">🔥 High</span>' : ''}
                            <span class="note-date">${date}</span>
                        </div>
                    </div>
                    <button class="note-delete" onclick="AEH.deleteNote('${n.id}')" title="Delete">×</button>
                </div>`;
            }).join('');
        }

        updateNotesCount();
    }

    function exportNotes() {
        const notes = getNotes().filter(n => !n.done);
        if (notes.length === 0) { alert('No pending notes to export!'); return; }

        const typeLabels = {
            'topic-request': 'Topic Request',
            'deep-dive': 'Need Deeper Explanation',
            'question-idea': 'Question Idea',
            'personal-note': 'Personal Note',
            'bug-fix': 'Something Wrong'
        };

        let text = '=== AI Engineer Hub — Notes Export ===\n';
        text += `Exported: ${new Date().toLocaleDateString()}\n`;
        text += `Pending notes: ${notes.length}\n\n`;

        notes.forEach((n, i) => {
            const cat = CATEGORIES.find(c => c.id === n.category);
            text += `${i + 1}. [${typeLabels[n.type] || n.type}] ${n.title}\n`;
            if (cat) text += `   Category: ${cat.name}\n`;
            if (n.priority === 'high') text += `   Priority: HIGH\n`;
            if (n.body) text += `   Details: ${n.body}\n`;
            text += '\n';
        });

        text += '---\nPaste this in Claude Code and say: "Add these topics to my AI Engineer Hub"';

        // Copy to clipboard
        navigator.clipboard.writeText(text).then(() => {
            alert('Notes copied to clipboard! Paste them in Claude Code.');
        }).catch(() => {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            alert('Notes copied to clipboard! Paste them in Claude Code.');
        });
    }

    // ============================================================
    // CCA EXAM PREP
    // ============================================================
    const ccaState = {
        filter: 'all',
        expandedTopic: null,
        quiz: null,
        tab: 'study'
    };

    const DOMAIN_NAMES = {
        1: 'Agentic Architecture & Orchestration',
        2: 'Tool Design & MCP Integration',
        3: 'Claude Code Configuration & Workflows',
        4: 'Prompt Engineering & Structured Output',
        5: 'Context Management & Reliability'
    };

    const DOMAIN_COLORS = { 1: '#ef4444', 2: '#f59e0b', 3: '#10b981', 4: '#6366f1', 5: '#8b5cf6' };

    function ccaTab(tab) {
        ccaState.tab = tab;
        $$('.cca-tab').forEach(t => t.classList.toggle('active', t.dataset.ccaTab === tab));
        $$('.cca-panel').forEach(p => p.classList.remove('active'));
        $('cca-' + tab + '-panel').classList.add('active');
        if (tab === 'study') renderCCAStudy();
        if (tab === 'progress') renderCCAReadiness();
    }

    function ccaFilterDomain(domain) {
        ccaState.filter = domain;
        $$('.cca-domain-btn').forEach(b => b.classList.toggle('active', b.dataset.domain === domain));
        renderCCAStudy();
    }

    function renderCCAStudy() {
        const ccaTopics = typeof CCA_TOPICS !== 'undefined' ? CCA_TOPICS : [];
        let filtered = ccaTopics;
        if (ccaState.filter !== 'all') {
            filtered = ccaTopics.filter(t => t.domain && t.domain.startsWith('Domain ' + ccaState.filter));
        }

        const list = $('cca-topics-list');
        if (!list) return;

        list.innerHTML = filtered.map(t => {
            const dn = t.domain ? t.domain.match(/Domain (\d)/)?.[1] || '1' : '1';
            const isExpanded = ccaState.expandedTopic === t.id;
            return `
            <div class="cca-topic-card ${isExpanded ? 'expanded' : ''}" onclick="window.AEH.toggleCCATopic('${t.id}')">
                <div class="cca-topic-header">
                    <h3>${t.title}</h3>
                    <span class="cca-domain-tag d${dn}">${t.domain || 'CCA'}</span>
                </div>
                <div class="cca-topic-desc">${t.description}</div>
                ${t.keyPoints ? `<div class="cca-topic-keys">${t.keyPoints.slice(0, 4).map(k => `<span class="cca-topic-key">${k}</span>`).join('')}</div>` : ''}
                ${isExpanded ? `
                    <div class="cca-topic-detail">
                        <div class="td-body">${t.content}</div>
                        ${t.codeExample ? `<pre><code>${escapeHtml(t.codeExample)}</code></pre>` : ''}
                        ${t.references ? `<div class="td-refs"><h4>📖 References</h4><ul>${t.references.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}
                    </div>
                ` : ''}
            </div>`;
        }).join('');
    }

    function escapeHtml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function toggleCCATopic(id) {
        ccaState.expandedTopic = ccaState.expandedTopic === id ? null : id;
        renderCCAStudy();
    }

    // CCA Quiz
    function startCCAQuiz() {
        const ccaQuestions = typeof CCA_QUESTIONS !== 'undefined' ? CCA_QUESTIONS : [];
        const domain = $('cca-domain-select').value;
        const countSel = $('cca-count-select').value;
        const mode = $('cca-mode-select').value;

        let pool = [...ccaQuestions];
        if (domain !== 'all') pool = pool.filter(q => q.domainNumber === parseInt(domain));

        if (mode === 'missed') {
            pool = pool.filter(q => progress.quizResults[q.id] === false);
        }

        if (pool.length === 0) {
            alert('No questions match your filters.');
            return;
        }

        pool = shuffleArray(pool);
        const count = countSel === 'all' ? pool.length : Math.min(parseInt(countSel), pool.length);

        // Shuffle options
        const selected = pool.slice(0, count).map(q => {
            const indices = q.options.map((_, i) => i);
            const sh = shuffleArray(indices);
            return { ...q, options: sh.map(i => q.options[i]), correct: sh.indexOf(q.correct) };
        });

        ccaState.quiz = {
            questions: selected,
            currentIndex: 0,
            answers: {},
            mode: mode,
            startTime: Date.now(),
            timerInterval: setInterval(updateCCATimer, 1000)
        };

        $('cca-practice-setup').style.display = 'none';
        $('cca-quiz-active').style.display = '';
        $('cca-results').style.display = 'none';
        $('cca-q-total').textContent = selected.length;
        renderCCAQuestion();
    }

    function updateCCATimer() {
        if (!ccaState.quiz) return;
        const elapsed = Math.floor((Date.now() - ccaState.quiz.startTime) / 1000);
        $('cca-timer').textContent = formatTime(elapsed);
    }

    function renderCCAQuestion() {
        const quiz = ccaState.quiz;
        if (!quiz) return;
        const q = quiz.questions[quiz.currentIndex];
        if (!q) return;

        const idx = quiz.currentIndex;
        const total = quiz.questions.length;

        $('cca-q-current').textContent = idx + 1;
        $('cca-progress-fill').style.width = ((idx + 1) / total * 100) + '%';
        $('cca-q-domain').textContent = DOMAIN_NAMES[q.domainNumber] || 'CCA';
        $('cca-q-text').textContent = q.question;

        const answered = quiz.answers[q.id] !== undefined;
        const selectedAns = quiz.answers[q.id];

        $('cca-options-list').innerHTML = q.options.map((opt, i) => {
            let cls = 'quiz-option-btn';
            if (answered && quiz.mode === 'practice') {
                cls += ' answered';
                if (i === q.correct) cls += ' correct';
                if (i === selectedAns && i !== q.correct) cls += ' wrong';
                if (i === selectedAns) cls += ' selected';
            } else if (answered) {
                if (i === selectedAns) cls += ' selected';
            }
            return `<button class="${cls}" onclick="window.AEH.selectCCAAnswer(${i})" ${answered && quiz.mode === 'practice' ? 'disabled' : ''}>
                <span class="opt-letter">${String.fromCharCode(65 + i)}</span><span>${opt}</span>
            </button>`;
        }).join('');

        if (answered && quiz.mode === 'practice') {
            $('cca-explanation').style.display = '';
            $('cca-explanation-text').textContent = q.explanation;
        } else {
            $('cca-explanation').style.display = 'none';
        }

        // Score
        const correct = Object.entries(quiz.answers).filter(([id, ans]) => {
            const qq = quiz.questions.find(q => q.id === id);
            return qq && ans === qq.correct;
        }).length;
        $('cca-score-live').textContent = correct;

        // Nav buttons
        $('cca-prev').disabled = idx === 0;
        if (idx === total - 1) {
            $('cca-next').style.display = 'none';
            $('cca-finish').style.display = '';
        } else {
            $('cca-next').style.display = '';
            $('cca-finish').style.display = 'none';
        }
    }

    function selectCCAAnswer(optionIndex) {
        const quiz = ccaState.quiz;
        if (!quiz) return;
        const q = quiz.questions[quiz.currentIndex];
        if (quiz.answers[q.id] !== undefined && quiz.mode === 'practice') return;

        quiz.answers[q.id] = optionIndex;
        progress.quizResults[q.id] = optionIndex === q.correct;
        saveProgress();
        renderCCAQuestion();

        if (quiz.mode !== 'practice' && quiz.currentIndex < quiz.questions.length - 1) {
            setTimeout(() => ccaNav(1), 300);
        }
    }

    function ccaNav(dir) {
        const quiz = ccaState.quiz;
        if (!quiz) return;
        quiz.currentIndex = Math.max(0, Math.min(quiz.questions.length - 1, quiz.currentIndex + dir));
        renderCCAQuestion();
    }

    function finishCCA() {
        const quiz = ccaState.quiz;
        if (!quiz) return;
        clearInterval(quiz.timerInterval);

        const total = quiz.questions.length;
        const correct = Object.entries(quiz.answers).filter(([id, ans]) => {
            const qq = quiz.questions.find(q => q.id === id);
            return qq && ans === qq.correct;
        }).length;
        const wrong = total - correct;
        const pct = Math.round((correct / total) * 100);
        const elapsed = Math.floor((Date.now() - quiz.startTime) / 1000);

        // Score on 1000 scale (like real exam)
        const score = Math.round(pct * 10);
        const passed = score >= 720;

        $('cca-quiz-active').style.display = 'none';
        $('cca-results').style.display = '';
        $('cca-result-percent').textContent = pct + '%';
        $('cca-result-correct').textContent = correct;
        $('cca-result-wrong').textContent = wrong;
        $('cca-result-time').textContent = formatTime(elapsed);

        const passFail = $('cca-pass-fail');
        passFail.textContent = passed ? `PASS (${score}/1000)` : `FAIL (${score}/1000 — need 720)`;
        passFail.className = 'cca-pass-fail ' + (passed ? 'pass' : 'fail');

        $('cca-result-title').textContent = passed ? '🎉 Congratulations!' : '📚 Keep Studying!';

        // Circle animation
        const circle = $('cca-result-circle');
        const circumference = 2 * Math.PI * 54;
        circle.style.strokeDasharray = circumference;
        circle.style.strokeDashoffset = circumference - (pct / 100) * circumference;

        // Domain breakdown
        const domainResults = {};
        for (let d = 1; d <= 5; d++) {
            const dqs = quiz.questions.filter(q => q.domainNumber === d);
            const dCorrect = dqs.filter(q => quiz.answers[q.id] === q.correct).length;
            domainResults[d] = { total: dqs.length, correct: dCorrect, pct: dqs.length ? Math.round(dCorrect / dqs.length * 100) : 0 };
        }

        $('cca-domain-breakdown').innerHTML = Object.entries(domainResults).filter(([_, v]) => v.total > 0).map(([d, v]) => `
            <div class="cca-domain-row">
                <span class="domain-name">D${d}: ${DOMAIN_NAMES[d]}</span>
                <div class="domain-bar"><div class="domain-bar-fill" style="width:${v.pct}%; background:${DOMAIN_COLORS[d]}"></div></div>
                <span class="domain-score" style="color:${v.pct >= 72 ? '#10b981' : '#ef4444'}">${v.correct}/${v.total} (${v.pct}%)</span>
            </div>
        `).join('');

        saveProgress();
    }

    function reviewCCA() {
        const quiz = ccaState.quiz;
        if (!quiz) return;
        quiz.mode = 'practice';
        quiz.currentIndex = 0;
        $('cca-results').style.display = 'none';
        $('cca-quiz-active').style.display = '';
        renderCCAQuestion();
    }

    function renderCCAReadiness() {
        const ccaQuestions = typeof CCA_QUESTIONS !== 'undefined' ? CCA_QUESTIONS : [];
        const ccaTopics = typeof CCA_TOPICS !== 'undefined' ? CCA_TOPICS : [];

        const container = $('cca-readiness-content');
        if (!container) return;

        // Calculate per-domain stats
        let html = '<h3 style="margin-bottom:20px">Exam Readiness by Domain</h3>';

        for (let d = 1; d <= 5; d++) {
            const dQuestions = ccaQuestions.filter(q => q.domainNumber === d);
            const attempted = dQuestions.filter(q => progress.quizResults[q.id] !== undefined);
            const correct = dQuestions.filter(q => progress.quizResults[q.id] === true);
            const pct = attempted.length ? Math.round(correct.length / attempted.length * 100) : 0;
            const level = pct >= 72 ? 'good' : pct >= 50 ? 'medium' : 'low';
            const dTopics = ccaTopics.filter(t => t.domain && t.domain.startsWith('Domain ' + d));

            html += `
            <div class="cca-readiness-card">
                <h3>Domain ${d}: ${DOMAIN_NAMES[d]}</h3>
                <div class="readiness-bar"><div class="readiness-bar-fill ${level}" style="width:${pct}%"></div></div>
                <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--text-secondary);margin-bottom:8px">
                    <span>${correct.length}/${attempted.length} correct (${pct}%)</span>
                    <span>${attempted.length}/${dQuestions.length} attempted</span>
                </div>
                <div style="font-size:13px;color:var(--text-secondary)">${dTopics.length} study topics available</div>
                ${pct < 72 && attempted.length > 0 ? `<div style="margin-top:8px;padding:8px 12px;background:rgba(239,68,68,0.1);border-radius:6px;font-size:13px;color:#ef4444">⚠️ Below passing threshold (72%). Review this domain.</div>` : ''}
                ${pct >= 72 && attempted.length > 0 ? `<div style="margin-top:8px;padding:8px 12px;background:rgba(16,185,129,0.1);border-radius:6px;font-size:13px;color:#10b981">✅ Above passing threshold!</div>` : ''}
            </div>`;
        }

        // Overall
        const allAttempted = ccaQuestions.filter(q => progress.quizResults[q.id] !== undefined);
        const allCorrect = ccaQuestions.filter(q => progress.quizResults[q.id] === true);
        const overallPct = allAttempted.length ? Math.round(allCorrect.length / allAttempted.length * 100) : 0;
        const overallScore = overallPct * 10;

        html += `
        <div class="cca-readiness-card" style="border-color:var(--accent)">
            <h3>Overall Readiness</h3>
            <div style="font-size:36px;font-weight:900;text-align:center;margin:16px 0;color:${overallScore >= 720 ? '#10b981' : 'var(--text-primary)'}">${overallScore}/1000</div>
            <div style="text-align:center;font-size:14px;color:var(--text-secondary)">
                ${allAttempted.length}/${ccaQuestions.length} questions attempted · ${allCorrect.length} correct
            </div>
            <div style="text-align:center;margin-top:12px;font-size:16px;font-weight:700;color:${overallScore >= 720 ? '#10b981' : '#ef4444'}">
                ${overallScore >= 720 ? '🎉 You\'re ready to take the exam!' : overallScore >= 500 ? '📚 Getting there — keep practicing weak domains' : '🚀 Keep studying — focus on topics first, then practice'}
            </div>
        </div>`;

        container.innerHTML = html;
    }

    // Expose API for inline event handlers
    window.AEH = {
        navigateTo,
        toggleRead,
        selectAnswer,
        topicPageNav: (page) => { state.topicPage = page; renderTopicsList(); },
        addNote,
        toggleNoteDone,
        deleteNote,
        filterNotes,
        exportNotes,
        ccaTab,
        ccaFilterDomain,
        toggleCCATopic,
        startCCAQuiz,
        selectCCAAnswer,
        ccaNav,
        finishCCA,
        reviewCCA
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
