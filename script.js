const targetDate = new Date(2026, 6, 26, 0, 0, 0); 

const canvas = document.getElementById('treeCanvas');
const ctx = canvas.getContext('2d');
const box = document.getElementById('canvasBox');
let leaves = [];
let treeProgress = 0;
let animationStage = 0; 

function resizeCanvas() {
    canvas.width = box.clientWidth;
    canvas.height = box.clientHeight;
}
window.addEventListener('resize', resizeCanvas);

document.getElementById('clickableHeart').addEventListener('click', startHeartPlanting);

function startHeartPlanting() {
    const heart = document.getElementById('clickableHeart');
    const text = document.getElementById('clickText');
    const startWrap = document.getElementById('interactive-start');
    
    // Hide text immediately
    text.style.opacity = '0';
    
    resizeCanvas();
    
    // Trigger CSS animation on the exact clicked heart element
    heart.classList.add('plant-animation');
    
    // Wait for the heart to smoothly travel and enter the ground (1.2 seconds)
    setTimeout(() => {
        startWrap.style.display = 'none'; // Clean up setup elements
        animationStage = 1; // Trigger tree growth exactly where heart landed
        animate();
    }, 1200);
}

// --- Smooth Pink Trunk & Curved Branch Architecture ---
function drawTreeStructure(progress) {
    ctx.lineCap = 'round';

    const startX = canvas.width * 0.5; 
    const startY = canvas.height * 0.95; // Exactly where the heart fades out
    const trunkHeight = canvas.height * 0.28; 

    const baseWidth = 16;
    const topWidth = 8;
    const currentHeight = trunkHeight * Math.min(progress * 2, 1);
    const topX = startX;
    const topY = startY - currentHeight;

    // Draw Pink Trunk
    ctx.fillStyle = '#ffccd5'; 
    ctx.beginPath();
    ctx.moveTo(startX - baseWidth / 2, startY);
    ctx.lineTo(startX + baseWidth / 2, startY);
    ctx.lineTo(topX + topWidth / 2, topY);
    ctx.lineTo(topX - topWidth / 2, topY);
    ctx.closePath();
    ctx.fill();

    // Natural Branch Splits matching Pic 2
    if (progress > 0.4) {
        let branchProgress = (progress - 0.4) * 1.6;
        ctx.strokeStyle = '#ffccd5';
        
        drawCurvedBranch(topX, topY, trunkHeight * 0.65, -Math.PI/2 - 0.4, 5, branchProgress, -0.2);
        drawCurvedBranch(topX, topY, trunkHeight * 0.65, -Math.PI/2 + 0.4, 5, branchProgress, 0.2);
        drawCurvedBranch(topX, topY, trunkHeight * 0.75, -Math.PI/2, 4, branchProgress, 0.05);
    }
}

function drawCurvedBranch(startX, startY, length, angle, thickness, progress, curve) {
    if (progress <= 0) return;
    
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    let currentLength = length * Math.min(progress, 1);
    
    let cpX = startX + Math.cos(angle + curve / 2) * (currentLength / 2);
    let cpY = startY + Math.sin(angle + curve / 2) * (currentLength / 2);
    let endX = startX + Math.cos(angle + curve) * currentLength;
    let endY = startY + Math.sin(angle + curve) * currentLength;
    
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();

    if (progress >= 0.7 && thickness > 1.5) {
        let nextProg = (progress - 0.7) * 3.3;
        drawCurvedBranch(endX, endY, length * 0.5, angle + curve - 0.35, thickness * 0.6, nextProg, -0.1);
        drawCurvedBranch(endX, endY, length * 0.5, angle + curve + 0.35, thickness * 0.6, nextProg, 0.1);
    }
}

