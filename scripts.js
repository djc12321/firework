const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
const snowCanvas = document.getElementById('snowCanvas');
const snowCtx = snowCanvas.getContext('2d');

// 设置画布大小
function resizeCanvases() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
}
resizeCanvases();

// 如果用户偏好减少动态效果，则不显示雪花
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 雪花效果
const SNOW_COUNT = 140;
const snowflakes = [];

function createSnowflake(randomY = false) {
    return {
        x: Math.random() * snowCanvas.width,
        y: randomY ? Math.random() * snowCanvas.height : -10,
        radius: Math.random() * 2.5 + 0.8,
        speedY: Math.random() * 1.2 + 0.5,
        drift: Math.random() * 0.7 - 0.35,
        sway: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.5 + 0.4
    };
}

function initSnowflakes() {
    snowflakes.length = 0;
    if (reduceMotion) return;
    for (let i = 0; i < SNOW_COUNT; i++) {
        snowflakes.push(createSnowflake(true));
    }
}

function drawSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    for (const flake of snowflakes) {
        flake.phase += 0.02;
        flake.x += flake.drift + Math.sin(flake.phase) * flake.sway;
        flake.y += flake.speedY;

        if (flake.y > snowCanvas.height + 10) {
            Object.assign(flake, createSnowflake(), { y: -10 });
        }
        if (flake.x < -10) flake.x = snowCanvas.width + 10;
        else if (flake.x > snowCanvas.width + 10) flake.x = -10;

        snowCtx.beginPath();
        snowCtx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        snowCtx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
        snowCtx.fill();
    }
}

initSnowflakes();

const fireworks = [];

// 文本设置
const textLines = [
    "万事顺遂！"
];

let currentLine = 0;  // 当前显示的文本
let showText = false; // 是否显示文本

// 音频控制
const bgMusic = document.getElementById('backgroundMusic');
bgMusic.volume = 0.3;
document.addEventListener('click', () => bgMusic.play());

// 绘制文本
function drawText() {
    if (!showText) return;  // 如果没有点击按钮，不绘制文本
    
    ctx.fillStyle = "yellow";
    ctx.font = "50px STXingka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(textLines[currentLine], canvas.width / 2, canvas.height / 2);
}

// 创建烟花类
class Firework {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height;
        this.targetY = Math.random() * (canvas.height - 100);
        this.color = `hsl(${Math.random() * 360}, 100%, 50%)`;
        this.radius = 3;
        this.exploded = false;
        this.particles = [];
        this.velY = -Math.random() * 3 - 2;
    }

    update() {
        if (!this.exploded) {
            this.y += this.velY;
            if (this.y < this.targetY) {
                this.explode();
            }
        } else {
            let newParticles = [];
            this.particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.05; // Gravity effect
                p.radius *= 0.96; // Faster shrinking effect

                // 更新尾迹
                p.trail.push({ x: p.x, y: p.y, radius: p.radius });
                if (p.trail.length > 5) { // 限制尾迹长度为5
                    p.trail.shift();
                }

                if (p.radius > 0.1) {
                    newParticles.push(p);
                }
            });
            this.particles = newParticles;
        }
    }

    draw() {
        if (!this.exploded) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
            ctx.fillStyle = this.color;
            ctx.fill();
        } else {
            this.particles.forEach(p => {
                // 绘制尾迹
                p.trail.forEach((t, index) => {
                    const alpha = 1 - (index / p.trail.length); // 简化的透明度计算
                    ctx.beginPath();
                    ctx.arc(t.x, t.y, t.radius, 0, 2 * Math.PI);
                    ctx.fillStyle = `rgba(${this.rgbColor[0]}, ${this.rgbColor[1]}, ${this.rgbColor[2]}, ${alpha})`;
                    ctx.fill();
                });

                // 绘制粒子
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
                ctx.fillStyle = p.color;
                ctx.fill();
            });
        }
    }

    explode() {
        this.exploded = true;
        const numParticles = 50; // 减少粒子数量
        for (let i = 0; i < numParticles; i++) {
            let angle = Math.random() * 2 * Math.PI;
            let speed = Math.random() * 2 + 1;
            let p = {
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 2 + 1, // 减小粒子初始大小
                color: this.color,
                trail: [] // 添加尾迹数组
            };
            this.particles.push(p);
        }
    }
}

// 创建烟花
function createFireworks() {
    for (let i = 0; i < 3; i++) { // 减少同时生成的烟花数量
        fireworks.push(new Firework());
    }
}

// 动画循环
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制文本
    drawText();

    // 创建烟花并更新它们
    if (Math.random() < 0.01) createFireworks(); // 减少烟花生成频率
    fireworks.forEach(fw => {
        fw.update();
        fw.draw();
    });

    // 绘制雪花
    if (!reduceMotion) drawSnow();

    // 继续绘制下一个帧
    requestAnimationFrame(animate);
}

// 设置按钮点击事件
document.getElementById('surpriseButton').addEventListener('click', () => {
    showText = true; // 点击按钮后开始显示文本内容
    document.getElementById('surpriseButton').style.display = 'none'; // 隐藏按钮
});

// ** 修正文本切换问题 **  
// 控制文本显示顺序，每个文本显示 2 秒
function displayTextWithInterval() {
    const interval = setInterval(() => {
        if (currentLine < textLines.length - 1) {
            currentLine++; // 显示下一个文本
        } else {
            clearInterval(interval); // 如果已经显示完所有文本，停止切换
        }
    }, 2000);  // 每 2 秒切换一次文本
}

// 启动文本显示逻辑
displayTextWithInterval();

// 鼠标跟随效果
document.addEventListener('mousemove', (e) => {
    let circle = document.createElement('div');
    circle.classList.add('circle');
    circle.style.left = `${e.pageX - 15}px`;  // 让光圈跟随鼠标
    circle.style.top = `${e.pageY - 15}px`;
    document.body.appendChild(circle);

    setTimeout(() => circle.remove(), 1000);  // 1秒后移除光圈
});

// 窗口大小改变时重新调整画布并重置雪花
window.addEventListener('resize', () => {
    resizeCanvases();
    initSnowflakes();
});

// 启动动画
animate();