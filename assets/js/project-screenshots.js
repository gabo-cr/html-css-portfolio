// Real image links remain usable when JavaScript or native dialogs are unavailable.
const screenshotDialog = document.getElementById('project-screenshot');

if (screenshotDialog && typeof screenshotDialog.showModal === 'function') {
    const image = new Image();
    image.className = 'project-screenshot-image';
    image.decoding = 'async';
    const title = screenshotDialog.querySelector('#project-screenshot-title');
    const closeButton = screenshotDialog.querySelector('.project-screenshot-close');
    let opener = null;
    let startedOutsideImage = false;

    for (const link of document.querySelectorAll('[data-project-screenshot]')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-controls', screenshotDialog.id);
        link.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            opener = link;
            title.textContent = link.closest('article').querySelector('.project-title').textContent;
            image.alt = link.dataset.imageAlt;
            image.width = Number(link.dataset.imageWidth);
            image.height = Number(link.dataset.imageHeight);
            image.src = link.href;
            screenshotDialog.append(image);
            startedOutsideImage = false;
            screenshotDialog.showModal();
            document.documentElement.classList.add('project-screenshot-open');
            closeButton.focus({ preventScroll: true });
        });
    }

    closeButton.addEventListener('click', () => screenshotDialog.close());

    const insideImage = event => {
        const rect = image.getBoundingClientRect();
        return event.clientX >= rect.left && event.clientX <= rect.right
            && event.clientY >= rect.top && event.clientY <= rect.bottom;
    };
    screenshotDialog.addEventListener('pointerdown', event => {
        startedOutsideImage = !insideImage(event);
    });
    screenshotDialog.addEventListener('click', event => {
        if (startedOutsideImage && !insideImage(event) && !closeButton.contains(event.target)) {
            screenshotDialog.close();
        }
    });

    // showModal provides native focus containment, page inertness and Escape handling.
    screenshotDialog.addEventListener('close', () => {
        document.documentElement.classList.remove('project-screenshot-open');
        opener?.focus({ preventScroll: true });
        opener = null;
    });
}
