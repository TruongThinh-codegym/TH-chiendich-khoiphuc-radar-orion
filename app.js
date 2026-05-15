const canvas = document.getElementById('radarCanvas');
        const ctx = canvas.getContext('2d');
        const consoleOutput = document.getElementById('consoleOutput');
        const targetInfo = document.getElementById('targetInfo');

        // --- Cấu hình & Dữ liệu ---
        const PLANE_RADIUS = 6;
        let selectedFlightId = null;
        let scanAngle = 0; // Góc của tia quét radar

        // Giả lập dữ liệu từ API (Có dữ liệu rác)
        let incomingFlights = [
            { id: "VN11", x: 150, y: 200, speedX: 0.4, speedY: 0.1 },
            { id: "JS404", x: null, y: "ba trăm", speedX: 1, speedY: 0 }, // LỖI DỮ LIỆU
            { id: "US55", x: 400, y: 150, speedX: -0.3, speedY: 0.3 },
            null, // LỖI OBJECT
            { id: "ER99", x: 300, y: 450, speedX: 0.2, speedY: -0.5 },
            { id: "TG88", x: 100, y: 100, speedX: 0.6, speedY: 0.6 }
        ];

        // --- Hàm hỗ trợ ---
        function logWarning(msg) {
            console.warn(msg);
            consoleOutput.innerText = "Cảnh báo hệ thống: " + msg;
        }

        function isDataValid(flight) {
            return flight && 
                   typeof flight.x === 'number' && 
                   typeof flight.y === 'number' &&
                   !isNaN(flight.x) && 
                   !isNaN(flight.y);
        }

        // --- Logic vẽ ---
        function drawGrid() {
            ctx.strokeStyle = "rgba(0, 100, 0, 0.3)";
            ctx.lineWidth = 1;
            
            // Vẽ các vòng tròn đồng tâm
            for (let i = 1; i <= 5; i++) {
                ctx.beginPath();
                ctx.arc(canvas.width/2, canvas.height/2, (canvas.width/2 / 5) * i, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Vẽ trục chữ thập
            ctx.beginPath();
            ctx.moveTo(canvas.width/2, 0); ctx.lineTo(canvas.width/2, canvas.height);
            ctx.moveTo(0, canvas.height/2); ctx.lineTo(canvas.width, canvas.height/2);
            ctx.stroke();
        }

        function drawScanner() {
            scanAngle += 0.02;
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = canvas.width / 2;

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, scanAngle, scanAngle + 0.2);
            ctx.closePath();
            
            let gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            gradient.addColorStop(0, "rgba(0, 255, 0, 0.2)");
            gradient.addColorStop(1, "rgba(0, 255, 0, 0)");
            
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.restore();
        }

        function render() {
            try {
                // Hiệu ứng lưu ảnh (fade effect) để tạo đuôi cho máy bay
                ctx.fillStyle = "rgba(0, 8, 0, 0.15)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                drawGrid();
                drawScanner();

                incomingFlights.forEach(flight => {
                    try {
                        if (!isDataValid(flight)) {
                            throw new Error(`Dữ liệu máy bay ${flight?.id || 'Unknown'} bị hỏng.`);
                        }

                        // Cập nhật vị trí
                        flight.x += flight.speedX;
                        flight.y += flight.speedY;

                        // Reset vị trí nếu ra khỏi vùng radar
                        if (flight.x < 0) flight.x = canvas.width;
                        if (flight.x > canvas.width) flight.x = 0;
                        if (flight.y < 0) flight.y = canvas.height;
                        if (flight.y > canvas.height) flight.y = 0;

                        // Thiết lập màu sắc
                        const isSelected = flight.id === selectedFlightId;
                        const color = isSelected ? "#FF0000" : "#00FF00";

                        // Vẽ máy bay
                        ctx.beginPath();
                        ctx.arc(flight.x, flight.y, PLANE_RADIUS, 0, Math.PI * 2);
                        ctx.fillStyle = color;
                        ctx.shadowBlur = isSelected ? 15 : 5;
                        ctx.shadowColor = color;
                        ctx.fill();

                        // Vẽ Text ID
                        ctx.shadowBlur = 0;
                        ctx.fillStyle = "#FFF";
                        ctx.font = "10px Arial";
                        ctx.fillText(flight.id, flight.x + 10, flight.y - 10);

                    } catch (e) {
                        logWarning(e.message);
                    }
                });

            } catch (fatalError) {
                console.error("Sập hệ thống render chính!", fatalError);
            }

            requestAnimationFrame(render);
        }

        // --- Xử lý sự kiện Click ---
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            let found = false;
            incomingFlights.forEach(flight => {
                if (!isDataValid(flight)) return;

                // Tính khoảng cách Pitago
                const dist = Math.sqrt((mouseX - flight.x)**2 + (mouseY - flight.y)**2);
                
                if (dist < PLANE_RADIUS + 10) {
                    selectedFlightId = flight.id;
                    targetInfo.innerHTML = `Mục tiêu: <span style="color:red">${flight.id}</span> - Tọa độ: (${Math.round(flight.x)}, ${Math.round(flight.y)})`;
                    found = true;
                }
            });

            if (!found) {
                selectedFlightId = null;
                targetInfo.innerText = "Mục tiêu: Chưa chọn";
            }
        });

        // Khởi động
        render();
