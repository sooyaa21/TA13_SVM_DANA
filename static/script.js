
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENT REFERENCES
    // =====================================

    const reviewInput = document.getElementById("reviewInput");
    const charCount = document.getElementById("charCount");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const loadingState = document.getElementById("loadingState");
    const resultStage = document.getElementById("resultStage");

    const resultSymbol = document.getElementById("resultSymbol");
    const resultTitle = document.getElementById("resultTitle");
    const resultDescription = document.getElementById("resultDescription");
    const resultClass = document.getElementById("resultClass");
    const decisionScore = document.getElementById("decisionScore");
    const cleanedText = document.getElementById("cleanedText");

    // =====================================
    // SCROLL REVEAL ANIMATION
    // =====================================

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    document.querySelectorAll(".reveal").forEach(element => {
        revealObserver.observe(element);
    });

    // =====================================
    // NAVIGATION ACTIVE STATE
    // =====================================

    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === "#" + entry.target.id
                    );
                });
            }
        });
    }, {
        threshold: 0.35
    });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // =====================================
    // THREE.JS HERO VISUAL
    // =====================================

    const threeContainer = document.getElementById("three-container");

    if (threeContainer && window.THREE) {

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            45,
            threeContainer.clientWidth / Math.max(threeContainer.clientHeight, 1),
            0.1,
            1000
        );

        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        renderer.setSize(
            threeContainer.clientWidth,
            threeContainer.clientHeight
        );

        threeContainer.appendChild(renderer.domElement);

        const geometry = new THREE.IcosahedronGeometry(1.35, 2);

        const material = new THREE.MeshPhysicalMaterial({
            color: 0x18d9d1,
            metalness: 0.35,
            roughness: 0.16,
            transparent: true,
            opacity: 0.85,
            transmission: 0.25,
            thickness: 1.5,
            wireframe: false
        });

        const core = new THREE.Mesh(geometry, material);
        scene.add(core);

        const wireGeometry = new THREE.IcosahedronGeometry(1.48, 2);

        const wireMaterial = new THREE.MeshBasicMaterial({
            color: 0x54dfff,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });

        const wire = new THREE.Mesh(wireGeometry, wireMaterial);
        scene.add(wire);

        const lightOne = new THREE.PointLight(0x16e6d5, 35);
        lightOne.position.set(3, 3, 4);
        scene.add(lightOne);

        const lightTwo = new THREE.PointLight(0x7c5cff, 25);
        lightTwo.position.set(-3, -2, 3);
        scene.add(lightTwo);

        scene.add(new THREE.AmbientLight(0xffffff, 1.2));

        const particleGeometry = new THREE.BufferGeometry();
        const particleCount = 450;
        const particlePositions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i++) {
            particlePositions[i] = (Math.random() - 0.5) * 8;
        }

        particleGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(particlePositions, 3)
        );

        const particleMaterial = new THREE.PointsMaterial({
            color: 0x73eaff,
            size: 0.018,
            transparent: true,
            opacity: 0.8
        });

        const particles = new THREE.Points(
            particleGeometry,
            particleMaterial
        );

        scene.add(particles);

        let mouseX = 0;
        let mouseY = 0;

        threeContainer.addEventListener("mousemove", event => {
            const rect = threeContainer.getBoundingClientRect();

            mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
            mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.5;
        });

        threeContainer.addEventListener("mouseleave", () => {
            mouseX = 0;
            mouseY = 0;
        });

        function animateThree() {
            requestAnimationFrame(animateThree);

            core.rotation.y += 0.003;
            core.rotation.x += 0.0015;

            core.rotation.y += (mouseX - core.rotation.y * 0.1) * 0.012;
            core.rotation.x += (mouseY - core.rotation.x * 0.1) * 0.012;

            wire.rotation.y -= 0.002;
            wire.rotation.x += 0.001;

            particles.rotation.y += 0.0005;

            renderer.render(scene, camera);
        }

        animateThree();

        window.addEventListener("resize", () => {
            const width = threeContainer.clientWidth;
            const height = threeContainer.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        });
    }

    // =====================================
    // SENTIMENT DISTRIBUTION CHART
    // =====================================

    const sentimentCanvas = document.getElementById("sentimentChart");

    if (sentimentCanvas && window.Chart) {

        new Chart(sentimentCanvas, {
            type: "doughnut",

            data: {
                labels: ["Positive", "Negative", "Neutral"],

                datasets: [{
                    data: [26555, 17073, 6372],

                    backgroundColor: [
                        "#19dfc4",
                        "#ff668f",
                        "#7776ff"
                    ],

                    borderColor: "transparent",
                    borderWidth: 0,
                    hoverOffset: 12
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                cutout: "72%",

                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#b9c8dc",
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                },

                animation: {
                    animateRotate: true,
                    duration: 1600
                }
            }
        });
    }

    // =====================================
    // KERNEL COMPARISON CHART
    // =====================================

    const kernelCanvas = document.getElementById("kernelChart");

    if (kernelCanvas && window.Chart) {

        new Chart(kernelCanvas, {
            type: "bar",

            data: {
                labels: ["Linear SVM", "RBF SVM"],

                datasets: [{
                    label: "Accuracy",
                    data: [90.99, 90.95],

                    backgroundColor: [
                        "#19dfc4",
                        "#7776ff"
                    ],

                    borderRadius: 12,
                    borderSkipped: false,
                    barThickness: 42
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        min: 85,
                        max: 100,

                        ticks: {
                            color: "#aabbd1",
                            callback: value => value + "%"
                        },

                        grid: {
                            color: "rgba(255,255,255,0.07)"
                        }
                    },

                    x: {
                        ticks: {
                            color: "#b9c8dc"
                        },

                        grid: {
                            display: false
                        }
                    }
                },

                animation: {
                    duration: 1500
                }
            }
        });
    }

    // =====================================
    // CHARACTER COUNTER
    // =====================================

    if (reviewInput && charCount) {

        reviewInput.addEventListener("input", () => {

            const length = reviewInput.value.length;

            charCount.textContent = `${length} / 2000`;

            charCount.style.color =
                length > 1800 ? "#ff668f" : "";
        });
    }

    // =====================================
    // RESULT VISUAL STATE
    // =====================================

    function resetResultAnimation() {

        resultStage.classList.remove(
            "sentiment-positive",
            "sentiment-negative",
            "sentiment-neutral",
            "result-enter"
        );

        void resultStage.offsetWidth;
    }

    function showResult(data) {

        resetResultAnimation();

        const sentiment = String(data.sentiment || "").toUpperCase();

        let title = "Neutral Sentiment";
        let description = "Ulasan menunjukkan kecenderungan sentimen netral.";
        let symbol = "◈";
        let className = "sentiment-neutral";

        if (sentiment === "POSITIVE") {

            title = "Positive Experience";
            description =
                "Ulasan menunjukkan pengalaman positif terhadap aplikasi DANA.";

            symbol = "✦";
            className = "sentiment-positive";

        } else if (sentiment === "NEGATIVE") {

            title = "Negative Experience";
            description =
                "Ulasan menunjukkan pengalaman negatif terhadap aplikasi DANA.";

            symbol = "✕";
            className = "sentiment-negative";
        }

        resultStage.classList.add(className);

        resultSymbol.textContent = symbol;
        resultTitle.textContent = title;
        resultDescription.textContent =
            data.explanation || description;

        resultClass.textContent = sentiment;

        decisionScore.textContent =
            Number(data.decision_score).toFixed(4);

        cleanedText.textContent =
            data.clean_text || "Tidak tersedia.";

        requestAnimationFrame(() => {
            resultStage.classList.add("result-enter");
        });
    }

    // =====================================
    // LOADING ANIMATION
    // =====================================

    function setLoading(isLoading) {

        analyzeBtn.disabled = isLoading;

        analyzeBtn.style.opacity =
            isLoading ? "0.55" : "1";

        analyzeBtn.style.cursor =
            isLoading ? "wait" : "pointer";

        loadingState.classList.toggle("hidden", !isLoading);

        resultStage.classList.toggle("is-analyzing", isLoading);

        if (isLoading) {

            resetResultAnimation();

            resultStage.classList.remove(
                "sentiment-positive",
                "sentiment-negative",
                "sentiment-neutral"
            );

            resultTitle.textContent = "Analyzing Review...";
            resultDescription.textContent =
                "SVM sedang memproses teks dan mengidentifikasi pola sentimen.";

            resultSymbol.textContent = "✦";
            resultClass.textContent = "PROCESSING";
            decisionScore.textContent = "Calculating...";
            cleanedText.textContent = "Memproses teks...";
        }
    }

    // =====================================
    // PREDICTION REQUEST TO FLASK
    // =====================================

    async function analyzeSentiment() {

        const review = reviewInput.value.trim();

        if (!review) {

            alert("Masukkan ulasan terlebih dahulu.");

            reviewInput.focus();

            return;
        }

        if (review.length > 2000) {

            alert("Ulasan maksimal 2000 karakter.");

            return;
        }

        setLoading(true);

        try {

            const response = await fetch("/predict", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    review: review
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.error || "Gagal menganalisis ulasan."
                );
            }

            showResult(data);

        } catch (error) {

            resetResultAnimation();

            resultTitle.textContent = "Analysis Failed";
            resultDescription.textContent = error.message;

            resultSymbol.textContent = "!";
            resultClass.textContent = "ERROR";
            decisionScore.textContent = "—";
            cleanedText.textContent = "Silakan coba kembali.";

            alert(error.message);

        } finally {

            setLoading(false);
        }
    }

    // =====================================
    // ANALYZE BUTTON
    // =====================================

    if (analyzeBtn) {

        analyzeBtn.addEventListener(
            "click",
            analyzeSentiment
        );
    }

    // =====================================
    // KEYBOARD SHORTCUT
    // =====================================

    if (reviewInput) {

        reviewInput.addEventListener("keydown", event => {

            if (event.ctrlKey && event.key === "Enter") {

                analyzeSentiment();
            }
        });
    }

});
