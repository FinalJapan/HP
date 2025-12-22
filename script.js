document.addEventListener('DOMContentLoaded', function() {
        // スクロールアニメーション
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-section').forEach((element) => {
        observer.observe(element);
    });

    // スムーズスクロール
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // パララックススクロール
    window.addEventListener('scroll', () => {
        const parallaxElements = document.querySelectorAll('.parallax');
        parallaxElements.forEach(elem => {
            const speed = elem.dataset.speed || 0.5;
            const yPos = -(window.pageYOffset * speed);
            elem.style.transform = `translateY(${yPos}px)`;
        });
    });
});

function switchProject(event, projectId) {
    // Remove active class from all tabs
    document.querySelectorAll('.project-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    // Add active class to clicked tab
    event.currentTarget.classList.add('active');

    // Hide all content
    document.querySelectorAll('.project-content').forEach(content => {
        content.classList.remove('active');
    });
    // Show selected content
    document.getElementById(projectId).classList.add('active');
}