// --- Heart Leaf Class with Natural Growth and Falling Physics ---
class HeartLeaf {
    constructor(targetX, targetY) {
        this.targetX = targetX;
        this.targetY = targetY;
        
        this.x = targetX + (Math.random() - 0.5) * 10;
        this.y = targetY + (Math.random() - 0.5) * 10;
        
        this.maxSize = Math.random() * 5 + 5; 
        this.currentSize = 0.1;
        
        const colors = ['#ff1493', '#ff69b4', '#ffb6c1', '#ffa500', '#ffd700', '#fff0f5', '#ff4500'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.alpha = 0;
        this.growSpeed = Math.random() * 0.03 + 0.01;
        
        this.isFalling = false;
        this.fallSpeedY = Math.random() * 0.7 + 0.5;
        this.swaySpeed = Math.random() * 0.04 + 0.02;
        this.swayAmount = Math.random() * 1.2 + 0.4;
        this.swayOffset = Math.random() * 100;
    }

    draw() {
        if (!this.isFalling) {
            if (this.currentSize < this.maxSize) this.currentSize += this.growSpeed * 5;
            if (this.alpha < 0.95) this.alpha += 0.04;
            
            this.x += (this.targetX - this.x) * 0.05;
            this.y += (this.targetY - this.y) * 0.05;
        } else {
            this.y += this.fallSpeedY;
            this.x += Math.sin((this.y * this.swaySpeed) + this.swayOffset) * this.swayAmount;
            
            if (this.y > canvas.height * 0.85) {
                this.alpha -= 0.02;
            }
        }

        if (this.alpha <= 0) return false;

        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-this.currentSize/2, -this.currentSize/2, -this.currentSize, 0, 0, this.currentSize);
        ctx.bezierCurveTo(this.currentSize, 0, this.currentSize/2, -this.currentSize/2, 0, 0);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
        return true;
    }
}

function generateHeartCanopy() {
    const centerX = canvas.width * 0.5;
    const centerY = canvas.height * 0.55; 
    
    for (let i = 0; i < 900; i++) {
        let t = Math.random() * Math.PI * 2;
        
        let rX = 16 * Math.pow(Math.sin(t), 3);
        let rY = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
        
        let scaleX = canvas.width * 0.028;
        let scaleY = canvas.width * 0.026;
        
        let targetXEdge = rX * scaleX;
        let targetYEdge = -rY * scaleY;

        let fillFactor = Math.sqrt(Math.random()); 
        
        let targetX = centerX + (targetXEdge * fillFactor) + (Math.random() - 0.5) * 15;
        let targetY = centerY + (targetYEdge * fillFactor) + (Math.random() - 0.5) * 15;

        leaves.push(new HeartLeaf(targetX, targetY));
    }
}

// --- Main Engine Loop ---
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (animationStage === 1) {
        treeProgress += 0.012;
        drawTreeStructure(Math.min(treeProgress, 1));
        
        if (treeProgress >= 1.0) { 
            animationStage = 2;
            generateHeartCanopy();
            triggerUIElements();
        }
    } 
    else if (animationStage === 2) {
        drawTreeStructure(1);
        
        leaves = leaves.filter(leaf => {
            return leaf.draw();
        });

        if (Math.random() < 0.04 && leaves.length > 100) {
            let stableLeaves = leaves.filter(l => !l.isFalling);
            if (stableLeaves.length > 0) {
                let randomLeaf = stableLeaves[Math.floor(Math.random() * stableLeaves.length)];
                randomLeaf.isFalling = true;
            }
        }
    }

    if (animationStage > 0) {
        requestAnimationFrame(animate);
    }
}

function triggerUIElements() {
    document.getElementById('main-interface').style.opacity = '1';
    document.getElementById('moon').style.opacity = '1';
    document.getElementById('star-decor').style.opacity = '1';
    
    setInterval(updateTracker, 1000);
    updateTracker();
}

function updateTracker() {
    const now = new Date();
    let difference = targetDate - now;

    let prefix = difference < 0 ? "-" : "";
    difference = Math.abs(difference);

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    document.getElementById('days').innerText = prefix + days;
    document.getElementById('hours').innerText = prefix + hours;
    document.getElementById('minutes').innerText = prefix + minutes;
    document.getElementById('seconds').innerText = prefix + seconds;
}
