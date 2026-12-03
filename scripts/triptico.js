        const stage = document.getElementById('notebookStage');
        const pages = Array.from(document.querySelectorAll('.notebook-page'));
        const dots = Array.from(document.querySelectorAll('.dot'));
        const indicator = document.getElementById('pageIndicator');

        let currentIndex = 0;
        let touchStartX = 0;
        let touchStartY = 0;
        let isSwiping = false;

        function updatePages(resetScroll = true) {
            pages.forEach((page, index) => {
                page.classList.remove('active', 'flipped', 'upcoming');
                page.style.zIndex = pages.length - Math.abs(index - currentIndex);

                if (index < currentIndex) {
                    page.classList.add('flipped');
                } else if (index === currentIndex) {
                    page.classList.add('active');
                    page.style.zIndex = 10;
                    if (resetScroll) {
                        const scroller = page.querySelector('.page-scroll');
                        if (scroller) scroller.scrollTop = 0;
                    }
                } else {
                    page.classList.add('upcoming');
                }
            });

            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });

            indicator.textContent = `Página ${currentIndex + 1} de ${pages.length}`;
        }

        function goNext() {
            if (currentIndex < pages.length - 1) {
                currentIndex++;
                updatePages(true);
            }
        }

        function goPrev() {
            if (currentIndex > 0) {
                currentIndex--;
                updatePages(true);
            }
        }

        stage.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            isSwiping = true;
        }, { passive: true });

        stage.addEventListener('touchend', (e) => {
            if (!isSwiping || e.changedTouches.length !== 1) return;
            isSwiping = false;

            const deltaX = e.changedTouches[0].clientX - touchStartX;
            const deltaY = e.changedTouches[0].clientY - touchStartY;

            if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
                if (deltaX < 0) {
                    goNext();
                } else {
                    goPrev();
                }
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') goNext();
            if (e.key === 'ArrowLeft') goPrev();
        });

        updatePages(false);
		
		const finishBtn = document.getElementById('finishBtn');
		const videoOverlay = document.getElementById('videoOverlay');
		const closingVideo = document.getElementById('closingVideo');
		const closeVideoBtn = document.getElementById('closeVideoBtn');
		
		async function openFullscreenVideo() {
				if (!videoOverlay || !closingVideo) return;
				videoOverlay.classList.add('active');
				videoOverlay.setAttribute('aria-hidden', 'false');
				closingVideo.currentTime = 0;
				
				try {
						if (videoOverlay.requestFullscreen) {
								await videoOverlay.requestFullscreen();
						} else if (closingVideo.webkitEnterFullscreen) {
								closingVideo.webkitEnterFullscreen();
						}
				} catch (err) {}

				try {
					await closingVideo.play();
				} catch (err) {}
		}
		
		async function closeFullscreenVideo() {
				if (!videoOverlay || !closingVideo) return;
				closingVideo.pause();
				videoOverlay.classList.remove('active');
				videoOverlay.setAttribute('aria-hidden', 'true');

				try {
						if (document.fullscreenElement && document.exitFullscreen) {
								await document.exitFullscreen();
						}
				} catch (err) {}
		}
		
		async function handleVideoEnded() {
				if (!videoOverlay || !closingVideo) return;
				
				closingVideo.pause();
				videoOverlay.classList.remove('active');
				videoOverlay.setAttribute('aria-hidden', 'true');

				try {
						if (document.fullscreenElement && document.exitFullscreen) {
								await document.exitFullscreen();
						}
				} catch (err) {}

				window.location.href = 'index.html';
		}

		if (finishBtn && closeVideoBtn && closingVideo) {
				finishBtn.addEventListener('click', openFullscreenVideo);
				closeVideoBtn.addEventListener('click', closeFullscreenVideo);
				closingVideo.addEventListener('ended', handleVideoEnded);
		}