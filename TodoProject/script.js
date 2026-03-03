const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const themeToggle = document.getElementById("themeToggle");
const weekDays = document.querySelectorAll("#weekDays li");

const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let theme = localStorage.getItem("theme") || "light";
document.body.className = theme;

let currentDay = "monday";
let allTasks = JSON.parse(localStorage.getItem("allTasks")) || {};
if (!allTasks[currentDay]) allTasks[currentDay] = [];

// ===== Background objects =====
let clouds = [], stars = [], comets = [], trees = [], birds = [], fireflies = [], flowers = [];

// Tree layers
const treeLayers = 4;
const treeColors = ["#2E8B57", "#3E8E5A", "#5AA876", "#6DBF9A"];
const trunkColors = ["#8B4513", "#704B2F", "#5C3A1B", "#3F2A1A"];
const treeOpacity = [1, 0.7, 0.5, 0.35];

function initBackground() {
    clouds = []; stars = []; comets = []; trees = []; birds = []; fireflies = []; flowers = [];

    // Clouds
    for (let i = 0; i < 15; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: 50 + Math.random() * 150,
            width: 100 + Math.random() * 80,
            height: 50 + Math.random() * 30,
            speed: 0.2 + Math.random() * 0.3,
            blur: Math.random() * 3
        });
    }

    // Stars (половина мерцают)
    for (let i = 0; i < 120; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            opacity: Math.random(),
            twinkle: i < 60
        });
    }

    // Comets
    for (let i = 0; i < 3; i++) {
        comets.push({
            x: Math.random() * canvas.width,
            y: Math.random() * 150,
            speed: 2 + Math.random() * 2,
            length: 50 + Math.random() * 50
        });
    }

    // Trees
    for (let layer = 0; layer < treeLayers; layer++) {
        const count = 8 + Math.floor(Math.random() * 8);
        for (let i = 0; i < count; i++) {
            trees.push({
                x: Math.random() * canvas.width,
                y: canvas.height - 40,
                width: (15 + Math.random() * 20) * (1 - layer * 0.15),
                height: (60 + Math.random() * 60) * (1 - layer * 0.15),
                leafRadius: (15 + Math.random() * 20) * (1 - layer * 0.15),
                layer: layer,
                swayOffset: Math.random() * 0.5
            });
        }
    }

    // Birds
    for (let i = 0; i < 10; i++) {
        birds.push({
            x: Math.random() * canvas.width,
            y: 50 + Math.random() * 200,
            speed: 1 + Math.random() * 2
        });
    }

    // Fireflies
    for (let i = 0; i < 25; i++) {
        fireflies.push({
            x: Math.random() * canvas.width,
            y: canvas.height - 150 + Math.random() * 100,
            size: 2 + Math.random() * 2,
            dx: Math.random() * 0.5,
            dy: Math.random() * 0.5,
            opacity: Math.random()
        });
    }

    // Flowers
    const flowerColors = ["#FF69B4", "#FFD700", "#FF4500", "#FF1493"];
    for (let i = 0; i < 50; i++) {
        flowers.push({
            x: Math.random() * canvas.width,
            y: canvas.height - 35 + Math.random() * 25,
            color: flowerColors[Math.floor(Math.random() * flowerColors.length)]
        });
    }
}

initBackground();
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initBackground();
});

// ===== Grass + Flowers =====
function drawGrassLine() {
    ctx.fillStyle = theme === "light" ? "#228B22" : "#144d27";
    ctx.fillRect(0, canvas.height - 40, canvas.width, 60);
    flowers.forEach(f => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.fill();
    });
}

