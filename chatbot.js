/**
 * Nix AI Chatbot Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendChatBtn');
    const chatHistory = document.getElementById('chatHistory');

    // Auto-resize textarea
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        if (this.value === '') {
            this.style.height = 'auto'; // Reset
        }
    });

    // Handle send
    const handleSend = () => {
        const text = chatInput.value.trim();
        if (!text) return;

        // Append User Message
        appendUserMessage(text);
        
        // Clear input
        chatInput.value = '';
        chatInput.style.height = 'auto';

        // Show thinking phase
        startThinkingPhase(text);
    };

    const startThinkingPhase = (query) => {
        const thinkingId = appendThinkingModule();
        
        const logs = [
            "SYNCING NEURAL UPLINK...",
            "DECRYPTING ORDER BOOKS...",
            "SCANNING DARK POOL LIQUIDITY...",
            "CROSS-REFERENCING MACRO CATALYSTS...",
            "GENERATING PREDICTIVE PROJECTION..."
        ];

        let logIdx = 0;
        const logInterval = setInterval(() => {
            if (logIdx < logs.length) {
                updateThinkingLog(thinkingId, logs[logIdx]);
                logIdx++;
            } else {
                clearInterval(logInterval);
                setTimeout(() => {
                    removeThinkingModule(thinkingId);
                    const responseText = generateMockResponse(query);
                    appendAIMessage(responseText);
                }, 400);
            }
        }, 300);
    };

    window.quickAction = (cmd) => {
        chatInput.value = cmd;
        handleSend();
    };

    // Listeners
    sendBtn.addEventListener('click', handleSend);
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    });

    const scrollToBottom = () => {
        setTimeout(() => {
            chatHistory.scrollTop = chatHistory.scrollHeight;
        }, 50);
    };

    const appendUserMessage = (text) => {
        const html = `
            <div class="flex items-start gap-4 max-w-3xl self-end flex-row-reverse animate-enter">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-[1px] shrink-0">
                    <div class="w-full h-full bg-[#05050a] rounded-xl flex items-center justify-center">
                        <i class="ri-user-3-fill text-lg text-cyan-400"></i>
                    </div>
                </div>
                <div class="glass-panel bg-[#020205]/80 p-5 rounded-2xl rounded-tr-sm border-cyan-500/20 shadow-lg relative">
                    <p class="text-sm text-slate-300 leading-relaxed font-inter">${escapeHtml(text)}</p>
                    <span class="text-[9px] text-slate-500 font-mono mt-3 block uppercase text-right"><i class="ri-check-double-line text-cyan-400"></i> Sent</span>
                </div>
            </div>
        `;
        chatHistory.insertAdjacentHTML('beforeend', html);
        scrollToBottom();
    };

    const appendAIMessage = (fullText) => {
        const msgId = 'ai-' + Date.now();
        const html = `
            <div class="flex items-start gap-4 max-w-3xl animate-enter">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-[1px] shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                    <div class="w-full h-full bg-[#05050a] rounded-xl flex items-center justify-center">
                        <i class="ri-robot-2-fill text-lg text-emerald-400"></i>
                    </div>
                </div>
                <div class="glass-panel bg-[#05050a]/80 p-5 rounded-2xl rounded-tl-sm border-emerald-500/20 shadow-2xl relative overflow-hidden group">
                    <div id="${msgId}" class="text-sm text-slate-200 leading-relaxed font-inter min-h-[1.5em]"></div>
                    <div class="flex items-center gap-4 mt-4 pt-3 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span class="text-[9px] text-emerald-500 font-mono uppercase font-bold flex items-center gap-1.5"><i class="ri-shield-check-fill text-emerald-400"></i> Nix Verified</span>
                        <div class="flex gap-2 ml-auto">
                            <button class="text-slate-500 hover:text-white transition-colors"><i class="ri-thumb-up-line"></i></button>
                            <button class="text-slate-500 hover:text-white transition-colors"><i class="ri-file-copy-line"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        chatHistory.insertAdjacentHTML('beforeend', html);
        scrollToBottom();

        // Typewriter Effect
        const el = document.getElementById(msgId);
        let i = 0;
        const speed = 10; // ms per char
        
        const typeWriter = () => {
            if (i < fullText.length) {
                // Handle HTML tags properly (simple version)
                if (fullText.charAt(i) === '<') {
                    const tagEnd = fullText.indexOf('>', i);
                    el.innerHTML += fullText.substring(i, tagEnd + 1);
                    i = tagEnd + 1;
                } else {
                    el.innerHTML += fullText.charAt(i);
                    i++;
                }
                setTimeout(typeWriter, speed);
                if (i % 5 === 0) scrollToBottom();
            }
        };
        typeWriter();
    };

    const appendThinkingModule = () => {
        const id = 'thinking-' + Date.now();
        const html = `
            <div id="${id}" class="flex items-start gap-4 max-w-xl animate-enter">
                <div class="w-10 h-10 rounded-xl bg-white/5 border border-white/10 shrink-0 flex items-center justify-center">
                    <i class="ri-loader-4-line text-emerald-500 animate-spin text-xl"></i>
                </div>
                <div class="glass-panel p-4 rounded-xl border-white/5 bg-black/40 w-full">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-[9px] font-mono text-emerald-500 font-bold uppercase tracking-widest">Nix Analytics Engine</span>
                        <span class="text-[8px] font-mono text-slate-600">PROCESSING...</span>
                    </div>
                    <div id="${id}-log" class="text-[10px] font-mono text-slate-400 uppercase tracking-wider animate-pulse italic">Initializing...</div>
                </div>
            </div>
        `;
        chatHistory.insertAdjacentHTML('beforeend', html);
        scrollToBottom();
        return id;
    };

    const updateThinkingLog = (id, log) => {
        const el = document.getElementById(id + '-log');
        if (el) el.innerText = log;
    };

    const removeThinkingModule = (id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
    };

    // Helper to prevent XSS
    const escapeHtml = (unsafe) => {
        return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };

    // Mock AI Intelligence
    const generateMockResponse = (input) => {
        const lower = input.toLowerCase();
        
        // Topic Restriction Check
        const stockKeywords = [
            'stock', 'market', 'nifty', 'btc', 'crypto', 'bitcoin', 'eth', 'price', 
            'invest', 'buy', 'sell', 'portfolio', 'asset', 'trading', 'chart', 'finance', 
            'ipo', 'dividend', 'profit', 'loss', 'bull', 'bear', 'analysis', 'report',
            'ticker', 'index', 'nasdaq', 'nse', 'bse', 'reliance', 'tcs', 'nvidia', 'apple',
            'googl', 'msft', 'meta', 'tsla', 'uber', 'dash'
        ];
        
        const isStockRelated = stockKeywords.some(keyword => lower.includes(keyword)) || 
                             lower.includes('hello') || lower.includes('hi') || 
                             lower.includes('how are you') || lower.includes('who are you');

        if (!isStockRelated) {
            return `I'm made for stock reports, ask me about that.`;
        }
        
        if (lower.includes('nifty') || lower.includes('market')) {
            return `Based on live order flow data from the predictive terminal, the **Nifty 50** is showing a robust accumulation phase. Options flow indicates a 68% probability of a breakout above 22,500 within the next 48 hours. <br><br>I suggest staggering buy orders at the VWAP support level of 22,150.
            <div class="mt-4 flex gap-3">
                <div class="bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg flex-1">
                    <div class="text-[8px] text-emerald-500 uppercase font-black mb-1">Conviction</div>
                    <div class="text-lg font-black text-white">BULLISH</div>
                </div>
                <div class="bg-blue-500/10 border border-blue-500/20 px-3 py-2 rounded-lg flex-1">
                    <div class="text-[8px] text-blue-500 uppercase font-black mb-1">Target</div>
                    <div class="text-lg font-black text-white">22,500</div>
                </div>
            </div>`;
        }
        else if (lower.includes('buy') || lower.includes('invest') || lower.includes('portfolio')) {
            return `Analyzing your current mock portfolio simulation: You have significant exposure to tech (NVDA, MSFT). If you are looking to deploy capital, dark pool block trades suggest smart money is moving into defensive utilities and emerging market ETFs today.<br><br><span class="text-blue-400 font-mono text-xs">Recommended Action: Balance portfolio with highly-liquid value stocks.</span>
            <div class="mt-4 bg-[#020205] border border-white/5 p-3 rounded-xl font-mono text-[10px]">
                <div class="flex justify-between mb-1"><span>SIGNAL:</span><span class="text-blue-400">DIVERSIFY</span></div>
                <div class="flex justify-between"><span>RISK_LEVEL:</span><span class="text-amber-500">MEDIUM</span></div>
            </div>`;
        }
        else if (lower.includes('crypto') || lower.includes('btc') || lower.includes('bitcoin')) {
            return `Crypto volatility metrics are spiking. **BTC_USD** has formed a structural bullish pennant on the 4H timeframe. Correlated miner stocks are outperforming. My algorithm gives a Conviction Score of **85%** for a short-term long position targeting the upper resistance band.
            <div class="mt-4 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <div class="bg-gradient-to-r from-orange-500 to-amber-400 h-full w-[85%] shadow-[0_0_10px_#f97316]"></div>
            </div>
            <div class="flex justify-between mt-1 text-[8px] font-black text-slate-500"><span>BEARISH</span><span>BULLISH</span></div>`;
        }
        else if (lower.includes('hello') || lower.includes('hi')) {
            return `Hello. Neural link established. The market is currently experiencing mild volatility. How can I optimize your trading strategy today?`;
        }
        else {
            const generic = [
                `I've cross-referenced that query against 42 million data points. The current market momentum implies a neutral stance. Proceed with strict stop-losses.`,
                `That's an interesting angle. My sentiment analysis engine flags this as a highly speculative move. I recommend scaling in with 25% sizing initially.`,
                `Scanning global macro catalysts... No direct tier-1 news found related to your query, but algorithmic arbitrage bots are showing increased activity in correlating sectors.`,
                `I have locked onto that ticker. The RSI provides a bullish divergence, but the net dark pool flow remains negative. Await confirmation before executing.`
            ];
            return generic[Math.floor(Math.random() * generic.length)];
        }
    };
});
