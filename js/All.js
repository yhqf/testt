// 等待页面HTML全部加载完成后，再执行所有JS
document.addEventListener('DOMContentLoaded', function() {

    // ============= 自定义光标效果 =============
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    if(cursor && cursorFollower) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            cursorFollower.style.left = e.clientX - 20 + 'px';
            cursorFollower.style.top = e.clientY - 20 + 'px';
        });
    }
	
    // ============= 粒子背景效果 =============
    const canvas = document.getElementById('particles');
    if(canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.color = `rgba(99, 102, 241, ${Math.random() * 0.5 + 0.2})`;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
                if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            for (let i = 0; i < 120; i++) particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(animate);
        }

        initParticles();
        animate();
    }

    // ============= 导航栏滚动效果 =============
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('nav');
        if(nav) {
            nav.style.background = window.scrollY > 100 ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.8)';
        }
    });

    // ============= 时间线滚动动画  =============
    const timelineItems = document.querySelectorAll('.timeline-item');
    if(timelineItems.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.3 });

        timelineItems.forEach(item => {
            observer.observe(item);
        });
    }
});
		const chatBox = document.getElementById('chatBox');
		const msgInput = document.getElementById('msgInput');
		const sendBtn = document.getElementById('sendBtn');
		//一开始写的是后端调用端口，但是离开此电脑如果没有node.js将会失效（还有一种方法但是我不会哈哈见谅哈）
		// 评审阶段结束我将会删除此API因为没有安全保障 
		const DEEPSEEK_API_KEY = "sk-125891376cdd43688b58a075d65eb761";
		// 此API调用的是DeepSeek的模型
		const API_URL = "https://api.deepseek.com/chat/completions";
		const SYSTEM_PROMPT = `
		你是专属国风文化AI助手，隶属于【文韵新生】传统文化数字化作品。
		只回答青春、时代、非遗、古籍、国潮、文化传承、文化创新相关内容，语言雅致积极向上简洁。
		`;
		
		let chatHistory = [{ role: "system", content: SYSTEM_PROMPT }];

		async function sendMessage() {
			const userText = msgInput.value.trim();
			if (!userText) return;

			sendBtn.classList.add('disabled');
			sendBtn.innerText = "思考中...";

			chatBox.innerHTML += `<div class="chat-message chat-user">${userText}</div>`;
			msgInput.value = "";
			chatBox.scrollTop = chatBox.scrollHeight;

			chatHistory.push({ role: "user", content: userText });

			const aiMsg = document.createElement('div');
			aiMsg.className = "chat-message chat-ai";
			chatBox.appendChild(aiMsg);

			try {
				const res = await fetch(API_URL, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"Authorization": `Bearer ${DEEPSEEK_API_KEY}`
					},
					body: JSON.stringify({
						// deepseek-reasoner 对应 DeepSeek-V3.2 的思考模式。
						// 因为用的是思考模式所以回答会稍慢
						// 为了增加适用性改为非思考模式
						// 如果想用思考模式的话将一下modle后边的deepseek-chat改为deepseek-reasoner即可
						model: "deepseek-chat",
						messages: chatHistory,
						stream: true,
						temperature: 0.7
					})
				});

				const reader = res.body.getReader();
				const decoder = new TextDecoder();
				let full = "";

				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					const chunk = decoder.decode(value, { stream: true });
					const lines = chunk.split('\n').filter(i => i.trim());

					for (let line of lines) {
						if (line.startsWith('data: ')) {
							const data = line.slice(6);
							if (data === "[DONE]") continue;
							const json = JSON.parse(data);
							const txt = json.choices[0].delta.content || "";
							full += txt;
							aiMsg.innerHTML += txt;
							chatBox.scrollTop = chatBox.scrollHeight;
						}
					}
				}

				chatHistory.push({ role: "assistant", content: full });
			} catch (e) {
				aiMsg.innerHTML = "请求失败，请检查API密钥或网络";
			} finally {
				sendBtn.classList.remove('disabled');
				sendBtn.innerText = "发送";
			}
		}

		sendBtn.addEventListener('click', sendMessage);
		msgInput.addEventListener('keydown', e => {
			if (e.key === "Enter") sendMessage();
		});
	// 补充网站样式
	window.onload = function() {
				let tip = document.querySelector('.top-tip');
				setTimeout(() => {
					tip.style.display = 'none';
				}, 3000);
			}
	

