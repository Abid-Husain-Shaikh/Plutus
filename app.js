// === State & DOM Elements ===
let currentAsset = "NIFTY_50";
let currentTimeframe = "1W";

// === Currency Helper ===
function getCurrencySymbol(asset) {
    if (!asset) return '₹';
    const indianAssets = ['NIFTY_50', 'RELIANCE', 'TCS', 'HDFC', 'ZOMATO', 'SWIGGY', 'NSE:NIFTY', 'BSE:RELIANCE', 'NSE:TCS'];
    return indianAssets.includes(asset) ? '₹' : 'USD ';
}

function formatCurrency(amount, asset) {
    if (amount === null || amount === undefined || isNaN(amount)) return '';
    const symbol = getCurrencySymbol(asset);
    return symbol + amount.toLocaleString(symbol === '₹' ? 'en-IN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Simulated Portfolio State (Persistence)
let portfolio = JSON.parse(localStorage.getItem('astroPortfolio')) || {
    balance: 500000, // ₹5 Lakh initial simulation balance
    holdings: {},
    isLive: false
};

function savePortfolio() {
    localStorage.setItem('astroPortfolio', JSON.stringify(portfolio));
    updatePortfolioUI();
}

// Realistic Price Baselines
const PRICE_BASELINES = {
    "NIFTY_50": 22450.75, "RELIANCE": 1417.90, "TCS": 4120.15,
    "UBER": 78.40, "DASH": 128.90, "AAPL": 172.50,
    "TSLA": 253.14, "NVDA": 890.30, "MSFT": 420.10, "GOOGL": 145.20,
    "META": 490.50, "HDFC": 1450.90, "BTC_USD": 67450.00
};

const COMPANY_NAMES = {
    "RELIANCE": "Reliance Industries Ltd",
    "TCS": "Tata Consultancy Services",
    "HDFC": "HDFC Bank Ltd",
    "AAPL": "Apple Inc.",
    "TSLA": "Tesla Inc.",
    "NVDA": "NVIDIA Corp.",
    "MSFT": "Microsoft Corp.",
    "GOOGL": "Alphabet Inc.",
    "META": "Meta Platforms Inc.",
    "UBER": "Uber Technologies Inc.",
    "NIFTY_50": "Nifty 50 Index"
};

// Load watchlist from local storage or set default
let watchlist = JSON.parse(localStorage.getItem('astroWatchlist')) || ['NIFTY_50', 'NVDA', 'UBER', 'AAPL', 'RELIANCE', 'TSLA', 'BTC_USD'];
watchlist = watchlist.filter(sym => sym !== 'ZOMATO' && sym !== 'SWIGGY');
if (!watchlist.includes('NVDA')) { watchlist.splice(1, 0, 'NVDA'); }

const glow = document.getElementById('cursor-glow');
const searchInput = document.getElementById('searchInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const heroSearchInput = document.getElementById('heroSearchInput');
const heroSearchBtn = document.getElementById('heroSearchBtn');
const btnText = document.getElementById('btnText');
const aiLoader = document.getElementById('aiLoader');
const watchlistContainer = document.getElementById('watchlistContainer');
const favBtn = document.getElementById('favBtn');

// === 1. Mouse Globals (Anti-gravity feel) ===
document.addEventListener('mousemove', (e) => {
    requestAnimationFrame(() => {
        if (glow) {
            glow.style.left = e.clientX + 'px';
            glow.style.top = e.clientY + 'px';
        }
        
        // Dynamic Grid tilt based on mouse position
        const grid = document.querySelector('.tactonic-grid');
        if (grid) {
            const moveX = (e.clientX - window.innerWidth / 2) / 25;
            const moveY = (e.clientY - window.innerHeight / 2) / 25;
            grid.style.transform = `perspective(800px) rotateX(${60 + moveY}deg) rotateZ(${moveX}deg)`;
        }
    });
});

// === 2. Real-Time Clock & Market Status ===
function updateClock() {
    const clockEl = document.getElementById('liveClock');
    const marketEl = document.getElementById('marketStatus');
    if (!clockEl || !marketEl) return;

    const now = new Date();
    // format to HH:MM:SS
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
    clockEl.innerText = timeStr;

    // Simulate Indian Market Hours (9:15 AM - 3:30 PM loosely via local time for demo)
    const hours = now.getHours();
    const mins = now.getMinutes();
    const timeInMins = hours * 60 + mins;

    // 9:15 is 555 mins, 15:30 is 930 mins
    const isOpen = (timeInMins >= 555 && timeInMins <= 930) && (now.getDay() >= 1 && now.getDay() <= 5);

    if (isOpen) {
        marketEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse shadow-[0_0_15px_#00ff88] mr-2"></span> OPEN';
        marketEl.className = 'flex items-center px-2 py-0.5 rounded border border-[#00ff88]/30 text-[#00ff88] bg-[#00ff88]/10 shadow-[0_0_20px_rgba(0,255,136,0.15)]';
    } else {
        marketEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_15px_#ef4444] mr-2"></span> CLOSED';
        marketEl.className = 'flex items-center px-2 py-0.5 rounded border border-red-500/30 text-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.15)]';
    }
}
setInterval(updateClock, 1000);
updateClock();

// === 3. Watchlist Logic ===
function renderWatchlist() {
    if (!watchlistContainer) return;
    watchlistContainer.innerHTML = '';

    watchlist.forEach(asset => {
        // mock mini-trend indicator
        const isUp = Math.random() > 0.4;
        const color = isUp ? 'text-emerald-400' : 'text-rose-400';
        const icon = isUp ? 'ri-arrow-up-s-fill' : 'ri-arrow-down-s-fill';
        const price = (Math.random() * 2000 + 50).toFixed(2);

        const el = document.createElement('div');
        el.className = `flex justify-between items-center p-2 rounded-lg cursor-pointer transition-all border border-transparent hover:border-white/10 ${asset === currentAsset ? 'bg-white/10 border-white/10 shadow-inner' : 'hover:bg-white/5'}`;
        el.innerHTML = `
            <span class="text-xs font-bold truncate pr-2">${asset}</span>
            <div class="flex items-center gap-2 text-[10px] font-mono shrink-0">
                <span class="${color} flex items-center"><i class="${icon}"></i></span>
                <span class="text-slate-300">${price}</span>
            </div>
        `;
        el.addEventListener('click', () => runAnalysis(asset));
        watchlistContainer.appendChild(el);
    });

    updateFavButtonIcon();
}

function updateFavButtonIcon() {
    if (!favBtn) return;
    if (watchlist.includes(currentAsset)) {
        favBtn.innerHTML = '<i class="ri-star-fill text-amber-400 drop-shadow-[0_0_5px_#fbbf24]"></i>';
    } else {
        favBtn.innerHTML = '<i class="ri-star-line text-slate-500 hover:text-slate-300"></i>';
    }
}

if (favBtn) {
    favBtn.addEventListener('click', () => {
        if (watchlist.includes(currentAsset)) {
            watchlist = watchlist.filter(a => a !== currentAsset);
        } else {
            watchlist.unshift(currentAsset); // Add to top
            if (watchlist.length > 8) watchlist.pop(); // Keep list manageable
        }
        localStorage.setItem('astroWatchlist', JSON.stringify(watchlist));
        renderWatchlist();
        initTicker(); // Refresh ticker
    });
}

// === 4. Chart Engine (TradingView Integration) ===
let tvWidget = null;

function renderChart(sym, tf = 'W') {
    let tvSymbol = sym;
    if (sym === 'NIFTY_50' || sym === 'NIFTY 50') tvSymbol = 'NSE:NIFTY';
    else if (sym === 'RELIANCE') tvSymbol = 'BSE:RELIANCE';
    else if (sym === 'TCS') tvSymbol = 'NSE:TCS';
    else if (sym === 'UBER') tvSymbol = 'NYSE:UBER';
    else if (sym === 'DASH') tvSymbol = 'NYSE:DASH';
    else if (sym === 'GOOGL') tvSymbol = 'NASDAQ:GOOGL';
    else if (sym === 'MSFT') tvSymbol = 'NASDAQ:MSFT';
    else if (sym === 'BTC_USD') tvSymbol = 'CRYPTO:BTCUSD';
    else tvSymbol = `NASDAQ:${sym}`;

    let tvInterval = tf;
    if (tf === '1D') tvInterval = 'D';
    else if (tf === '1W') tvInterval = 'W';
    else if (tf === '1M') tvInterval = 'M';
    else if (tf === '1Y') tvInterval = '12M';

    if (document.getElementById('tv_chart_container')) {
        document.getElementById('tv_chart_container').innerHTML = ''; // Clear old chart
        tvWidget = new TradingView.widget({
            "autosize": true,
            "symbol": tvSymbol,
            "interval": tvInterval,
            "timezone": "Asia/Kolkata",
            "theme": "dark",
            "style": "1", 
            "locale": "en",
            "enable_publishing": false,
            "allow_symbol_change": false,
            "backgroundColor": "#020205",
            "gridColor": "rgba(0, 229, 255, 0.05)",
            "hide_top_toolbar": true,
            "hide_legend": true,
            "hide_side_toolbar": true,
            "save_image": false,
            "container_id": "tv_chart_container",
            "studies": [],
            "show_popup_button": false,
            "popup_width": "0",
            "popup_height": "0"
        });
    }
}

// === 4b. Chart.js Predictive Trajectory Engine ===
const ctx = document.getElementById('mainChart')?.getContext('2d');
let currentChart = null;

function calculateSMA(data, windowSize) {
    return data.map((_, i) => {
        if (i < windowSize - 1 || data[i] === null) return null;
        let sum = 0;
        for (let j = 0; j < windowSize; j++) sum += data[i - j];
        return sum / windowSize;
    });
}

if (ctx) {
if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(0, 229, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 229, 255, 0)');
    
    const predGradient = ctx.createLinearGradient(0, 0, 0, 400);
    predGradient.addColorStop(0, 'rgba(139, 92, 246, 0.15)');
    predGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [], datasets: [
                { label: 'Current Price', data: [], borderColor: '#00e5ff', borderWidth: 3, backgroundColor: gradient, fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 6, order: 2, shadowColor: 'rgba(0, 229, 255, 0.5)', shadowBlur: 10 },
                { label: 'SMA-3 Trend', data: [], borderColor: '#fbbf24', borderWidth: 2, borderDash: [5, 5], fill: false, tension: 0.4, pointRadius: 0, order: 3 },
                { label: 'AI Prediction', data: [], borderColor: '#8b5cf6', borderWidth: 2, borderDash: [2, 2], backgroundColor: predGradient, fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 8, order: 1 }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            layout: { padding: { top: 20, bottom: 20 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(5, 5, 12, 0.9)', titleColor: '#94a3b8', bodyColor: '#ffffff',
                    borderColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, padding: 12, cornerRadius: 8,
                    titleFont: { family: 'JetBrains Mono', size: 11 }, bodyFont: { family: 'Inter', size: 12 },
                    callbacks: { label: ctx => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, currentAsset)}` }
                }
            },
            scales: {
                x: { 
                    grid: { color: 'rgba(255, 255, 255, 0.02)', drawBorder: false }, 
                    ticks: { color: '#475569', font: { family: 'JetBrains Mono', size: 9 }, maxRotation: 0 } 
                },
                y: { 
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false }, 
                    ticks: { color: '#475569', font: { family: 'JetBrains Mono', size: 10 } } 
                }
            }
        }
    });
}
}

// === 4c. Sparkline Renderer ===
function renderSparkline(canvasId, data, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();
    const c = canvas.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 0, 40);
    grad.addColorStop(0, color + '55');
    grad.addColorStop(1, color + '00');
    new Chart(c, {
        type: 'line',
        data: { labels: data.map((_, i) => i), datasets: [{ data, borderColor: color, borderWidth: 1.5, backgroundColor: grad, fill: true, tension: 0.4, pointRadius: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } }, animation: { duration: 600 } }
    });
}

// === 4d. Ticker Tape Logic ===
function initTicker() {
    const ticker = document.getElementById('marketTicker');
    if (!ticker) return;
    
    // Create duplicated items for smooth infinite scroll
    const items = [...watchlist, 'NSE:NIFTY', 'NSE:RELIANCE', 'NASDAQ:NVDA', 'BTC_USDT'];
    const content = items.map(sym => {
        const isUp = Math.random() > 0.4;
        const color = isUp ? 'text-emerald-400' : 'text-rose-400';
        const bgColor = isUp ? 'bg-emerald-500/10' : 'bg-rose-500/10';
        const borderColor = isUp ? 'border-emerald-500/20' : 'border-rose-500/20';
        
        return `
            <div class="ticker-item px-3 py-1 rounded bg-white/[0.02] border border-white/5 shadow-inner hover:bg-white/[0.05] transition-colors">
                <span class="text-white font-black tracking-widest">${sym}</span>
                <span class="${color} font-mono tracking-tighter drop-shadow-[0_0_8px_currentColor] ml-2 flex items-center gap-1"><i class="ri-funds-line text-[10px] opacity-50"></i> ${(Math.random() * 2000 + 100).toFixed(2)}</span>
                <span class="${color} text-[9px] ${bgColor} px-1.5 py-0.5 rounded border ${borderColor} font-bold ml-2 shadow-[0_0_5px_currentColor]">${isUp ? '▲' : '▼'} ${(Math.random()*4).toFixed(2)}%</span>
            </div>
        `;
    }).join('');
    
    ticker.innerHTML = content + content; // Duplicate for continuous loop
}

// === 5. Timeframe & Data generation logic ===
const timeframes = {
    '1D': { points: 12, lblGen: i => `${9 + i}:00` },
    '1W': { points: 7, lblGen: i => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] },
    '1M': { points: 30, lblGen: i => `D-${30 - i}` },
    '1Y': { points: 12, lblGen: i => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i] }
};

document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Update styling
        document.querySelectorAll('.tf-btn').forEach(b => {
            b.classList.remove('active');
            b.classList.add('text-slate-400');
            // Hide some buttons on small screens if needed, but here we just manage active state
            if (!(b.dataset.tf === '1D' || b.dataset.tf === '1M')) {
                // optional logic for hiding
            }
        });
        e.target.classList.add('active');
        e.target.classList.remove('text-slate-400');

        currentTimeframe = e.target.dataset.tf;
        simulateDataCrunchEngine(currentAsset);
    });
});

// === 6. Core Engine Simulation ===
function runAnalysis(query) {
    if (!query) return;

    // VALIDATION: Check if meaningful stock
    const registrySymbols = [
        'RELIANCE', 'TCS', 'UBER', 'DASH', 'AAPL', 'TSLA', 'NVDA', 'GOOGL', 'MSFT', 
        'NIFTY_50', 'BTC_USD', 'META', 'NFLX', 'AMZN', 'HDFC', 'ZOMATO', 'SWIGGY'
    ];
    
    const isValid = registrySymbols.includes(query.toUpperCase()) || 
                    (query.length >= 2 && query.length <= 6 && /^[a-zA-Z0-9:]+$/.test(query));

    if (!isValid) {
        if (searchInput) {
            searchInput.value = "IT IS NOT A STOCK";
            searchInput.classList.add('text-rose-500', 'font-bold');
            setTimeout(() => {
                searchInput.value = "";
                searchInput.classList.remove('text-rose-500', 'font-bold');
            }, 1500);
        }
        if (heroSearchInput) {
            heroSearchInput.value = "IT IS NOT A STOCK";
            heroSearchInput.classList.add('text-rose-500', 'font-bold');
            setTimeout(() => {
                heroSearchInput.value = "";
                heroSearchInput.classList.remove('text-rose-500', 'font-bold');
            }, 1500);
        }
        return;
    }

    // UI Loader State
    if (btnText) btnText.innerText = "CRUNCHING...";
    if (analyzeBtn) analyzeBtn.classList.add('active-glow');
    if (aiLoader) {
        aiLoader.classList.remove('bg-blue-500/0');
        aiLoader.classList.add('bg-blue-500/20');
    }

    document.querySelectorAll('.glass-panel').forEach(card => card.style.opacity = '0.5');

    setTimeout(() => {
        fetch(`/api/stock/${query.toUpperCase()}`)
            .then(res => {
                if (!res.ok) return res.json().then(e => { throw new Error(e.error || 'Server Error') });
                return res.json();
            })
            .then(data => {
                // Transition UI
                revealDashboard();

                // Update UI with REAL data
                populateUIWithRealData(data);
                
                // TradingView still needs standard symbol mapping
                renderChart(query.toUpperCase(), currentTimeframe);

                // Reset Loader UI
                resetLoader();
            })
            .catch(err => {
                console.warn("ASTRO_AI: API connection failed. Ensure Java backend is running on port 8080.", err.message);
                
                // FALLBACK TO SIMULATION
                revealDashboard();
                simulateDataCrunchEngine(query.toUpperCase());
                renderChart(query.toUpperCase(), currentTimeframe);
                resetLoader();
            });
    }, 800);
}


function revealDashboard() {
    console.log("ASTRO_AI: Triggering Dashboard Reveal Sequence");
    const hero = document.getElementById('welcomeHero');
    const content = document.getElementById('dashboardContent');
    if (hero) hero.classList.add('exit');
    if (content) content.classList.add('active');
}

function resetLoader() {
    if (btnText) btnText.innerText = "Crunch";
    if (analyzeBtn) analyzeBtn.classList.replace('bg-indigo-600', 'bg-blue-600');
    if (aiLoader) {
        aiLoader.classList.add('bg-blue-500/0');
        aiLoader.classList.remove('bg-blue-500/20');
    }
    document.querySelectorAll('.glass-panel').forEach(card => card.style.opacity = '1');
    if (searchInput) searchInput.value = '';
    const suggs = document.getElementById('searchSuggestions');
    if (suggs) suggs.classList.add('hidden');
}

function populateUIWithRealData(data) {
    const { symbol, currentPrice, changePercent, prediction, news, open, high, volume, chartData } = data;
    currentAsset = symbol;
    
    // Update Header
    const titleEl = document.getElementById('assetTitle');
    if (titleEl) titleEl.innerHTML = `${COMPANY_NAMES[symbol] || symbol}`;
    
    const priceEl = document.getElementById('assetPrice');
    if (priceEl) priceEl.innerText = formatCurrency(currentPrice, currentAsset);
    
    const isUp = changePercent >= 0;
    const changeEl = document.getElementById('assetChange');
    if (changeEl) {
        changeEl.className = `text-sm px-2 py-1 rounded border flex items-center gap-1 ${isUp ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-rose-400 bg-rose-400/10 border-rose-400/20'} font-semibold`;
        changeEl.innerHTML = `<i class="ri-arrow-${isUp ? 'up' : 'down'}-line"></i> ${Math.abs(changePercent).toFixed(2)}%`;
    }

    // Update Chart Stock Bar
    const barSym = document.getElementById('barSymbol');
    const barPrice = document.getElementById('barPrice');
    const barChange = document.getElementById('barChange');
    if (barSym) barSym.innerText = symbol;
    if (barPrice) barPrice.innerText = formatCurrency(currentPrice, currentAsset);
    if (barChange) {
        barChange.innerText = `${isUp ? '+' : ''}${changePercent.toFixed(2)}%`;
        barChange.className = `text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`;
    }

    // AI Confidence (Fixed at 60%)
    const conf = 60;
    document.getElementById('confidenceText').innerText = conf + '%';
    document.getElementById('confidenceBar').style.width = conf + '%';

    // Chart.js Predictive Trajectory (Using real historical data from Alpha Vantage)
    if (currentChart && chartData) {
        const labels = chartData.map(c => c.time).reverse();
        const prices = chartData.map(c => c.close).reverse();
        
        // Simple forecast mock based on current trend
        const lastPrice = prices[prices.length - 1];
        const forecast = [lastPrice];
        for(let i=0; i<4; i++) forecast.push(forecast[i] * (isUp ? 1.015 : 0.985));

        currentChart.data.labels = [...labels, "P1", "P2", "P3", "P4"];
        currentChart.data.datasets[0].data = prices;
        currentChart.data.datasets[1].data = calculateSMA(prices, 3);
        currentChart.data.datasets[2].data = [...Array(prices.length - 1).fill(null), ...forecast];
        currentChart.update();
    }

    // Sentiment
    const sentimentCircle = document.getElementById('sentimentCircle');
    const sentimentLabel = document.getElementById('sentimentLabel');
    if (sentimentLabel && sentimentCircle) {
        const isBull = prediction === 'Bullish';
        sentimentLabel.innerText = isBull ? "BULL" : "BEAR";
        sentimentLabel.className = `text-3xl font-black ${isBull ? 'text-emerald-400' : 'text-rose-400'} tracking-tighter drop-shadow-[0_0_10px_currentColor]`;
        
        sentimentCircle.setAttribute('stroke', isBull ? '#10b981' : '#f43f5e');
        sentimentCircle.style.strokeDashoffset = (263.89 - (263.89 * conf / 100)).toString();
    }

    // Metrics
    document.getElementById('socVol').innerText = volume;
    document.getElementById('inact').innerText = prediction === 'Bullish' ? 'ACUMULATE' : 'DISTRIBUTE';
    document.getElementById('inact').className = `font-mono font-bold ${isUp ? 'text-blue-400' : 'text-rose-400'}`;

    // News
    const newsContainer = document.getElementById('newsGrid');
    if (newsContainer) {
        if (news && news.length > 0) {
            newsContainer.innerHTML = news.map(item => `
                <div class="bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:bg-white/[0.06] transition-colors cursor-pointer group flex flex-col justify-between h-full" onclick="window.open('${item.url}', '_blank')">
                    <div>
                        <div class="flex justify-between items-start mb-2">
                            <span class="text-[9px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded uppercase border border-blue-500/20 tracking-wider">NEWS</span>
                            <span class="text-[9px] text-slate-500">${item.sentiment}</span>
                        </div>
                        <p class="text-[12px] text-slate-200 group-hover:text-blue-300 transition-colors leading-relaxed line-clamp-2">${item.title}</p>
                    </div>
                </div>
            `).join('');
        } else {
            const noun = ["Deep Learning", "Neural Net", "Quantum Algo", "Whale Tracker"];
            const verb = isUp ? ["detects anomalous buying", "suggests momentum pivot", "upgrades rating"] : ["detects heavy distribution", "flags risk divergence", "downgrades outlook"];
            newsContainer.innerHTML = `
                <div class="bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:bg-white/[0.06] transition-colors cursor-pointer group flex flex-col justify-between h-full">
                    <div>
                        <div class="flex justify-between items-start mb-3">
                            <span class="text-[9px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded uppercase border border-blue-500/20 tracking-wider"><i class="ri-pulse-line"></i> AI SIGNAL</span>
                            <span class="text-[9px] text-slate-500 font-mono"><i class="ri-time-line align-middle"></i> 1m ago</span>
                        </div>
                        <p class="text-[13px] text-slate-200 group-hover:text-blue-300 transition-colors leading-relaxed">${noun[Math.floor(Math.random() * noun.length)]} ${verb[Math.floor(Math.random() * verb.length)]} in ${symbol} options flow.</p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-white/5 text-[10px] text-slate-500 font-mono flex gap-3">
                        <span class="${isUp ? 'text-emerald-400' : 'text-rose-400'}"><i class="${isUp ? 'ri-arrow-up-circle-line' : 'ri-arrow-down-circle-line'}"></i> Signal Conviction: ${conf}%</span>
                    </div>
                </div>
                <div class="bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:bg-white/[0.06] transition-colors cursor-pointer group flex flex-col justify-between h-full">
                    <div>
                        <div class="flex justify-between items-start mb-3">
                            <span class="text-[9px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded uppercase border border-purple-500/20 tracking-wider">NETWORK</span>
                            <span class="text-[9px] text-slate-500 font-mono"><i class="ri-time-line align-middle"></i> 12m ago</span>
                        </div>
                        <p class="text-[13px] text-slate-200 group-hover:text-purple-300 transition-colors leading-relaxed">Cross-asset correlation engine indicates ${isUp ? 'bullish' : 'bearish'} sector rotation towards ${symbol} peers.</p>
                    </div>
                </div>
            `;
        }
    }
    updatePortfolioUI();
}

// Hook inputs
if (searchInput) {
    searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') runAnalysis(searchInput.value.trim()); });
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().toUpperCase();
        const barSym = document.getElementById('barSymbol');
        if (barSym && val) barSym.innerText = val;
        renderSuggestions(val);
    });
}

function renderSuggestions(query) {
    const suggs = document.getElementById('searchSuggestions');
    if (!suggs) return;
    if (!query || query.length < 1) {
        suggs.classList.add('hidden');
        return;
    }

    const registry = [
        { sym: 'RELIANCE', sector: 'ENERGY' },
        { sym: 'TCS', sector: 'INFO_TECH' },
        { sym: 'UBER', sector: 'MOBILITY' },
        { sym: 'DASH', sector: 'DELIVERY' },
        { sym: 'AAPL', sector: 'TECH' },
        { sym: 'TSLA', sector: 'EV' },
        { sym: 'NVDA', sector: 'AI_CHIPS' },
        { sym: 'GOOGL', sector: 'TECH' },
        { sym: 'MSFT', sector: 'TECH' },
        { sym: 'NIFTY_50', sector: 'INDEX' },
        { sym: 'BTC_USD', sector: 'CRYPTO' },
        { sym: 'META', sector: 'SOCIAL' },
        { sym: 'NFLX', sector: 'ENTERTAINMENT' },
        { sym: 'AMZN', sector: 'RETAIL' }
    ];

    const matches = registry.filter(s => s.sym.includes(query)).slice(0, 4);

    if (matches.length === 0) {
        suggs.innerHTML = `
            <div class="px-4 py-6 bg-rose-500/5 backdrop-blur-xl border border-rose-500/20 rounded-xl text-center">
                <i class="ri-error-warning-line text-rose-500 text-2xl drop-shadow-[0_0_8px_#f43f5e] mb-2 inline-block"></i>
                <h4 class="text-xs font-bold text-slate-200 uppercase tracking-widest">It is not a stock</h4>
                <p class="text-[9px] text-slate-500 mt-1 uppercase tracking-widest font-mono">Input does not match dataset assets</p>
            </div>
        `;
        suggs.className = "absolute top-[115%] left-0 right-0 z-50 animate-enter";
        suggs.classList.remove('hidden');
        return;
    }

    let html = `
        <div class="px-4 py-2 bg-white/5 border-b border-white/10 text-[9px] font-black text-white tracking-[0.2em] flex justify-between items-center bg-gradient-to-r from-cyan-500/10 to-transparent">
            <span>SUGGESTIONS</span>
            <span class="text-xs text-cyan-400 animate-pulse"><i class="ri-radar-line"></i></span>
        </div>
    `;

    html += matches.map(m => `
        <div class="px-4 py-3 hover:bg-white/[0.08] cursor-pointer border-b border-white/5 last:border-0 group flex justify-between items-center transition-all duration-300 hover:pl-6" onclick="document.getElementById('searchInput').value='${m.sym}'; runAnalysis('${m.sym}')">
            <div class="flex flex-col">
                <span class="text-xs font-mono font-black text-white group-hover:text-cyan-400 transition-colors uppercase tracking-widest">${m.sym}</span>
                <span class="text-[8px] text-cyan-500/50 font-mono tracking-tighter uppercase">${COMPANY_NAMES[m.sym] || m.sector} // DATASET_OK</span>
            </div>
            <div class="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <i class="ri-arrow-right-up-line text-cyan-400 text-xs"></i>
            </div>
        </div>
    `).join('');

    suggs.innerHTML = html;
    suggs.className = "absolute top-[115%] left-0 right-0 bg-[#05050a]/95 backdrop-blur-2xl border border-cyan-500/20 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_20px_rgba(0,229,255,0.1)] z-50 overflow-hidden animate-enter";
    suggs.classList.remove('hidden');
}
if (analyzeBtn) {
    analyzeBtn.addEventListener('click', () => runAnalysis(searchInput?.value.trim() || ''));
}

if (heroSearchBtn) {
    heroSearchBtn.addEventListener('click', () => {
        const val = heroSearchInput?.value.trim();
        if (val) {
            if (searchInput) searchInput.value = val;
            runAnalysis(val);
        }
    });
}
if (heroSearchInput) {
    heroSearchInput.addEventListener('keypress', (e) => { 
        if (e.key === 'Enter') {
            const val = heroSearchInput.value.trim();
            if (val) {
                if (searchInput) searchInput.value = val;
                runAnalysis(val); 
            }
        } 
    });
}

// Actually calculate and map the Math.random data based on the timeframe
function simulateDataCrunchEngine(asset) {
    currentAsset = asset;
    renderWatchlist(); // Update active state

    const titleEl = document.getElementById('assetTitle');
    if (titleEl) titleEl.innerHTML = `${COMPANY_NAMES[asset] || asset}`;

    // Base math (Realistic Simulation)
    const basePrice = PRICE_BASELINES[asset] || (Math.random() * 5000 + 50);
    const priceEl = document.getElementById('assetPrice');
    if (priceEl) priceEl.innerText = formatCurrency(basePrice, currentAsset);

    const change = (Math.random() * 6) - 3; // -3% to +3%
    const isUp = change >= 0;
    const changeEl = document.getElementById('assetChange');
    if (changeEl) {
        changeEl.className = `text-sm px-2 py-1 rounded border flex items-center gap-1 ${isUp ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' : 'text-rose-400 bg-rose-400/10 border-rose-400/20'} font-semibold`;
        changeEl.innerHTML = `<i class="ri-arrow-${isUp ? 'up' : 'down'}-line"></i> ${Math.abs(change).toFixed(2)}%`;
    }

    // Update Chart Stock Bar
    const barSym = document.getElementById('barSymbol');
    const barPrice = document.getElementById('barPrice');
    const barChange = document.getElementById('barChange');
    if (barSym) barSym.innerText = asset;
    if (barPrice) barPrice.innerText = formatCurrency(basePrice, currentAsset);
    if (barChange) {
        barChange.innerText = `${isUp ? '+' : ''}${change.toFixed(2)}%`;
        barChange.className = `text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`;
    }

    // AI Confidence (Fixed at 60%)
    const conf = 60;
    document.getElementById('confidenceText').innerText = conf + '%';
    document.getElementById('confidenceBar').style.width = conf + '%';

    // TradingView Candlestick Chart
    renderChart(asset, currentTimeframe);

    // Chart.js Predictive Trajectory
    if (currentChart) {
        const tfConf = timeframes[currentTimeframe];
        const histLen = tfConf.points;
        const predLen = Math.max(2, Math.floor(histLen / 4));
        const totalLen = histLen + predLen;
        const labels = [], histData = [];
        const paddingForPred = Array(histLen - 1).fill(null);
        let iterPrice = basePrice * (1 + (isUp ? -0.1 : 0.1));
        for (let i = 0; i < totalLen; i++) {
            if (i < histLen) {
                labels.push(tfConf.lblGen(i));
                histData.push(iterPrice);
                iterPrice += (basePrice - iterPrice) / (histLen - i) + (Math.random() * basePrice * 0.02 - basePrice * 0.01);
            } else { labels.push(`P+${i - histLen + 1}`); }
        }
        histData[histLen - 1] = basePrice;
        let predData = [...paddingForPred, basePrice];
        let pPrice = basePrice;
        for (let j = 0; j < predLen; j++) {
            pPrice = pPrice * (isUp ? 1.02 : 0.98) + (Math.random() * basePrice * 0.01 - basePrice * 0.005);
            predData.push(pPrice);
        }
        const smaData = calculateSMA(histData, 3);
        const trailingNulls = Array(predLen).fill(null);
        currentChart.data.labels = labels;
        currentChart.data.datasets[0].data = [...histData, ...trailingNulls];
        currentChart.data.datasets[1].data = [...smaData, ...trailingNulls];
        currentChart.data.datasets[2].data = predData;
        currentChart.update();
    }

    // Sparklines
    const sparkPoints = 14;
    const flowSpark = Array.from({ length: sparkPoints }, (_, i) => (isUp ? i * 0.5 : 3 - i * 0.3) + (Math.random() * 2 - 1));
    const algoSpark = Array.from({ length: sparkPoints }, (_, i) => conf * 0.01 * (i / sparkPoints) + (Math.random() * 0.3 - 0.15));
    renderSparkline('sparkFlow', flowSpark, isUp ? '#00e5ff' : '#f43f5e');
    renderSparkline('sparkAlgo', algoSpark, isUp ? '#10b981' : '#f43f5e');

    // Update Sentiment Gauge
    const sentimentCircle = document.getElementById('sentimentCircle');
    const sentimentLabel = document.getElementById('sentimentLabel');
    if (sentimentCircle && sentimentLabel) {
        sentimentCircle.setAttribute('stroke', isUp ? '#10b981' : '#f43f5e');
        sentimentCircle.style.strokeDashoffset = (263.89 - (263.89 * conf / 100)).toString();
        
        sentimentLabel.innerText = isUp ? "BULL" : "BEAR";
        sentimentLabel.className = `text-3xl font-black ${isUp ? 'text-emerald-400' : 'text-rose-400'} tracking-tighter drop-shadow-[0_0_10px_currentColor]`;
    }

    // Mini Stats
    document.getElementById('socVol').innerText = `${Math.floor(Math.random() * 30) + 10}.${Math.floor(Math.random() * 9)}k/hr`;
    document.getElementById('newsPos').innerText = `${isUp ? '+' : '-'}${Math.floor(Math.random() * 40) + 40}%`;
    document.getElementById('newsPos').className = `font-mono font-bold ${isUp ? 'text-emerald-400' : 'text-rose-400'}`;
    document.getElementById('inact').innerText = isUp ? 'Accumulate' : 'Distribute';
    document.getElementById('inact').className = `font-mono font-bold ${isUp ? 'text-blue-400' : 'text-rose-400'}`;

    // Populate Order Book (Realistic L2 Depth)
    const obContainer = document.getElementById('orderBook');
    if (obContainer) {
        obContainer.innerHTML = '';
        let netFlow = 0;
        
        // Generate Realistic Bid-Ask Spread (L2 Depth)
        const orders = [];
        const spreadPercent = 0.0008; // 0.08% spread for high liquidity feel
        const step = 0.0005; // 0.05% price steps between levels
        
        for (let i = 0; i < 4; i++) {
            // Sells starts just above mid-price
            const sellPrice = basePrice * (1 + (spreadPercent / 2) + (i * step));
            // Buys starts just below mid-price
            const buyPrice = basePrice * (1 - (spreadPercent / 2) - (i * step));
            
            orders.push({ type: 'SELL', price: sellPrice, size: Math.floor(Math.random() * 100) + 10, volM: (Math.random() * 1.5 + 0.1).toFixed(1) });
            orders.push({ type: 'BUY', price: buyPrice, size: Math.floor(Math.random() * 100) + 10, volM: (Math.random() * 1.5 + 0.1).toFixed(1) });
        }
        
        // Sort: Sells (highest to lowest), then Buys (highest to lowest)
        // Standard view: Asks on top descending towards mid, Bids below descending from mid
        const asks = orders.filter(o => o.type === 'SELL').sort((a, b) => b.price - a.price);
        const bids = orders.filter(o => o.type === 'BUY').sort((a, b) => b.price - a.price);
        const sortedOrders = [...asks, ...bids];

        sortedOrders.forEach(order => {
            const isBuy = order.type === 'BUY';
            const color = isBuy ? 'text-emerald-400' : 'text-rose-400';
            const barColor = isBuy ? 'bg-emerald-400/20' : 'bg-rose-400/20';
            
            if (isBuy) netFlow += parseFloat(order.volM); else netFlow -= parseFloat(order.volM);

            obContainer.innerHTML += `
                <div class="flex items-center justify-between text-[11px] font-mono py-1.5 rounded hover:bg-white/5 px-2 cursor-pointer transition-colors relative overflow-hidden group" onclick="openTradeTerminal('${order.type}', ${order.price})">
                    <div class="absolute left-0 top-0 bottom-0 ${barColor} group-hover:opacity-100 opacity-20 transition-all rounded-r" style="width: ${order.size}%"></div>
                    <div class="z-10 ${color} font-bold w-12">${order.type}</div>
                    <div class="z-10 text-slate-300">${getCurrencySymbol(currentAsset)}${order.volM}M</div>
                    <div class="z-10 text-slate-500">@ ${formatCurrency(order.price, currentAsset)}</div>
                </div>
            `;
        });
        
        const netEl = document.getElementById('netFlow');
        if (netEl) {
            netEl.innerText = `${netFlow >= 0 ? '+' : ''}${getCurrencySymbol(currentAsset)}${netFlow.toFixed(1)}M`;
            netEl.className = `${netFlow >= 0 ? 'text-emerald-400' : 'text-rose-400'} font-bold`;
        }
    }

    // Populate News
    const newsContainer = document.getElementById('newsGrid');
    if (newsContainer) {
        const noun = ["Deep Learning", "Neural Net", "Quantum Algo", "Whale Tracker"];
        const verb = isUp ? ["detects anomalous buying", "suggests momentum pivot", "upgrades rating"] : ["detects heavy distribution", "flags risk divergence", "downgrades outlook"];

        newsContainer.innerHTML = `
            <div class="bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:bg-white/[0.06] transition-colors cursor-pointer group flex flex-col justify-between h-full">
                <div>
                    <div class="flex justify-between items-start mb-3">
                        <span class="text-[9px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded uppercase border border-blue-500/20 tracking-wider"><i class="ri-pulse-line"></i> AI SIGNAL</span>
                        <span class="text-[9px] text-slate-500 font-mono"><i class="ri-time-line align-middle"></i> 1m ago</span>
                    </div>
                    <p class="text-[13px] text-slate-200 group-hover:text-blue-300 transition-colors leading-relaxed">${noun[Math.floor(Math.random() * noun.length)]} ${verb[Math.floor(Math.random() * verb.length)]} in ${asset} options flow.</p>
                </div>
                <div class="mt-4 pt-3 border-t border-white/5 text-[10px] text-slate-500 font-mono flex gap-3">
                    <span class="${isUp ? 'text-emerald-400' : 'text-rose-400'}"><i class="${isUp ? 'ri-arrow-up-circle-line' : 'ri-arrow-down-circle-line'}"></i> Signal Conviction: ${conf}%</span>
                </div>
            </div>
            <div class="bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:bg-white/[0.06] transition-colors cursor-pointer group flex flex-col justify-between h-full">
                <div>
                    <div class="flex justify-between items-start mb-3">
                        <span class="text-[9px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded uppercase border border-purple-500/20 tracking-wider">NETWORK</span>
                        <span class="text-[9px] text-slate-500 font-mono"><i class="ri-time-line align-middle"></i> 12m ago</span>
                    </div>
                    <p class="text-[13px] text-slate-200 group-hover:text-purple-300 transition-colors leading-relaxed">Cross-asset correlation engine indicates ${isUp ? 'bullish' : 'bearish'} sector rotation towards ${asset} peers.</p>
                </div>
            </div>
        `;
    }
    updatePortfolioUI();
}

// === 7. View Switching (Toggle Charts) ===
const switchBtn = document.getElementById('switchViewBtn');
const switchBackBtn = document.getElementById('switchBackBtn');
const candleView = document.getElementById('candlestickView');
const predView = document.getElementById('predictiveView');

if (switchBtn && switchBackBtn && candleView && predView) {
    const toggleView = (showPredictive) => {
        if (showPredictive) {
            candleView.classList.add('hidden', 'opacity-0');
            predView.classList.remove('hidden');
            setTimeout(() => predView.classList.remove('opacity-0'), 10);
            console.log("ASTRO_AI: Switched to Predictive View");
        } else {
            predView.classList.add('hidden', 'opacity-0');
            candleView.classList.remove('hidden');
            setTimeout(() => candleView.classList.remove('opacity-0'), 10);
            console.log("ASTRO_AI: Switched to Live Chart View");
        }
    };

    switchBtn.addEventListener('click', () => toggleView(true));
    switchBackBtn.addEventListener('click', () => toggleView(false));
}

// Sidebar Toggle & Glass Elements removed as navigation is now integrated directly into the dashboard sidebar.


// === 6b. Live Pulse Engine (Every Second) ===
let tickCount = 0;
setInterval(() => {
    if (!currentChart || !currentChart.data.datasets[0].data.length) return;
    
    tickCount++;
    const noise = (Math.random() * 0.1 - 0.05); // +/- 0.05%
    const prices = currentChart.data.datasets[0].data;
    const labels = currentChart.data.labels;
    
    // Find the last valid history price index
    let lastHistoryIdx = -1;
    for (let i = 0; i < prices.length; i++) {
        if (prices[i] !== null && (labels[i] && !labels[i].startsWith('P+'))) {
            lastHistoryIdx = i;
        }
    }

    if (lastHistoryIdx !== -1) {
        const oldPrice = prices[lastHistoryIdx];
        const newPrice = oldPrice * (1 + (noise / 500));
        prices[lastHistoryIdx] = newPrice;
        
        // Every 2 ticks (2 seconds), create a NEW "live" point to make it crawl
        if (tickCount % 2 === 0) {
            // Shift the data if it gets too long
            if (prices.length > 50) {
                prices.shift();
                labels.shift();
                if (currentChart.data.datasets[1].data.length) currentChart.data.datasets[1].data.shift();
                // Forecast data needs to be adjusted too, but for simplicity we'll just keep it moving
            }
            
            // Append a new point
            const now = new Date();
            labels.splice(lastHistoryIdx + 1, 0, now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
            prices.splice(lastHistoryIdx + 1, 0, newPrice);
            
            // Adjust forecast (it starts after history)
            const forecastDataset = currentChart.data.datasets[2].data;
            forecastDataset.unshift(null);
        }

        // Update UI displays
        const priceEl = document.getElementById('assetPrice');
        const barPrice = document.getElementById('barPrice');
        if (priceEl) priceEl.innerText = formatCurrency(newPrice, currentAsset);
        if (barPrice) barPrice.innerText = formatCurrency(newPrice, currentAsset);
        currentChart.update('none'); 
    }
}, 1000);

// === 8. Trade Execution Engine ===
function updatePortfolioUI() {
    const balanceEl = document.getElementById('portfolioBalanceHUD');
    if (balanceEl) balanceEl.innerText = `₹${portfolio.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    
    const brief = document.getElementById('holdingsBrief');
    if (brief) {
        const qty = portfolio.holdings[currentAsset] || 0;
        document.getElementById('currentAssetQty').innerText = `${qty} units`;
        if (qty > 0) brief.classList.remove('hidden');
        else brief.classList.add('hidden');
    }
}

function openTradeTerminal(type, price) {
    const modal = document.getElementById('tradeModal');
    const assetName = document.getElementById('modalAssetName');
    const execPrice = document.getElementById('modalExecPrice');
    const qtyInput = document.getElementById('tradeQty');
    
    if (!modal) return;
    
    assetName.innerText = COMPANY_NAMES[currentAsset] || currentAsset;
    execPrice.innerText = formatCurrency(price, currentAsset);
    modal.dataset.currentPrice = price;
    
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.add('opacity-100'), 10);
    
    updateEstTotal();
}

function updateEstTotal() {
    const modal = document.getElementById('tradeModal');
    const qty = parseFloat(document.getElementById('tradeQty').value) || 0;
    const price = parseFloat(modal.dataset.currentPrice) || 0;
    document.getElementById('estTotal').innerText = formatCurrency(qty * price, currentAsset);
}

document.getElementById('tradeQty')?.addEventListener('input', updateEstTotal);

document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const size = btn.dataset.size;
        const price = parseFloat(document.getElementById('tradeModal').dataset.currentPrice);
        const qtyInput = document.getElementById('tradeQty');
        
        if (size === 'MAX') {
            qtyInput.value = Math.floor(portfolio.balance / price);
        } else {
            qtyInput.value = size;
        }
        updateEstTotal();
    });
});

document.getElementById('closeTradeBtn')?.addEventListener('click', () => {
    const modal = document.getElementById('tradeModal');
    modal.classList.remove('opacity-100');
    setTimeout(() => modal.classList.add('hidden'), 300);
});

document.getElementById('executeBuy')?.addEventListener('click', () => {
    const qty = parseInt(document.getElementById('tradeQty').value);
    const price = parseFloat(document.getElementById('tradeModal').dataset.currentPrice);
    const total = qty * price;
    
    if (portfolio.balance >= total) {
        portfolio.balance -= total;
        portfolio.holdings[currentAsset] = (portfolio.holdings[currentAsset] || 0) + qty;
        showTradeSuccess('BUY', qty, price);
        savePortfolio();
    } else {
        alert("ASTRO_AI: Insufficient simulation balance for this uplink.");
    }
});

document.getElementById('executeSell')?.addEventListener('click', () => {
    const qty = parseInt(document.getElementById('tradeQty').value);
    const price = parseFloat(document.getElementById('tradeModal').dataset.currentPrice);
    
    if ((portfolio.holdings[currentAsset] || 0) >= qty) {
        portfolio.balance += (qty * price);
        portfolio.holdings[currentAsset] -= qty;
        if (portfolio.holdings[currentAsset] <= 0) delete portfolio.holdings[currentAsset];
        showTradeSuccess('SELL', qty, price);
        savePortfolio();
    } else {
        alert("ASTRO_AI: Insufficient asset quantity in your vault.");
    }
});

function showTradeSuccess(type, qty, price) {
    const success = document.getElementById('tradeSuccess');
    document.getElementById('successMsg').innerText = `${currentAsset} ${qty} units @ ${formatCurrency(price, currentAsset)}`;
    success.classList.remove('hidden');
    setTimeout(() => {
        success.classList.add('hidden');
        document.getElementById('closeTradeBtn').click();
    }, 1500);
}

// Initial Boot
setTimeout(() => {
    simulateDataCrunchEngine("NIFTY_50");
    updatePortfolioUI();
    initTicker();
}, 400);

// === 9. Finance Modules Engine ===
const financeModal = document.getElementById('financeModal');
const financeModalContent = document.getElementById('financeModalContent');
const financeModalTitle = document.getElementById('financeModalTitle');
const financeModalIcon = document.getElementById('financeModalIcon');

window.closeFinanceModal = function() {
    financeModal.classList.remove('opacity-100');
    setTimeout(() => {
        financeModal.classList.add('hidden');
        financeModalContent.innerHTML = ''; 
    }, 300);
}

window.openFinanceModal = function(type) {
    financeModal.classList.remove('hidden');
    setTimeout(() => financeModal.classList.add('opacity-100'), 10);
    financeModalContent.innerHTML = '<div class="flex items-center justify-center h-full min-h-[300px]"><div class="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div></div>';

    if (type === 'ipo') {
        financeModalTitle.innerText = 'Upcoming IPOs';
        financeModalIcon.className = 'ri-rocket-2-fill text-orange-400';
        fetch('/api/finance/ipo')
            .then(res => res.json())
            .then(data => renderIPOContent(data))
            .catch(err => {
                financeModalContent.innerHTML = `<div class="text-rose-400 p-4 bg-rose-500/10 rounded-xl border border-rose-500/20">Error loading IPOs: ${err.message}</div>`;
            });
    } else if (type === 'currency') {
        financeModalTitle.innerText = 'Currency Exchange';
        financeModalIcon.className = 'ri-exchange-dollar-fill text-blue-400';
        renderCurrencyContent();
    } else if (type === 'calculator') {
        financeModalTitle.innerText = 'Compound Calculator';
        financeModalIcon.className = 'ri-calculator-fill text-emerald-400';
        renderCalculatorContent();
    }
}

function renderIPOContent(data) {
    if (!data || data.length === 0) {
        financeModalContent.innerHTML = '<div class="text-slate-400 text-center py-10 font-mono">NO UPCOMING DATA IN MAINFRAME.</div>';
        return;
    }
    
    let html = '<div class="space-y-4">';
    data.forEach(ipo => {
        html += `
        <div class="bg-black/40 border border-white/5 rounded-xl p-5 hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row justify-between md:items-center group">
            <div class="mb-4 md:mb-0">
                <div class="flex items-center gap-3 mb-1">
                    <span class="text-2xl font-black text-white uppercase tracking-tighter">${ipo.symbol}</span>
                    <span class="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 tracking-[0.2em]">${ipo.status}</span>
                </div>
                <div class="text-sm text-slate-400 font-mono">${ipo.name}</div>
            </div>
            <div class="text-left md:text-right">
                <div class="text-sm font-mono text-cyan-400 mb-1 flex items-center md:justify-end gap-2"><i class="ri-calendar-event-line"></i> ${ipo.date}</div>
                <div class="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold">Est. Range: <span class="text-white">${ipo.priceRange}</span></div>
            </div>
        </div>`;
    });
    html += '</div>';
    financeModalContent.innerHTML = html;
}

function renderCurrencyContent() {
    financeModalContent.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 h-full min-h-[300px]">
            <div class="bg-black/40 p-6 rounded-2xl border border-white/5 space-y-6">
                <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Source Asset</label>
                    <div class="relative">
                        <i class="ri-coin-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                        <select id="currFrom" class="w-full bg-[#05050a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white font-bold outline-none focus:border-blue-500/50 appearance-none font-mono text-sm">
                            <option value="USD">USD - US Dollar</option>
                            <option value="EUR">EUR - Euro</option>
                            <option value="GBP">GBP - British Pound</option>
                            <option value="INR" selected>INR - Indian Rupee</option>
                            <option value="JPY">JPY - Japanese Yen</option>
                            <option value="AUD">AUD - Australian Dollar</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Target Asset</label>
                    <div class="relative">
                        <i class="ri-global-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                        <select id="currTo" class="w-full bg-[#05050a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white font-bold outline-none focus:border-blue-500/50 appearance-none font-mono text-sm">
                            <option value="USD" selected>USD - US Dollar</option>
                            <option value="EUR">EUR - Euro</option>
                            <option value="GBP">GBP - British Pound</option>
                            <option value="INR">INR - Indian Rupee</option>
                            <option value="JPY">JPY - Japanese Yen</option>
                            <option value="AUD">AUD - Australian Dollar</option>
                        </select>
                    </div>
                </div>
                <button onclick="fetchCurrency()" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl shadow-[0_5px_20px_rgba(37,99,235,0.2)] transition-all flex items-center justify-center gap-2 mt-4 tracking-widest group">
                    <i class="ri-refresh-line group-hover:rotate-180 transition-transform duration-500"></i> GET LIVE RATE
                </button>
            </div>
            <div id="currResult" class="bg-blue-500/5 p-6 rounded-2xl border border-blue-500/10 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                <div class="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                <i class="ri-exchange-box-line text-6xl text-blue-500/20 mb-4 transform group-hover:scale-110 transition-transform duration-700"></i>
                <p class="text-slate-500 text-[10px] font-mono mb-2 uppercase tracking-[0.2em] animate-pulse">Awaiting Uplink Parameter</p>
            </div>
        </div>
    `;
}

window.fetchCurrency = function() {
    const from = document.getElementById('currFrom').value;
    const to = document.getElementById('currTo').value;
    const resDiv = document.getElementById('currResult');
    
    resDiv.innerHTML = '<div class="w-10 h-10 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div><p class="text-[10px] font-mono text-blue-400 uppercase tracking-widest animate-pulse">Querying Forex Matrix...</p>';
    
    fetch(`/api/finance/currency?from=${from}&to=${to}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                resDiv.innerHTML = `<i class="ri-error-warning-line text-4xl text-rose-500/50 mb-3"></i><div class="text-rose-400 text-[10px] font-mono tracking-widest max-w-[80%]">${data.error}</div>`;
                return;
            }
            resDiv.innerHTML = `
                <div class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mb-4 bg-blue-500/10 px-3 py-1 rounded inline-block">LIVE FX RATE</div>
                <div class="text-xl text-slate-400 font-mono mb-2 bg-[#020205] px-4 py-1.5 rounded-lg border border-white/5 inline-block">1 ${data.from} =</div>
                <div class="text-5xl font-black text-white tabular-nums my-4 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)] bg-clip-text text-transparent bg-gradient-to-br from-white to-blue-300">
                    ${parseFloat(data.rate).toFixed(4)} <span class="text-2xl text-blue-300 ml-1 font-mono">${data.to}</span>
                </div>
                <div class="text-[9px] text-slate-500 font-mono mt-4 flex items-center gap-1.5"><i class="ri-history-line"></i> Last Refreshed: ${data.lastRefreshed || 'N/A'}</div>
            `;
        })
        .catch(err => {
            resDiv.innerHTML = `<div class="text-rose-400 text-xs font-mono uppercase">System Error: ${err.message}</div>`;
        });
}

function renderCalculatorContent() {
    financeModalContent.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 h-full min-h-[350px]">
            <div class="space-y-5 bg-black/40 p-6 rounded-2xl border border-white/5">
                <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2 block">Initial Principal</label>
                    <div class="relative">
                        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">₹</span>
                        <input type="number" id="calcPrincipal" value="10000" class="w-full bg-[#05050a] border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white font-bold outline-none focus:border-emerald-500/50 tabular-nums">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2 block">Rate (%)</label>
                        <div class="relative">
                            <input type="number" id="calcRate" value="8" class="w-full bg-[#05050a] border border-white/10 rounded-xl pl-4 pr-8 py-3 text-white font-bold outline-none focus:border-emerald-500/50 tabular-nums">
                            <span class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">%</span>
                        </div>
                    </div>
                    <div>
                        <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2 block">Duration</label>
                        <div class="relative">
                            <input type="number" id="calcYears" value="10" class="w-full bg-[#05050a] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-white font-bold outline-none focus:border-emerald-500/50 tabular-nums">
                            <span class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-[9px]">YRS</span>
                        </div>
                    </div>
                </div>
                <div>
                    <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2 block">Compounding</label>
                    <select id="calcFreq" class="w-full bg-[#05050a] border border-white/10 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-emerald-500/50 appearance-none font-mono text-sm">
                        <option value="1">Annually (1/yr)</option>
                        <option value="4">Quarterly (4/yr)</option>
                        <option value="12" selected>Monthly (12/yr)</option>
                        <option value="365">Daily (365/yr)</option>
                    </select>
                </div>
                <button onclick="runCalculator()" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-xl shadow-[0_5px_20px_rgba(16,185,129,0.2)] transition-all flex items-center justify-center gap-2 mt-2">
                    <i class="ri-function-line"></i> CALCULATE
                </button>
            </div>
            <div class="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-8 flex flex-col justify-center items-center relative overflow-hidden text-center">
                <div class="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent pointer-events-none"></div>
                
                <div class="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
                    <i class="ri-line-chart-fill text-3xl text-emerald-400"></i>
                </div>
                
                <h4 class="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mb-8 relative z-10 bg-[#020205] px-3 py-1 rounded inline-block border border-white/5">Algorithm Output</h4>
                
                <div class="space-y-6 w-full max-w-[250px] relative z-10 bg-black/40 p-6 rounded-xl border border-white/5 shadow-inner">
                    <div>
                        <div class="text-[9px] text-slate-500 font-mono mb-1 uppercase tracking-widest flex items-center justify-between"><i class="ri-wallet-3-line"></i> Total Value</div>
                        <div id="resTotal" class="text-2xl font-black text-emerald-400 tabular-nums">₹--</div>
                    </div>
                    <div class="w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent"></div>
                    <div>
                        <div class="text-[9px] text-slate-500 font-mono mb-1 uppercase tracking-widest flex items-center justify-between"><i class="ri-funds-line"></i> Interest Earned</div>
                        <div id="resInterest" class="text-lg font-bold text-emerald-500/80 tabular-nums">--</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

window.runCalculator = function() {
    const payload = {
        principal: document.getElementById('calcPrincipal').value,
        rate: document.getElementById('calcRate').value,
        years: document.getElementById('calcYears').value,
        frequency: document.getElementById('calcFreq').value
    };

    const resTotal = document.getElementById('resTotal');
    const resInterest = document.getElementById('resInterest');
    resTotal.innerText = 'CALC...';
    resInterest.innerText = 'CALC...';

    fetch('/api/finance/calculator/compound', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
        resTotal.innerText = fmt.format(data.totalAmount);
        resInterest.innerText = '+' + fmt.format(data.interestEarned);
    })
    .catch(err => {
        console.error("Calculator Error:", err);
        resTotal.innerText = 'ERROR';
        resInterest.innerText = 'ERROR';
    });
}