class ZenTimer {
    constructor() {
        this.timeLeft = 25 * 60; // 25 minutes in seconds
        this.isRunning = false;
        this.intervalId = null;
        
        this.timeDisplay = document.getElementById('timeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.breakMessage = document.getElementById('breakMessage');
        this.dismissBtn = document.getElementById('dismissBtn');
        this.gongSound = document.getElementById('gongSound');
        this.presetBtns = document.querySelectorAll('.preset-btn');
        
        this.initEventListeners();
        this.updateDisplay();
        this.createGongSound();
    }
    
    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.dismissBtn.addEventListener('click', () => this.dismissBreak());
        
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const minutes = parseInt(e.target.dataset.minutes);
                this.setTime(minutes);
                this.updateActivePreset(e.target);
            });
        });
    }
    
    createGongSound() {
        // Create a synthetic gong sound using Web Audio API
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    playGong() {
        const ctx = this.audioContext;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        // Create a gong-like sound
        oscillator.frequency.setValueAtTime(200, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 2);
        
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 3);
        
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 3);
    }
    
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            document.body.classList.add('timer-running');
            this.startBtn.textContent = 'Running...';
            this.startBtn.disabled = true;
            
            this.intervalId = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                
                if (this.timeLeft <= 0) {
                    this.complete();
                }
            }, 1000);
        }
    }
    
    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            document.body.classList.remove('timer-running');
            document.body.classList.add('timer-paused');
            clearInterval(this.intervalId);
            this.startBtn.textContent = 'Resume';
            this.startBtn.disabled = false;
        }
    }
    
    reset() {
        this.isRunning = false;
        document.body.classList.remove('timer-running', 'timer-paused');
        clearInterval(this.intervalId);
        
        // Get active preset time
        const activePreset = document.querySelector('.preset-btn.active');
        const minutes = activePreset ? parseInt(activePreset.dataset.minutes) : 25;
        this.timeLeft = minutes * 60;
        
        this.updateDisplay();
        this.startBtn.textContent = 'Start';
        this.startBtn.disabled = false;
    }
    
    complete() {
        this.isRunning = false;
        document.body.classList.remove('timer-running');
        clearInterval(this.intervalId);
        
        this.playGong();
        this.showBreakMessage();
        
        this.startBtn.textContent = 'Start';
        this.startBtn.disabled = false;
    }
    
    showBreakMessage() {
        this.breakMessage.classList.add('show');
    }
    
    dismissBreak() {
        this.breakMessage.classList.remove('show');
        this.reset();
    }
    
    setTime(minutes) {
        if (!this.isRunning) {
            this.timeLeft = minutes * 60;
            this.updateDisplay();
        }
    }
    
    updateActivePreset(activeBtn) {
        this.presetBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

// Initialize the timer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ZenTimer();
});