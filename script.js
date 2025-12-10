// SINETCH - Interactive JavaScript Functionality

// Global Variables
let currentSection = 'home';
let tooltipTimeout;
let moodData = JSON.parse(localStorage.getItem('sinetch_moodData')) || [];
let journalEntries = JSON.parse(localStorage.getItem('sinetch_journalEntries')) || [];

// Tooltip System
const tooltip = document.getElementById('cursorTooltip');
const tooltipMessages = {
    // Navigation tooltips
    'nav-home': 'Welcome to your safe space! Explore all the features designed to support your journey!',
    'nav-journal': 'Write private reflections or share experiences that can inspire others. How can your story help build understanding?',
    'nav-mood': 'Track your daily emotions and discover patterns. Multiple entries per day allowed with real-time timestamps.',
    'nav-graph': 'Visualize your emotional journey over time. What insights can you gain to improve your well-being?',
    'nav-resources': 'Access articles, videos, and guides about LGBTQIA+ issues. How can this knowledge help you become an ally!',
    // Feature tooltips
    'new-entry-btn': 'Click to start a new journal entry. Remember: your experiences can inspire understanding and acceptance.',
    'log-mood': 'Log how you\'re feeling right now. Your emotions influence your choices and interactions.',
    'refresh-graph': 'Update your mood visualization to see the latest trends and patterns.'
};

// Initialize tooltip system
function initTooltip() {
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('mousemove', handleMouseMove);
}

function handleMouseOver(e) {
    const target = e.target.closest('[data-tooltip]');
    if (target && !target.disabled && target.style.pointerEvents !== 'none') {
        const message = tooltipMessages[target.dataset.tooltip];
        if (message) {
            clearTimeout(tooltipTimeout);
            tooltip.textContent = message;
            tooltip.classList.add('visible');
        }
    }
}

function handleMouseOut(e) {
    const target = e.target.closest('[data-tooltip]');
    if (target) {
        tooltipTimeout = setTimeout(() => {
            tooltip.classList.remove('visible');
        }, 300);
    }
}

function handleMouseMove(e) {
    if (tooltip.classList.contains('visible')) {
        tooltip.style.left = e.pageX + 15 + 'px';
        tooltip.style.top = e.pageY + 15 + 'px';
    }
}

// Navigation System
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.dataset.section;
            switchSection(sectionId);
        });
    });
}

