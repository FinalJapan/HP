document.addEventListener('DOMContentLoaded', function() {
    // ハンバーガーメニューの動作
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navItems = document.querySelectorAll('.nav-item');

    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // メニューアイテムをクリックしたらメニューを閉じる
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // メニュー外をクリックしたらメニューを閉じる
    document.addEventListener('click', (e) => {
        if (!mobileMenuToggle.contains(e.target) && !navMenu.contains(e.target)) {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });

    // カスタムカーソル
    const cursor = document.querySelector('.custom-cursor');
    const cursorOutline = document.querySelector('.custom-cursor-outline');

    document.addEventListener('mousemove', (e) => {
        cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        
        // アウトラインは少し遅れて追従
        setTimeout(() => {
            cursorOutline.style.transform = `translate(${e.clientX - 16}px, ${e.clientY - 16}px)`;
        }, 50);
    });

    // インタラクティブ要素のホバーエフェクト
    const interactiveElements = document.querySelectorAll('.interactive');
    interactiveElements.forEach(elem => {
        elem.addEventListener('mouseenter', () => {
            cursor.style.transform = 'scale(1.5)';
            cursorOutline.style.transform = 'scale(1.5)';
        });

        elem.addEventListener('mouseleave', () => {
            cursor.style.transform = 'scale(1)';
            cursorOutline.style.transform = 'scale(1)';
        });
    });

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

    // メディア埋め込み共通ロジック
    const imagePattern = /\.(png|jpe?g|gif|bmp|webp|svg)$/i;
    const videoPattern = /\.(mp4|webm|ogg|mov|m4v)$/i;
    const youtubePattern = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/;

    const detectType = (url, explicitType) => {
        if (explicitType) return explicitType.toLowerCase();
        if (youtubePattern.test(url)) return 'youtube';
        if (imagePattern.test(url)) return 'image';
        if (videoPattern.test(url)) return 'video';
        return 'link';
    };

    const getVideoMime = (url) => {
        const ext = url.split('.').pop().toLowerCase();
        switch (ext) {
            case 'mp4':
            case 'm4v':
                return 'video/mp4';
            case 'webm':
                return 'video/webm';
            case 'ogg':
                return 'video/ogg';
            case 'mov':
                return 'video/quicktime';
            default:
                return 'video/mp4';
        }
    };

    const buildMediaElement = (type, url, altText, classes) => {
        const item = document.createElement('div');
        item.className = classes.itemClass;

        if (type === 'image') {
            const img = document.createElement('img');
            img.src = url;
            img.alt = altText || 'Media image';
            img.loading = 'lazy';
            item.appendChild(img);
        } else if (type === 'video') {
            const video = document.createElement('video');
            video.controls = true;
            video.preload = 'metadata';
            const source = document.createElement('source');
            source.src = url;
            source.type = getVideoMime(url);
            video.appendChild(source);
            item.appendChild(video);
        } else if (type === 'youtube') {
            const match = url.match(youtubePattern);
            const embedUrl = match ? `https://www.youtube.com/embed/${match[1]}` : url;
            const iframe = document.createElement('iframe');
            iframe.src = embedUrl;
            iframe.title = altText || 'Media video';
            iframe.loading = 'lazy';
            iframe.frameBorder = '0';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.allowFullscreen = true;
            item.appendChild(iframe);
        } else {
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = url;
            item.appendChild(link);
        }

        return item;
    };

    const processDetailMedia = ({ detailSelector, bodySelector, slotSelector, containerClass, itemClass }) => {
        document.querySelectorAll(detailSelector).forEach(detail => {
            const body = detail.querySelector(bodySelector);
            if (!body) return;

            const mediaEntries = [];
            const summaryText = detail.querySelector('summary')?.textContent?.trim() || 'Media';

            if (detail.dataset.media) {
                detail.dataset.media
                    .split(',')
                    .map(item => item.trim())
                    .filter(Boolean)
                    .forEach((url, index) => {
                        mediaEntries.push({ url, index });
                    });
            }

            const slotNodes = body.querySelectorAll(slotSelector);
            slotNodes.forEach((slot, index) => {
                const url = slot.textContent.trim();
                if (!url) {
                    slot.remove();
                    return;
                }
                const explicitType = slot.dataset.embed || slot.dataset.type;
                const alt = slot.dataset.alt;
                mediaEntries.push({ url, type: explicitType, alt, index });
                slot.remove();
            });

            if (!mediaEntries.length) return;

            const altList = detail.dataset.mediaAlt ? detail.dataset.mediaAlt.split(',').map(text => text.trim()) : [];
            const mediaContainer = document.createElement('div');
            mediaContainer.className = containerClass;

            mediaEntries.forEach((entry, mediaIndex) => {
                const resolvedType = detectType(entry.url, entry.type);
                const altText = entry.alt || altList[mediaIndex] || summaryText;
                const element = buildMediaElement(resolvedType, entry.url, altText, { itemClass });
                if (element) {
                    mediaContainer.appendChild(element);
                }
            });

            if (mediaContainer.childElementCount) {
                body.prepend(mediaContainer);
            }
        });
    };

    processDetailMedia({
        detailSelector: '.tech-doc-card',
        bodySelector: '.tech-doc-body',
        slotSelector: '[data-embed], .tech-doc-media-slot',
        containerClass: 'tech-doc-media',
        itemClass: 'tech-doc-media-item'
    });
});