// ===== Draw cloud =====
function drawCloud(c) {
    ctx.save();
    if (c.blur > 0) ctx.shadowBlur = c.blur;
    ctx.shadowColor = theme === "light" ? "rgba(255,255,255,0.5)" : "rgba(200,200,200,0.3)";
    ctx.fillStyle = theme === "light" ? "rgba(255,255,255,0.85)" : "rgba(200,200,200,0.35)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.width, c.height, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + c.width * 0.25, c.y - 10, c.width * 0.6, c.height * 0.7, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - c.width * 0.25, c.y + 10, c.width * 0.7, c.height * 0.75, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + c.width * 0.15, c.y + 15, c.width * 0.5, c.height * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// ===== Draw stars =====
function drawStars() {
    stars.forEach(s => {
        if (s.twinkle) {
            s.opacity = 0.5 + 0.5 * Math.sin(Date.now() * 0.005 + s.x + s.y);
        }
        ctx.globalAlpha = s.opacity;
        ctx.fillStyle = "#fff";
        ctx.fillRect(s.x, s.y, s.size, s.size);
    });
    ctx.globalAlpha = 1;
}

// ===== Animate background =====
let sunAngle = 0;
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (theme === "light") {
        const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grd.addColorStop(0, "#87CEEB");
        grd.addColorStop(1, "#c8f0d0");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        sunAngle += 0.002;
        const sunX = canvas.width - 150 + Math.sin(sunAngle) * 20;
        ctx.beginPath();
        ctx.arc(sunX, 100, 50, 0, Math.PI * 2);
        ctx.fillStyle = "#FFD700";
        ctx.fill();

        drawGrassLine();

        // Trees
        trees.forEach(t => {
            const sway = (t.layer >= 2 ? Math.sin(Date.now() * 0.002 + t.swayOffset) * 3 : 0);
            ctx.globalAlpha = treeOpacity[t.layer];
            ctx.fillStyle = trunkColors[t.layer];
            ctx.fillRect(t.x + sway, t.y - t.height, t.width, t.height);
            ctx.beginPath();
            ctx.fillStyle = treeColors[t.layer];
            ctx.arc(t.x + t.width / 2 + sway, t.y - t.height, t.leafRadius, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        clouds.forEach(drawCloud);
        clouds.forEach(c => { c.x += c.speed; if (c.x - c.width > canvas.width) c.x = -c.width; });

        drawStars();

        // Birds
        ctx.fillStyle = "#000";
        birds.forEach(b => {
            b.x += b.speed; if (b.x > canvas.width) b.x = -20;
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x + 10, b.y - 5);
            ctx.lineTo(b.x + 10, b.y + 5);
            ctx.fill();
        });

    } else {
        ctx.fillStyle = "#0a0f20";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.arc(canvas.width - 150, 100, 50, 0, Math.PI * 2);
        ctx.fillStyle = "#f0f0e0";
        ctx.fill();

        drawGrassLine();

        trees.forEach(t => {
            const sway = (t.layer >= 2 ? Math.sin(Date.now() * 0.002 + t.swayOffset) * 3 : 0);
            ctx.globalAlpha = treeOpacity[t.layer];
            ctx.fillStyle = trunkColors[t.layer];
            ctx.fillRect(t.x + sway, t.y - t.height, t.width, t.height);
            ctx.beginPath();
            ctx.fillStyle = treeColors[t.layer];
            ctx.arc(t.x + t.width / 2 + sway, t.y - t.height, t.leafRadius, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        drawStars();

        fireflies.forEach(f => {
            f.x += f.dx; f.y += f.dy;
            if (f.x < 0 || f.x > canvas.width) f.dx *= -1;
            if (f.y < canvas.height - 150 || f.y > canvas.height - 50) f.dy *= -1;
            f.opacity = 0.5 + Math.sin(Date.now() * 0.005 + f.x) * 0.5;
            ctx.globalAlpha = f.opacity;
            ctx.fillStyle = "#ffff33";
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;

        clouds.forEach(drawCloud);
        clouds.forEach(c => { c.x += c.speed * 0.5; if (c.x - c.width > canvas.width) c.x = -c.width; });

        comets.forEach(cm => {
            cm.x += cm.speed; cm.y += cm.speed / 2;
            if (cm.x - cm.length > canvas.width || cm.y - cm.length > canvas.height) {
                cm.x = -cm.length; cm.y = Math.random() * 150; cm.speed = 2 + Math.random() * 2; cm.length = 50 + Math.random() * 50;
            }
            const grad = ctx.createLinearGradient(cm.x - cm.length, cm.y - cm.length / 2, cm.x, cm.y);
            grad.addColorStop(0, "rgba(255,255,255,0)");
            grad.addColorStop(1, "rgba(255,255,255,1)");
            ctx.strokeStyle = grad; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cm.x - cm.length, cm.y - cm.length / 2); ctx.lineTo(cm.x, cm.y); ctx.stroke();
        });
    }

    requestAnimationFrame(animate);
}
animate();

// ===== Tasks =====
function saveTasks(){ localStorage.setItem("allTasks", JSON.stringify(allTasks)); }
function renderTasks(){
    taskList.innerHTML="";
    allTasks[currentDay].forEach((task,i)=>{
        const li=document.createElement("li"); li.textContent=task.text;
        if(task.completed) li.classList.add("completed");
        const del=document.createElement("button"); del.textContent="×";
        del.onclick=(e)=>{ e.stopPropagation(); allTasks[currentDay].splice(i,1); saveTasks(); renderTasks(); updateProgress(); }
        li.onclick=()=>{ allTasks[currentDay][i].completed=!task.completed; saveTasks(); renderTasks(); updateProgress(); }
        li.appendChild(del); taskList.appendChild(li);
    });
}
function updateProgress(){
    const tasks=allTasks[currentDay];
    if(!tasks.length){ progressFill.style.width="0%"; progressText.textContent="0% выполнено"; return; }
    const pct=Math.round(tasks.filter(t=>t.completed).length/tasks.length*100);
    progressFill.style.width=pct+"%"; progressText.textContent=pct+"% выполнено";
}

addTaskBtn.onclick=()=>{ if(!taskInput.value.trim()) return; allTasks[currentDay].push({text:taskInput.value,completed:false}); taskInput.value=""; saveTasks(); renderTasks(); updateProgress(); }
taskInput.addEventListener("keypress",e=>{ if(e.key==="Enter") addTaskBtn.click(); });

weekDays.forEach(day=>day.onclick=()=>{
    weekDays.forEach(d=>d.classList.remove("active"));
    day.classList.add("active");
    currentDay=day.dataset.day;
    if(!allTasks[currentDay]) allTasks[currentDay]=[];
    renderTasks(); updateProgress();
});

themeToggle.onclick=()=>{ theme=theme==="light"?"dark":"light"; document.body.className=theme; localStorage.setItem("theme",theme); }
renderTasks(); updateProgress();