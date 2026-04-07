const videoSources = [
    'video/-425148686832983381.MP4',
    'video/-1381854028232193089.MP4',
    'video/-2466797579047759691.MP4',
    'video/-2635594312504430960.MP4',
    'video/-6974447037748169156.MP4',
    'video/3698940505591559678.MP4',
    'video/3746059563046546718.MP4',
    'video/6702137189532704568.MP4',
    'video/6737137111559968548.MP4',
    'video/7578542087815133230.MP4',
    'video/7870372071727092435.MP4'
];

const feedContainer = document.getElementById('feed-container');
let currentIndex = 0;

const playObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const video = entry.target.querySelector('video');
        
        if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true'); 
            if (video) {
                video.play().catch(() => {
                    console.log("Автоплей заблокирован браузером");
                });
            }
        } else {
            entry.target.setAttribute('data-visible', 'false');
            if (video) {
                if (!video.paused) video.pause();
                video.currentTime = 0;
            }
        }
    });
}, { root: feedContainer, threshold: 0.6 });

const renderObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const wrapper = entry.target;
        const src = wrapper.dataset.src;

        if (entry.isIntersecting) {
            if (!wrapper.querySelector('video')) {
                const video = document.createElement('video');
                video.src = src;
                video.loop = true;
                video.playsInline = true;
                video.muted = true;
                video.preload = 'auto'; 

                wrapper.insertBefore(video, wrapper.firstChild);
                video.addEventListener('canplay', () => {
                    if (wrapper.getAttribute('data-visible') === 'true') {
                        video.play().catch(() => {
                            console.log("Автоплей заблокирован браузером");
                        });
                    }
                }, { once: true });
            }
        } else {
            const video = wrapper.querySelector('video');
            if (video) {
                video.remove();
            }
        }
    });
}, {
    root: feedContainer,
    threshold: 0.1
});

const infiniteObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            infiniteObserver.unobserve(entry.target);
            loadMore(2);
        }
    });
}, {
    root: feedContainer,
    rootMargin: '100% 0px',
    threshold: 0
});

function createWrapper(src) {
    const wrapper = document.createElement('div');
    wrapper.className = 'video-wrapper';
    wrapper.dataset.src = src;
    
    return wrapper;
}

function loadMore(count) {
    let lastWrapper;
    
    for (let i = 0; i < count; i++) {
        const src = videoSources[currentIndex % videoSources.length];
        const wrapper = createWrapper(src);
        
        feedContainer.appendChild(wrapper);
        
        playObserver.observe(wrapper);
        renderObserver.observe(wrapper);
        
        lastWrapper = wrapper;
        currentIndex++;
    }
    
    if (lastWrapper) {
        infiniteObserver.observe(lastWrapper);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadMore(2);
});