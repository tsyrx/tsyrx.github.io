document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. DOM Elements ---
    const helpBtn = document.getElementById('help-btn');
    const helpPanel = document.getElementById('help-panel');
    const homeBtn = document.getElementById('home-btn');

    helpBtn.addEventListener('click', () => {
        helpPanel.classList.toggle('hidden');
    });

    // --- 2. GUI DIRECTORY & POST LOGIC ---
    const navLinks = document.querySelectorAll('.nav-link');
    const articles = document.querySelectorAll('article.cli-file');
    const postLinks = document.querySelectorAll('.post-link');
    
    // GUI Prompt Elements
    const guiColon = document.getElementById('gui-colon');
    const guiPath = document.getElementById('gui-path');
    const guiCmd = document.getElementById('gui-cmd');

    // GUI Nav Elements
    const guiNav = document.getElementById('gui-nav');
    const guiBackNav = document.getElementById('gui-back-nav');
    const guiBackBtn = document.getElementById('gui-back-btn');

    // 1. Directory Clicks (The 'ls' state)
    const whoamiContent = document.getElementById('whoami-content');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            vimIndex = -1;
            articles.forEach(a => a.classList.remove('open'));

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Hide the landing page text once a directory is clicked
            if (whoamiContent) {
                whoamiContent.style.display = 'none';
            }

            const filter = link.getAttribute('data-filter');

            // Update the GUI Prompt back to 'ls'
            guiColon.textContent = ' ::';
            guiPath.textContent = filter === 'all' ? '/' : `/${filter}`;
            guiCmd.textContent = 'ls';

            // Filter and show articles
            articles.forEach(article => {
                if (filter === 'all' || article.getAttribute('data-dir') === filter) {
                    article.style.display = 'block';
                } else {
                    article.style.display = 'none';
                }
            });
        });
    });
    
    // --- HOME BUTTON LOGIC ---
    homeBtn.addEventListener('click', () => {
        // 1. Clear VIM selection
        vimIndex = -1;
        articles.forEach(a => a.classList.remove('open'));

        // 2. Remove 'active' highlight from all directory tabs
        navLinks.forEach(l => l.classList.remove('active'));

        // 3. Reset the GUI prompt to the whoami state
        guiColon.textContent = ' ::';
        guiPath.textContent = '~';
        guiCmd.textContent = 'whoami';

        // 4. Ensure standard nav is visible
        guiBackNav.classList.add('hidden');
        guiNav.classList.remove('hidden');

        // 5. Show whoami text, hide all articles
        if (whoamiContent) {
            whoamiContent.style.display = 'block';
        }
        articles.forEach(a => a.style.display = 'none');
    });

    // 2. Article Clicks (The 'less' state)
    postLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            const article = link.closest('article');
            const dir = article.getAttribute('data-dir');
            const fileName = article.getAttribute('data-filename');

            // Hide standard nav, show 'q' button
            guiNav.classList.add('hidden');
            guiBackNav.classList.remove('hidden');

            // Update the GUI Prompt
            guiColon.textContent = ' ::';
            guiPath.textContent = `/${dir || ''}`;
            guiCmd.textContent = `less ${fileName}`;

            // Hide all other articles
            // Find your existing articles.forEach block inside postLinks and update it to this:
            articles.forEach(a => {
                if (a === article) {
                    a.style.display = 'block';
                    a.classList.add('open'); // <-- This reveals the full body
                } else {
                    a.style.display = 'none';
                    a.classList.remove('open');
                }
            });
        });
    });

    // 3. Back Button Click (Restores 'ls' state)
    guiBackBtn.addEventListener('click', (e) => {
        e.preventDefault();

        guiBackNav.classList.add('hidden');
        guiNav.classList.remove('hidden');

        const activeNav = document.querySelector('.nav-link.active');
        articles.forEach(a => a.classList.remove('open'));
        if (activeNav) activeNav.click();
    });

    // --- VIM MOTIONS LOGIC ---
    let vimIndex = -1; 

    function updateVimFocus(visibleArticles) {
        visibleArticles.forEach((article, index) => {
            if (index === vimIndex) {
                article.classList.add('vim-focus');
                article.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                article.classList.remove('vim-focus');
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        // Prevent interfering with browser shortcuts
        if (e.ctrlKey || e.altKey || e.metaKey) return;

        const visibleArticles = Array.from(articles).filter(a => a.style.display !== 'none');

        if (['j', 'k', ' '].includes(e.key)) e.preventDefault();

        switch (e.key) {
            case 'j':
                if (guiBackNav.classList.contains('hidden') && helpPanel.classList.contains('hidden')) { 
                    vimIndex = Math.min(vimIndex + 1, visibleArticles.length - 1);
                    updateVimFocus(visibleArticles);
                }
                break;

            case 'k':
                if (guiBackNav.classList.contains('hidden') && helpPanel.classList.contains('hidden')) {
                    vimIndex = Math.max(vimIndex - 1, 0);
                    updateVimFocus(visibleArticles);
                }
                break;

            case 'l':
            case 'Enter':
                if (vimIndex >= 0 && visibleArticles[vimIndex] && helpPanel.classList.contains('hidden')) {
                    const link = visibleArticles[vimIndex].querySelector('.post-link');
                    if (link) link.click();
                }
                break;

                case 'q':
            case 'Backspace':
                if (!helpPanel.classList.contains('hidden')) {
                    helpPanel.classList.add('hidden'); 
                } else if (!guiBackNav.classList.contains('hidden')) {
                    guiBackBtn.click(); 
                    updateVimFocus(visibleArticles); 
                } else if (whoamiContent && whoamiContent.style.display === 'none') {
                    homeBtn.click();
                }
                break;

            case 'h':
                e.preventDefault();
                helpPanel.classList.toggle('hidden');
                break;

            case 'H':
                if (guiBackNav.classList.contains('hidden') && helpPanel.classList.contains('hidden')) {
                    let activeIndex = Array.from(navLinks).findIndex(l => l.classList.contains('active'));
                    let prevIndex = (activeIndex - 1 + navLinks.length) % navLinks.length;
                    navLinks[prevIndex].click();
                }
                break;

            case 'L':
                if (guiBackNav.classList.contains('hidden') && helpPanel.classList.contains('hidden')) {
                    let activeIndex = Array.from(navLinks).findIndex(l => l.classList.contains('active'));
                    let nextIndex = (activeIndex + 1) % navLinks.length;
                    navLinks[nextIndex].click();
                }
                break;

            case 'Escape':
                helpPanel.classList.add('hidden');
                vimIndex = -1;
                updateVimFocus(visibleArticles);
                break;
        }
    });
});