function switchSection(sectionId) {
    // Hide current section
    const currentSectionEl = document.getElementById(currentSection);
    if (currentSectionEl) {
        currentSectionEl.classList.remove('active');
    }

    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

    // Show new section
    const newSectionEl = document.getElementById(sectionId);
    if (newSectionEl) {
        newSectionEl.classList.add('active');
        currentSection = sectionId;

        // Special handling for assessment sections: ensure only the dashboard is visible initially
        if (sectionId === 'assessment') {
            document.getElementById('assessment').style.display = 'block';
            document.getElementById('assessment-quiz').style.display = 'none';
            document.getElementById('assessment-results').style.display = 'none';
        } else {
            // For all other sections, ensure assessment specific sections are hidden
            document.getElementById('assessment').style.display = 'none';
            document.getElementById('assessment-quiz').style.display = 'none';
            document.getElementById('assessment-results').style.display = 'none';
        }
    }

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Journal Functionality
function initJournal() {
    const newEntryBtn = document.getElementById('new-entry-btn');
    const entryForm = document.getElementById('entry-form');
    const cancelBtn = document.getElementById('cancel-entry');
    const saveBtn = document.getElementById('save-entry');

    // Ensure form is initially hidden and button is visible
    entryForm.style.display = 'none';
    newEntryBtn.style.display = 'inline-flex';

    newEntryBtn.addEventListener('click', () => {
        entryForm.style.display = 'block';
        newEntryBtn.style.display = 'none';
        // Scroll to form
        entryForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    cancelBtn.addEventListener('click', () => {
        entryForm.style.display = 'none';
        newEntryBtn.style.display = 'inline-flex';
        clearJournalForm();
    });

    saveBtn.addEventListener('click', saveJournalEntry);

    loadJournalEntries(); // Initial load
}

function clearJournalForm() {
    document.getElementById('entry-title').value = '';
    document.getElementById('entry-content').value = '';
}

function saveJournalEntry() {
    const title = document.getElementById('entry-title').value.trim();
    const content = document.getElementById('entry-content').value.trim();

    if (!title || !content) {
        alert('Please fill in both title and content.');
        return;
    }

    const entry = {
        id: Date.now(),
        title,
        content,
        author: 'Anonymous User', // Community chat related nickname removed
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        dateTime: new Date().toLocaleString()
    };

    journalEntries.unshift(entry);
    localStorage.setItem('sinetch_journalEntries', JSON.stringify(journalEntries));

    clearJournalForm();
    document.getElementById('entry-form').style.display = 'none';
    document.getElementById('new-entry-btn').style.display = 'inline-flex';

    loadJournalEntries(); // Refresh entries
    showNotification('Journal entry saved successfully!');
}

function loadJournalEntries() {
    const entriesList = document.getElementById('entries-list');
    entriesList.innerHTML = ''; // Clear current entries

    journalEntries = JSON.parse(localStorage.getItem('sinetch_journalEntries')) || [];

    if (journalEntries.length === 0) {
        entriesList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No journal entries yet. Start writing your thoughts!</p>';
        return;
    }

    journalEntries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    journalEntries.forEach(entry => {
        const entryEl = document.createElement('div');
        entryEl.className = 'entry-item';

        const previewContent = entry.content.split('\n').slice(0, 3).join('\n'); // First 3 lines

        entryEl.innerHTML = `
            <div class="entry-header">
                <h4>${entry.title}</h4>
                <div class="entry-meta">
                    <span class="entry-date">${entry.dateTime}</span>
                </div>
            </div>
            <div class="entry-content">${previewContent.replace(/\n/g, '<br>')}...</div>
            <div class="entry-actions">
                <button class="btn-secondary" onclick="deleteJournalEntry(${entry.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        entriesList.appendChild(entryEl);
    });
}

function deleteJournalEntry(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        journalEntries = journalEntries.filter(entry => entry.id !== id);
        localStorage.setItem('sinetch_journalEntries', JSON.stringify(journalEntries));
        loadJournalEntries(); // Refresh entries after deletion
        showNotification('Entry deleted.');
    }
}

// Mood Tracker Functionality
function initMoodTracker() {
    const moodBtns = document.querySelectorAll('.mood-button');
    const logBtn = document.getElementById('log-mood');

    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            moodBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });

    logBtn.addEventListener('click', logMood);

    loadTodaysMoods();
}

function logMood() {
    const selectedMood = document.querySelector('.mood-button.selected');
    const note = document.getElementById('mood-note').value.trim();

    if (!selectedMood) {
        showNotification('Please select a mood emoji first.');
        return;
    }

    const mood = selectedMood.dataset.mood;
    const emojiMap = {
        'joyful': '😄',
        'happy': '😊',
        'content': '😐',
        'sad': '😢',
        'anxious': '😰',
        'angry': '😠',
        'excited': '🤩',
        'calm': '😌'
    };

    // Reload mood data to ensure we have the latest
    moodData = JSON.parse(localStorage.getItem('sinetch_moodData')) || [];

    const moodEntry = {
        id: Date.now(),
        mood,
        note,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        emoji: emojiMap[mood] || '😐'
    };

    moodData.push(moodEntry);
    localStorage.setItem('sinetch_moodData', JSON.stringify(moodData));

    // Clear form
    document.querySelectorAll('.mood-button').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('mood-note').value = '';

    loadTodaysMoods();

    // Update graph in background without switching sections
    updateMoodGraph();

    showNotification('Mood logged successfully! Check your mood graph for insights.');
}

function loadTodaysMoods() {
    // Reload mood data from localStorage to ensure we have the latest data
    moodData = JSON.parse(localStorage.getItem('sinetch_moodData')) || [];

    const today = new Date().toLocaleDateString();
    const todaysMoods = moodData.filter(entry => entry.date === today);
    const recentMoodsEl = document.getElementById('recent-moods');

    if (todaysMoods.length === 0) {
        recentMoodsEl.innerHTML = '<h3>Today\'s Moods</h3><p style="text-align: center; color: #6c757d; padding: 2rem;">No moods logged today. How are you feeling?</p>';
        return;
    }

    const emojiMap = {
        'joyful': '😄',
        'happy': '😊',
        'content': '😐',
        'sad': '😢',
        'anxious': '😰',
        'angry': '😠',
        'excited': '🤩',
        'calm': '😌'
    };

    let html = '<h3>Today\'s Moods</h3>';
    todaysMoods.slice().reverse().forEach(mood => {
        const emoji = emojiMap[mood.mood] || '😐';
        html += `
            <div class="mood-entry">
                <div class="mood-entry-icon">
                    <span class="mood-entry-emoji">${emoji}</span>
                </div>
                <div class="mood-entry-content">
                    <div class="mood-entry-mood">${mood.mood.charAt(0).toUpperCase() + mood.mood.slice(1)}</div>
                    ${mood.note ? `<div class="mood-entry-note">${mood.note}</div>` : ''}
                    <div class="mood-entry-time">${mood.time}</div>
                </div>
            </div>
        `;
    });

    recentMoodsEl.innerHTML = html;
}

// Mood Graph Functionality
let moodChart = null;

function initMoodGraph() {
    const refreshBtn = document.getElementById('refresh-graph');
    const timeRangeSelect = document.getElementById('time-range');

    refreshBtn.addEventListener('click', updateMoodGraph);
    timeRangeSelect.addEventListener('change', updateMoodGraph);

    updateMoodGraph();
}

function updateMoodGraph() {
    // Reload mood data from localStorage to ensure we have the latest data
    moodData = JSON.parse(localStorage.getItem('sinetch_moodData')) || [];

    // Add sample data for testing if no data exists
    if (moodData.length === 0) {
        const now = new Date();
        const todayDate = now.toLocaleDateString();

        const sampleData = [
            { id: Date.now() - 300000, mood: 'happy', note: 'Feeling good today!', timestamp: new Date(now.getTime() - 300000).toISOString(), date: todayDate, time: new Date(now.getTime() - 300000).toLocaleTimeString() },
            { id: Date.now() - 200000, mood: 'content', note: 'Productive morning', timestamp: new Date(now.getTime() - 200000).toISOString(), date: todayDate, time: new Date(now.getTime() - 200000).toLocaleTimeString() },
            { id: Date.now(), mood: 'excited', note: 'Looking forward to the weekend', timestamp: now.toISOString(), date: todayDate, time: now.toLocaleTimeString() }
        ];
        localStorage.setItem('sinetch_moodData', JSON.stringify(sampleData));
        moodData = sampleData;
    }

    const timeRange = parseInt(document.getElementById('time-range').value);
    let filteredData = [];

    if (timeRange === 1) {
        // Today only
        const today = new Date().toLocaleDateString();
        filteredData = moodData.filter(entry => entry.date === today);
    } else {
        // Last N days
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - timeRange);
        filteredData = moodData.filter(entry => new Date(entry.timestamp) >= cutoffDate);
    }

    console.log('Filtered Mood Data:', filteredData); // Debug log

    if (filteredData.length === 0) {
        // Show empty chart with message
        const timeRangeText = timeRange === 1 ? 'today' : `the last ${timeRange} days`;
        const emptyLabels = [`No mood data for ${timeRangeText}`];
        const emptyData = [0];

        renderMoodChart(emptyLabels, emptyData, timeRange);
        document.getElementById('insights-content').innerHTML = `
            <div class="insight-item" style="text-align: center; background: var(--light-bg); padding: 1.5rem; border-radius: var(--border-radius); border-left: 4px solid var(--medium-gray);">
                <h5>No Mood Data Yet!</h5>
                <p>Start logging your moods to unlock personalized emotional insights and discover your unique patterns.</p>
                <p><em>Your emotional journey is waiting to be explored! 📝</em></p>
            </div>
        `;
        return;
    }

    const moodScores = {
        'joyful': 8, 'excited': 7, 'happy': 6, 'content': 5,
        'calm': 4, 'sad': 3, 'anxious': 2, 'angry': 1
    };

    let labels = [];
    let data = [];

    if (timeRange == 1) {
        // For daily view, show mood over time during the day
        const todayData = moodData.filter(entry =>
            entry.date === new Date().toLocaleDateString()
        ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        if (todayData.length > 0) {
            todayData.forEach(entry => {
                const time = new Date(entry.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                labels.push(`${time} - ${entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}`);
                data.push(moodScores[entry.mood]);
            });
        } else {
            labels = ['No moods logged today yet'];
            data = [0];
        }
    } else {
        // Group by date for longer periods
        const dateGroups = {};
        filteredData.forEach(entry => {
            const date = entry.date;
            if (!dateGroups[date]) {
                dateGroups[date] = [];
            }
            dateGroups[date].push(entry);
        });

        Object.keys(dateGroups).sort().forEach(date => {
            const dayMoods = dateGroups[date];
            const avgScore = dayMoods.reduce((sum, mood) => sum + moodScores[mood.mood], 0) / dayMoods.length;

            labels.push(date);
            data.push(avgScore.toFixed(1));
        });
    }

    renderMoodChart(labels, data, timeRange);
    document.getElementById('insights-content').innerHTML = generateInsightSummary(filteredData);
}

function renderMoodChart(labels, data, timeRange) {
    const ctx = document.getElementById('mood-chart').getContext('2d');

    if (moodChart) {
        moodChart.destroy();
    }

    const isDaily = timeRange == 1;
    const isEmpty = labels.length === 1 && labels[0] === 'No moods logged today yet';

    // Calculate trend line if we have enough data
    let trendData = [];
    if (!isEmpty && data.length > 2) {
        // Simple linear regression for trend
        const n = data.length;
        const sumX = data.reduce((sum, _, i) => sum + i, 0);
        const sumY = data.reduce((sum, val) => sum + parseFloat(val), 0);
        const sumXY = data.reduce((sum, val, i) => sum + i * parseFloat(val), 0);
        const sumXX = data.reduce((sum, _, i) => sum + i * i, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        trendData = data.map((_, i) => slope * i + intercept);
    }

    // Color coding based on mood levels
    const getColorForValue = (value) => {
        if (value >= 7) return { border: '#4CAF50', background: 'rgba(76, 175, 80, 0.2)' }; // Green - Very positive
        if (value >= 5) return { border: '#2196F3', background: 'rgba(33, 150, 243, 0.2)' }; // Blue - Positive
        if (value >= 3) return { border: '#FF9800', background: 'rgba(255, 152, 0, 0.2)' }; // Orange - Mixed
        return { border: '#F44336', background: 'rgba(244, 67, 54, 0.2)' }; // Red - Challenging
    };

    const datasets = [];

    if (!isEmpty) {
        // Main mood data
        datasets.push({
            label: isDaily ? 'Your Mood Over Time' : 'Average Mood Trend',
            data: data,
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 3,
            fill: false,
            tension: isDaily ? 0.3 : 0.4,
            pointBackgroundColor: data.map(val => getColorForValue(parseFloat(val)).border),
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: isDaily ? 6 : 4,
            pointHoverRadius: isDaily ? 8 : 6,
            pointStyle: 'circle'
        });

        // Trend line if available
        if (trendData.length > 0) {
            datasets.push({
                label: 'Overall Trend',
                data: trendData,
                borderColor: '#FF6B6B',
                backgroundColor: 'rgba(255, 107, 107, 0.1)',
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                tension: 0.2,
                pointRadius: 0,
                pointHoverRadius: 0
            });
        }
    } else {
        // Empty state
        datasets.push({
            label: 'Start logging moods to see your emotional patterns!',
            data: data,
            borderColor: '#cccccc',
            backgroundColor: 'rgba(204, 204, 204, 0.1)',
            borderWidth: 2,
            fill: false,
            tension: 0,
            pointBackgroundColor: '#cccccc',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
        });
    }

    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }

    moodChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: datasets.length > 1,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#667eea',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            const datasetLabel = context.dataset.label;
                            const value = context.parsed.y;
                            const moods = ['😠 Angry', '😰 Anxious', '😢 Sad', '😌 Calm', '😐 Content', '😊 Happy', '🤩 Excited', '😄 Joyful'];

                            if (datasetLabel.includes('Trend')) {
                                return `${datasetLabel}: ${value.toFixed(1)}`;
                            } else {
                                const moodName = moods[Math.round(value) - 1] || value;
                                return `${datasetLabel}: ${moodName} (${value.toFixed(1)})`;
                            }
                        }
                    }
                }
            },
            interaction: {
                mode: 'index',
                intersect: false
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 1,
                    max: 8,
                    ticks: {
                        callback: function(value) {
                            const moods = ['😠 Angry', '😰 Anxious', '😢 Sad', '😌 Calm', '😐 Content', '😊 Happy', '🤩 Excited', '😄 Joyful'];
                            return moods[value - 1] || value;
                        },
                        padding: 10
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: isDaily ? 'Time of Day' : 'Date',
                        padding: { top: 10 }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 0
                    }
                }
            }
        }
    });
}

function generateInsightSummary(moods) {
    const moodScores = {
        'joyful': 8, 'excited': 7, 'happy': 6, 'content': 5,
        'calm': 4, 'sad': 3, 'anxious': 2, 'angry': 1
    };
    const emojiMap = {
        'joyful': '😄', 'happy': '😊', 'content': '😐', 'sad': '😢',
        'anxious': '😰', 'angry': '😠', 'excited': '🤩', 'calm': '😌'
    };

    let analysisData = moods;

    if (analysisData.length === 0) {
        return `
            <div class="emotional-summary-card">
                <p style="text-align: center; color: var(--text-secondary); padding: 1rem;">
                    No mood data yet! Start logging your moods to unlock personalized emotional insights. 📝
                </p>
            </div>
        `;
    }

    analysisData.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const moodCounts = {};
    let totalScore = 0;
    let lowestMoodScore = 9;
    let highestMoodScore = 0;
    let lowestMoodEntry = null;
    let highestMoodEntry = null;

    analysisData.forEach(entry => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        const score = moodScores[entry.mood] || 0;
        totalScore += score;

        if (score < lowestMoodScore) {
            lowestMoodScore = score;
            lowestMoodEntry = entry;
        }
        if (score > highestMoodScore) {
            highestMoodScore = score;
            highestMoodEntry = entry;
        }
    });

    const sortedMoods = Object.entries(moodCounts).sort(([, countA], [, countB]) => countB - countA);
    const mostFrequentEmotion = sortedMoods.length > 0 ? sortedMoods[0][0] : 'N/A';

    const averageMoodScore = (totalScore / analysisData.length).toFixed(1);

    // Emotional trend calculation
    let emotionalTrend = 'stable';
    if (analysisData.length > 2) {
        const firstScore = moodScores[analysisData[0].mood];
        const lastScore = moodScores[analysisData[analysisData.length - 1].mood];
        if (lastScore > firstScore + 1) { // A threshold of 1 for noticeable change
            emotionalTrend = 'improving';
        } else if (lastScore < firstScore - 1) {
            emotionalTrend = 'declining';
        }
    }

    // Reflection Insight
    let reflectionInsight = '';
    if (emotionalTrend === 'improving') {
        reflectionInsight = 'It\'s wonderful to see your emotional well-being on an upward trend. Keep embracing what brings you joy!';
    } else if (emotionalTrend === 'declining') {
        reflectionInsight = 'It looks like you\'ve been facing some challenges. Remember, it\'s okay to seek support and practice extra self-compassion during these times.';
    } else {
        reflectionInsight = 'Your emotional landscape has been quite steady. Noticing these patterns can help you maintain your balance.';
    }

    return `
        <div class="emotional-summary-card">
            <div class="summary-section">
                <h4>📌 &nbsp; <strong>Emotional Summary</strong></h4>
                <ul>
                    <li>• Most frequent emotion: <strong>${mostFrequentEmotion.charAt(0).toUpperCase() + mostFrequentEmotion.slice(1)}</strong> ${emojiMap[mostFrequentEmotion] || ''}</li>
                    <li>• Average mood score: <strong>${averageMoodScore}</strong> out of 8</li>
                    <li>• Emotional trend: <strong>${emotionalTrend.charAt(0).toUpperCase() + emotionalTrend.slice(1)}</strong></li>
                </ul>
            </div>
            ${highestMoodEntry ? `
            <div class="summary-section">
                <h4>⭐ &nbsp; <strong>High Point</strong></h4>
                <ul>
                    <li>• Emotion: <strong>${highestMoodEntry.mood.charAt(0).toUpperCase() + highestMoodEntry.mood.slice(1)}</strong> ${emojiMap[highestMoodEntry.mood] || ''}</li>
                    <li>• Date & Time: ${new Date(highestMoodEntry.timestamp).toLocaleString()}</li>
                </ul>
            </div>` : ''}
            ${lowestMoodEntry ? `
            <div class="summary-section">
                <h4>⚠️ &nbsp; <strong>Low Point</strong></h4>
                <ul>
                    <li>• Emotion: <strong>${lowestMoodEntry.mood.charAt(0).toUpperCase() + lowestMoodEntry.mood.slice(1)}</strong> ${emojiMap[lowestMoodEntry.mood] || ''}</li>
                    <li>• Date & Time: ${new Date(lowestMoodEntry.timestamp).toLocaleString()}</li>
                </ul>
            </div>` : ''}
            <div class="summary-section">
                <h4>💡 &nbsp; <strong>Reflection Insight</strong></h4>
                <p>${reflectionInsight}</p>
            </div>
        </div>
    `;
}
// Resources Functionality
function handleResourceTabClick(category) {
    // Hide all resource sections
    const sections = document.querySelectorAll('.resource-section');
    sections.forEach(section => section.classList.remove('active'));

    // Show the selected section
    const targetSection = document.getElementById(category + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update tab active state
    const tabs = document.querySelectorAll('.resource-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    const activeTab = document.querySelector(`[data-category="${category}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }
}

function initGuideNavigation() {
    const guideNavBtns = document.querySelectorAll('.guide-nav-btn');

    guideNavBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const guideSection = btn.dataset.guideSection;

            // Update active button
            guideNavBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show guide section
            document.querySelectorAll('.guide-section').forEach(section => {
                section.classList.remove('active');
            });

            const targetSection = document.getElementById(guideSection + '-section');
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

function initResources() {
    const resourceTabs = document.querySelectorAll('.resource-tab');

    resourceTabs.forEach((tab, index) => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const category = tab.dataset.category;

            // Update active tab
            resourceTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Load content dynamically
            handleResourceTabClick(category);

            // Smooth scroll to content
            const resourceContent = document.querySelector('.resource-content');
            if (resourceContent) {
                resourceContent.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Load initial content
    handleResourceTabClick('articles');
}

// Utility Functions
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #43e97b, #38f9d7);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        ">
            ${message}
        </div>
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add notification styles to CSS (via JavaScript for dynamic notifications)
const notificationStyles = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Dark Mode Functionality
function initDarkMode() {
    const themeToggle = document.getElementById('theme-toggle');
    const toggleCircle = document.querySelector('.toggle-circle');
    const sunIcon = toggleCircle.querySelector('.theme-icon.sun');
    const moonIcon = toggleCircle.querySelector('.theme-icon.moon');

    // Retrieve theme from localStorage or default to light
    const currentTheme = localStorage.getItem('sinetch-theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme); // Set on documentElement
    themeToggle.checked = currentTheme === 'dark';

    // Update icons immediately based on current theme
    if (currentTheme === 'dark') {
        sunIcon.style.opacity = '0';
        moonIcon.style.opacity = '1';
    } else {
        sunIcon.style.opacity = '1';
        moonIcon.style.opacity = '0';
    }

    // Theme toggle event listener
    themeToggle.addEventListener('change', function() {
        const newTheme = this.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme); // Set on documentElement
        localStorage.setItem('sinetch-theme', newTheme);

        // Animate icons during transition
        if (newTheme === 'dark') {
            sunIcon.style.opacity = '0';
            moonIcon.style.opacity = '1';
        } else {
            sunIcon.style.opacity = '1';
            moonIcon.style.opacity = '0';
        }

        // Update chart if it exists
        if (moodChart) {
            updateChartTheme(newTheme);
        }
    });
}

function updateChartTheme(theme) {
    if (moodChart) {
        const textColor = theme === 'dark' ? '#e0e0e0' : '#2d3748';
        const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

        moodChart.options.scales.x.ticks.color = textColor;
        moodChart.options.scales.y.ticks.color = textColor;
        moodChart.options.scales.x.grid.color = gridColor;
        moodChart.options.scales.y.grid.color = gridColor;
        moodChart.options.plugins.legend.labels.color = textColor;

        moodChart.update();
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initDarkMode();
    initTooltip();
    initNavigation();
    initJournal();
    initMoodTracker();
    initMoodGraph();
    initResources();

    // Add tooltip attributes to interactive elements
    addTooltipAttributes();

    // Ensure all buttons are clickable
    ensureButtonClickability();

    // Show welcome message
    setTimeout(() => {
        showNotification('Welcome to SINETCH! 🌈 Explore the features and begin your journey of understanding.');
    }, 1000);
});

function ensureButtonClickability() {
    // Force pointer events on all buttons
    const allButtons = document.querySelectorAll('button, .mood-btn, .resource-tab');
    allButtons.forEach(btn => {
        btn.style.pointerEvents = 'auto';
        btn.style.cursor = 'pointer';
    });

    // Debug: Log button counts
    console.log('Resource tabs:', document.querySelectorAll('.resource-tab').length);
}

// Accordion functionality
function toggleAccordion(button) {
    const accordionItem = button.parentElement;
    const content = button.nextElementSibling;
    const arrow = button.querySelector('.accordion-arrow');

    // Close all other accordions
    const allItems = document.querySelectorAll('.accordion-item');
    allItems.forEach(item => {
        if (item !== accordionItem) {
            const itemContent = item.querySelector('.accordion-content');
            const itemArrow = item.querySelector('.accordion-arrow');
            if (itemContent) itemContent.style.display = 'none';
            if (itemArrow) itemArrow.textContent = '▼';
            item.classList.remove('active');
        }
    });

    // Toggle current accordion
    if (content.style.display === 'block') {
        content.style.display = 'none';
        arrow.textContent = '▼';
        accordionItem.classList.remove('active');
    } else {
        content.style.display = 'block';
        arrow.textContent = '▲';
        accordionItem.classList.add('active');
    }
}

function addTooltipAttributes() {
    // Navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.setAttribute('data-tooltip', `nav-${btn.dataset.section}`);
    });

    // Feature buttons
    document.getElementById('new-entry-btn').setAttribute('data-tooltip', 'new-entry-btn');
    document.getElementById('log-mood').setAttribute('data-tooltip', 'log-mood');
    document.getElementById('refresh-graph').setAttribute('data-tooltip', 'refresh-graph');
}

// Assessment System Variables
let currentAssessment = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let assessmentData = {
    mood: {
        title: "Mood Assessment",
        questions: [
            {
                question: "How would you rate your overall mood today?",
                options: ["Very Low", "Low", "Neutral", "Good", "Excellent"],
                correctAnswerIndex: 4, // Assuming 'Excellent' is the desired correct/best answer
                type: "mood"
            },
            {
                question: "How often do you feel anxious or worried?",
                options: ["Very Often", "Often", "Sometimes", "Rarely", "Never"],
                correctAnswerIndex: 4, // Assuming 'Never' is the desired correct/best answer for less anxiety
                type: "anxiety"
            },
            {
                question: "How well do you sleep at night?",
                options: ["Very Poorly", "Poorly", "Average", "Well", "Very Well"],
                correctAnswerIndex: 4, // Assuming 'Very Well' is the desired correct/best answer
                type: "sleep"
            },
            {
                question: "How energetic do you feel throughout the day?",
                options: ["Not Energetic", "Low Energy", "Moderate", "Energetic", "Very Energetic"],
                correctAnswerIndex: 4, // Assuming 'Very Energetic' is the desired correct/best answer
                type: "energy"
            },
            {
                question: "How satisfied are you with your social connections?",
                options: ["Not Satisfied", "Somewhat", "Neutral", "Satisfied", "Very Satisfied"],
                correctAnswerIndex: 4, // Assuming 'Very Satisfied' is the desired correct/best answer
                type: "social"
            },
            {
                question: "How often do you experience positive emotions?",
                options: ["Rarely", "Sometimes", "Often", "Very Often", "Almost Always"],
                correctAnswerIndex: 4, // Assuming 'Almost Always' is the desired correct/best answer
                type: "positive"
            },
            {
                question: "How do you cope with stress?",
                options: ["Poorly", "Not Well", "Adequately", "Well", "Very Well"],
                correctAnswerIndex: 4, // Assuming 'Very Well' is the desired correct/best answer
                type: "coping"
            },
            {
                question: "How optimistic are you about the future?",
                options: ["Not Optimistic", "Somewhat", "Neutral", "Optimistic", "Very Optimistic"],
                correctAnswerIndex: 4, // Assuming 'Very Optimistic' is the desired correct/best answer
                type: "optimism"
            }
        ]
    },
    identity: {
        title: "Identity Exploration Assessment",
        questions: [
            {
                question: "How comfortable are you with your gender identity?",
                options: ["Not Comfortable", "Somewhat", "Neutral", "Comfortable", "Very Comfortable"],
                correctAnswerIndex: 4, // Assuming 'Very Comfortable' is the desired correct/best answer
                type: "gender_comfort"
            },
            {
                question: "How well do you understand LGBTQIA+ concepts?",
                options: ["Not Well", "Somewhat", "Moderately", "Well", "Very Well"],
                correctAnswerIndex: 4, // Assuming 'Very Well' is the desired correct/best answer
                type: "understanding"
            },
            {
                question: "How openly do you express your identity?",
                options: ["Not Openly", "Somewhat", "Neutral", "Openly", "Very Openly"],
                correctAnswerIndex: 4, // Assuming 'Very Openly' is the desired correct/best answer
                type: "expression"
            },
            {
                question: "How supportive is your environment?",
                options: ["Not Supportive", "Somewhat", "Neutral", "Supportive", "Very Supportive"],
                correctAnswerIndex: 4, // Assuming 'Very Supportive' is the desired correct/best answer
                type: "support"
            },
            {
                question: "How confident are you in your self-identification?",
                options: ["Not Confident", "Somewhat", "Neutral", "Confident", "Very Confident"],
                correctAnswerIndex: 4, // Assuming 'Very Confident' is the desired correct/best answer
                type: "confidence"
            },
            {
                question: "How often do you educate others about LGBTQIA+ topics?",
                options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
                correctAnswerIndex: 4, // Assuming 'Very Often' is the desired correct/best answer
                type: "education"
            },
            {
                question: "How connected do you feel to the LGBTQIA+ community?",
                options: ["Not Connected", "Somewhat", "Neutral", "Connected", "Very Connected"],
                correctAnswerIndex: 4, // Assuming 'Very Connected' is the desired correct/best answer
                type: "community"
            },
            {
                question: "How do you feel about your journey of self-discovery?",
                options: ["Uncertain", "Exploring", "Settling", "Confident", "Complete"],
                correctAnswerIndex: 4, // Assuming 'Complete' is the desired correct/best answer
                type: "journey"
            }
        ]
    },
    mental: {
        title: "Mental Wellbeing Assessment",
        questions: [
            {
                question: "How often do you feel overwhelmed by daily tasks?",
                options: ["Very Often", "Often", "Sometimes", "Rarely", "Never"],
                correctAnswerIndex: 4, // Assuming 'Never' is the desired correct/best answer for less overwhelm
                type: "overwhelm"
            },
            {
                question: "How effectively do you manage stress?",
                options: ["Not Effectively", "Poorly", "Adequately", "Well", "Very Well"],
                correctAnswerIndex: 4, // Assuming 'Very Well' is the desired correct/best answer
                type: "stress_management"
            },
            {
                question: "How often do you practice self-care?",
                options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
                correctAnswerIndex: 4, // Assuming 'Very Often' is the desired correct/best answer
                type: "self_care"
            },
            {
                question: "How would you rate your mental resilience?",
                options: ["Low", "Below Average", "Average", "Above Average", "High"],
                correctAnswerIndex: 4, // Assuming 'High' is the desired correct/best answer
                type: "resilience"
            },
            {
                question: "How often do you experience negative thought patterns?",
                options: ["Very Often", "Often", "Sometimes", "Rarely", "Never"],
                correctAnswerIndex: 4, // Assuming 'Never' is the desired correct/best answer for less negative thoughts
                type: "thought_patterns"
            },
            {
                question: "How satisfied are you with your mental health support?",
                options: ["Not Satisfied", "Somewhat", "Neutral", "Satisfied", "Very Satisfied"],
                correctAnswerIndex: 4, // Assuming 'Very Satisfied' is the desired correct/best answer
                type: "support_satisfaction"
            },
            {
                question: "How well do you cope with change?",
                options: ["Poorly", "Not Well", "Adequately", "Well", "Very Well"],
                correctAnswerIndex: 4, // Assuming 'Very Well' is the desired correct/best answer
                type: "adaptability"
            },
            {
                question: "How hopeful are you about improving your mental wellbeing?",
                options: ["Not Hopeful", "Somewhat", "Neutral", "Hopeful", "Very Hopeful"],
                correctAnswerIndex: 4, // Assuming 'Very Hopeful' is the desired correct/best answer
                type: "hope"
            }
        ]
    },
    support: {
        title: "Support System Assessment",
        questions: [
            {
                question: "How strong is your support network?",
                options: ["Very Weak", "Weak", "Moderate", "Strong", "Very Strong"],
                correctAnswerIndex: 4, // Assuming 'Very Strong' is the desired correct/best answer
                type: "network_strength"
            },
            {
                question: "How often do you reach out for help when needed?",
                options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
                correctAnswerIndex: 4, // Assuming 'Very Often' is the desired correct/best answer
                type: "help_seeking"
            },
            {
                question: "How comfortable are you discussing personal issues?",
                options: ["Not Comfortable", "Somewhat", "Neutral", "Comfortable", "Very Comfortable"],
                correctAnswerIndex: 4, // Assuming 'Very Comfortable' is the desired correct/best answer
                type: "communication"
            },
            {
                question: "How many trusted people can you confide in?",
                options: ["None", "1-2", "3-5", "6-10", "More than 10"],
                correctAnswerIndex: 4, // Assuming 'More than 10' is the desired correct/best answer
                type: "trusted_people"
            },
            {
                question: "How accessible are mental health resources to you?",
                options: ["Not Accessible", "Somewhat", "Neutral", "Accessible", "Very Accessible"],
                correctAnswerIndex: 4, // Assuming 'Very Accessible' is the desired correct/best answer
                type: "resource_access"
            },
            {
                question: "How often do you participate in community activities?",
                options: ["Never", "Rarely", "Sometimes", "Often", "Very Often"],
                correctAnswerIndex: 4, // Assuming 'Very Often' is the desired correct/best answer
                type: "community_participation"
            },
            {
                question: "How do you feel about asking for support?",
                options: ["Reluctant", "Uncomfortable", "Neutral", "Comfortable", "Eager"],
                correctAnswerIndex: 4, // Assuming 'Eager' is the desired correct/best answer
                type: "support_attitude"
            },
            {
                question: "How effective is your current support system?",
                options: ["Not Effective", "Somewhat", "Neutral", "Effective", "Very Effective"],
                correctAnswerIndex: 4, // Assuming 'Very Effective' is the desired correct/best answer
                type: "system_effectiveness"
            }
        ]
    }
};

// Assessment Functions
function startAssessment(type) {
    currentAssessment = type;
    currentQuestionIndex = 0;
    userAnswers = [];

    // Hide dashboard, show quiz
    document.getElementById('assessment').style.display = 'none';
    document.getElementById('assessment-quiz').style.display = 'block';
    document.getElementById('assessment-results').style.display = 'none';

    loadQuestion();
    updateProgress();
}

function backToDashboard() {
    document.getElementById('assessment').style.display = 'block';
    document.getElementById('assessment-quiz').style.display = 'none';
    document.getElementById('assessment-results').style.display = 'none';
}

function loadQuestion() {
    const question = assessmentData[currentAssessment].questions[currentQuestionIndex];
    const questionCard = document.getElementById('question-card');
    const questionText = document.getElementById('question-text');
    const answerOptions = document.getElementById('answer-options');

    questionText.textContent = question.question;
    answerOptions.innerHTML = '';

    question.options.forEach((option, index) => {
        const optionButton = document.createElement('button'); // Changed from 'div' to 'button'
        optionButton.className = 'answer-option';
        optionButton.textContent = option;
        optionButton.onclick = () => selectAnswer(index);

        // Restore previously selected answer
        if (userAnswers[currentQuestionIndex] === index) {
            optionButton.classList.add('selected');
        }

        answerOptions.appendChild(optionButton); // Append button
    });

    updateNavigationButtons();
}

function selectAnswer(index) {
    // Remove previous selection
    document.querySelectorAll('.answer-option').forEach(option => {
        option.classList.remove('selected');
    });

    // Add selection to clicked option
    document.querySelectorAll('.answer-option')[index].classList.add('selected');

    // Store answer
    userAnswers[currentQuestionIndex] = index;

    // Enable Next/Submit button
    updateNavigationButtons();
}

function updateProgress() {
    const progress = document.getElementById('quiz-progress');
    const totalQuestions = assessmentData[currentAssessment].questions.length;
    progress.textContent = `Question ${currentQuestionIndex + 1} of ${totalQuestions}`;
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');
    const totalQuestions = assessmentData[currentAssessment].questions.length;
    const hasAnswerSelected = userAnswers[currentQuestionIndex] !== undefined;

    prevBtn.style.display = currentQuestionIndex > 0 ? 'block' : 'none';
    nextBtn.style.display = currentQuestionIndex < totalQuestions - 1 ? 'block' : 'none';
    submitBtn.style.display = currentQuestionIndex === totalQuestions - 1 ? 'block' : 'none';

    // Enable/disable Next button based on answer selection
    if (nextBtn.style.display !== 'none') {
        nextBtn.disabled = !hasAnswerSelected;
        nextBtn.style.opacity = hasAnswerSelected ? '1' : '0.5';
        nextBtn.style.cursor = hasAnswerSelected ? 'pointer' : 'not-allowed';
    }

    // Enable/disable Submit button based on answer selection
    if (submitBtn.style.display !== 'none') {
        submitBtn.disabled = !hasAnswerSelected;
        submitBtn.style.opacity = hasAnswerSelected ? '1' : '0.5';
        submitBtn.style.cursor = hasAnswerSelected ? 'pointer' : 'not-allowed';
    }
}

function nextQuestion() {
    if (userAnswers[currentQuestionIndex] !== undefined) {
        currentQuestionIndex++;
        loadQuestion();
        updateProgress();
    }
    // Button is disabled if no answer selected, so no alert needed
}

function previousQuestion() {
    currentQuestionIndex--;
    loadQuestion();
    updateProgress();
}

function submitAssessment() {
    if (userAnswers[currentQuestionIndex] !== undefined) {
        // Calculate results
        const results = calculateResults();
        showResults(results);
    }
    // Button is disabled if no answer selected, so no alert needed
}

function calculateResults() {
    const questions = assessmentData[currentAssessment].questions;
    const totalQuestions = questions.length;
    let score = 0;

    // Calculate percentage based on positive responses
    userAnswers.forEach((answer, index) => {
        // Higher index = more positive response (4 = best, 0 = worst)
        score += answer;
    });

    const maxPossibleScore = totalQuestions * 4; // Maximum possible score if all answers were 4
    const percentage = Math.round((score / maxPossibleScore) * 100);

    return {
        score: score,
        percentage: percentage,
        totalQuestions: totalQuestions,
        assessmentType: currentAssessment
    };
}

function showResults(results) {
    // Hide quiz, show results
    document.getElementById('assessment-quiz').style.display = 'none';
    document.getElementById('assessment-results').style.display = 'block';

    // Update results display
    const scoreElement = document.getElementById('score-percentage');
    const titleElement = document.getElementById('results-title');
    const descriptionElement = document.getElementById('score-description');
    const insightsElement = document.getElementById('results-insights');

    scoreElement.textContent = `${results.percentage}%`;
    titleElement.textContent = `${assessmentData[results.assessmentType].title} Results`;

    // Generate description based on score
    let description = '';
    if (results.percentage >= 80) {
        description = "You're showing strong understanding in this area. Keep up the good progress!";
    } else if (results.percentage >= 50 && results.percentage < 80) {
        description = "You're doing fairly well, but there are areas where improvement could help.";
    } else {
        description = "You may benefit from exploring additional resources or support in this area.";
    }
    descriptionElement.textContent = description;

    // Generate insights
    let personalizedInsightHTML = "";
    if (results.percentage <= 40) {
        personalizedInsightHTML = `
            <div class="insight-item">
                <h5>🧩 Emotional Overload</h5>
                <p>You might be carrying more stress than you realize. Your mind and body could be signaling a need for rest, grounding, or support.</p>
            </div>
            <div class="insight-item">
                <h5>💬 Difficulty Expressing Feelings</h5>
                <p>You may find it hard to open up or label what you're feeling. This can make emotional struggles feel heavier.</p>
            </div>
            <div class="insight-item">
                <h5>🛑 Burnout or Exhaustion Signs</h5>
                <p>This score may reflect fatigue, loss of motivation, irritability, or emotional numbness.</p>
            </div>
            <div class="insight-item">
                <h5>💛 What Can Help</h5>
                <p>Start with small acts of self-care, such as journaling, mindful breathing, or talking to someone you trust. Seeking support is a strength, not a weakness.</p>
            </div>
        `;
    } else if (results.percentage > 40 && results.percentage <= 60) {
        personalizedInsightHTML = `
            <div class="insight-item">
                <h5>⚖️ Inconsistent Emotional Patterns</h5>
                <p>Some days feel manageable, but other days hit harder. This fluctuation is normal and common.</p>
            </div>
            <div class="insight-item">
                <h5>💭 Hidden Stress</h5>
                <p>You may be internalizing stress without fully acknowledging it. These small stressors can add up over time.</p>
            </div>
            <div class="insight-item">
                <h5>💬 Need for Emotional Outlet</h5>
                <p>Talking, writing, or expressing yourself could help you release emotional pressure more consistently.</p>
            </div>
            <div class="insight-item">
                <h5>🌱 What Can Help</h5>
                <p>Regular emotional check-ins, moderate rest, and gentle coping strategies—like grounding exercises or journaling—can help restore stability.</p>
            </div>
        `;
    } else if (results.percentage > 60 && results.percentage <= 80) {
        personalizedInsightHTML = `
            <div class="insight-item">
                <h5>🌱 Growing Emotional Awareness</h5>
                <p>You have a good grasp of your emotions, but there may be moments when stress or uncertainty clouds your clarity.</p>
            </div>
            <div class="insight-item">
                <h5>💬 Occasional Emotional Bottling</h5>
                <p>You may try to stay strong for others, sometimes holding back your own feelings.</p>
            </div>
            <div class="insight-item">
                <h5>⚖️ Mild but Persistent Stress</h5>
                <p>Even if you feel fine most days, consistent minor stress may be affecting your energy or mood.</p>
            </div>
            <div class="insight-item">
                <h5>💛 What Can Help</h5>
                <p>Engaging in routines that nurture you—journaling, mindful pauses, healthy boundaries—can deepen your emotional resilience.</p>
            </div>
        `;
    } else if (results.percentage > 80) {
        personalizedInsightHTML = `
            <div class="insight-item">
                <h5>🌟 Strong Emotional Balance</h5>
                <p>You have a solid understanding of your emotions and navigate them with clarity.</p>
            </div>
            <div class="insight-item">
                <h5>💬 Healthy Expression</h5>
                <p>You likely communicate your feelings well and maintain meaningful connections.</p>
            </div>
            <div class="insight-item">
                <h5>🧠 High Self-Awareness</h5>
                <p>You’re able to reflect on your emotions and learn from your experiences.</p>
            </div>
            <div class="insight-item">
                <h5>💛 What Can Help</h5>
                <p>Continue nurturing your well-being by practicing consistent self-care and maintaining positive relationships. You’re on a strong path of emotional growth.</p>
            </div>
        `;
    }
    insightsElement.innerHTML = personalizedInsightHTML;
}


function retakeAssessment() {
    startAssessment(currentAssessment);
}