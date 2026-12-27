import './bootstrap';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || `${window.location.origin}/api`).replace(/\/+$/, '');
const TOKEN_KEY = 'flipplay_token';
const USER_KEY = 'flipplay_user';
const root = document.querySelector('#app');

let token = localStorage.getItem(TOKEN_KEY);
let currentUser = readUser();
let mediaItems = [];

function readUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
        return null;
    }
}

function setSession(accessToken, user) {
    token = accessToken;
    currentUser = user;
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
    token = null;
    currentUser = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function redirectToLogin(message) {
    clearSession();
    const query = message ? `?message=${encodeURIComponent(message)}` : '';
    window.location.assign(`/login${query}`);
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (auth) {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        if (token && !storedToken) {
            redirectToLogin('Sesi berakhir. Silakan login kembali.');
            const error = new Error('Sesi berakhir. Silakan login kembali.');
            error.status = 401;
            throw error;
        }
        if (storedToken !== token) {
            token = storedToken;
            currentUser = readUser();
        }
    }
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    const options = { method, headers };
    if (body instanceof FormData) {
        options.body = body;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, options);
    } catch {
        throw new Error('Tidak dapat terhubung ke API. Periksa server dan konfigurasi URL API.');
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        if (response.status === 401 && auth && token) {
            redirectToLogin('Sesi berakhir atau token tidak valid. Silakan login kembali.');
        }
        const error = new Error(payload.message || `Permintaan gagal (${response.status}).`);
        error.status = response.status;
        error.fields = payload.errors || {};
        throw error;
    }

    return payload;
}

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    })[character]);
}

function setNotice(message, type = 'error') {
    const notice = document.querySelector('#notice');
    if (!notice) return;
    notice.textContent = message;
    notice.className = `notice ${type}`;
    notice.hidden = !message;
}

function formErrors(form, error) {
    form.querySelectorAll('[data-error-for]').forEach((node) => {
        node.textContent = '';
        node.hidden = true;
    });
    form.querySelectorAll('[aria-invalid="true"]').forEach((node) => node.removeAttribute('aria-invalid'));

    Object.entries(error.fields || {}).forEach(([field, messages]) => {
        const input = form.elements.namedItem(field);
        const node = form.querySelector(`[data-error-for="${field}"]`);
        if (input) input.setAttribute('aria-invalid', 'true');
        if (node) {
            node.textContent = messages[0];
            node.hidden = false;
        }
    });
}

function setBusy(form, busy, label = 'Memproses...') {
    const button = form.querySelector('[type="submit"]');
    if (!button) return;
    if (busy) {
        button.dataset.originalText = button.textContent;
        button.textContent = label;
    } else {
        button.textContent = button.dataset.originalText || button.textContent;
    }
    button.disabled = busy;
}

function renderShell(content) {
    const isCreator = currentUser?.role === 'creator';
    root.innerHTML = `
        <header class="topbar">
            <a class="brand" href="/">Flip<span>Play</span></a>
            <nav aria-label="Navigasi utama">
                <a href="/">Jelajahi</a>
                ${isCreator ? '<a href="/creator">Creator Studio</a>' : ''}
            </nav>
            <div class="account">
                ${currentUser
                    ? `<span class="user-label">${escapeHtml(currentUser.name)} <small>${escapeHtml(currentUser.role)}</small></span><button class="button button-quiet" id="logout-button">Keluar</button>`
                    : '<a class="button button-quiet" href="/login">Masuk</a><a class="button button-primary small" href="/register">Daftar</a>'}
            </div>
        </header>
        <main class="page">${content}</main>
        <footer class="footer">FlipPlay <span>•</span> Temukan cerita favoritmu.</footer>
    `;
    document.querySelector('#logout-button')?.addEventListener('click', logout);
}

function renderSessionError(message) {
    currentUser = null;
    renderShell(`
        <section class="session-error">
            <p class="eyebrow">SESI TIDAK DAPAT DIVERIFIKASI</p>
            <h1>Terjadi kendala saat memeriksa sesi.</h1>
            <div class="notice error">${escapeHtml(message)}</div>
            <div class="session-actions"><a class="button button-quiet" href="/login">Ke halaman login</a><button class="button button-primary" id="retry-session">Coba lagi</button></div>
        </section>
    `);
    document.querySelector('#retry-session').addEventListener('click', start);
}

function mediaCard(media, creatorView = false) {
    const image = media.thumbnail
        ? `<img src="${escapeHtml(media.thumbnail)}" alt="Cover ${escapeHtml(media.title)}" loading="lazy">`
        : `<div class="cover-placeholder"><span>${escapeHtml(media.type)}</span></div>`;

    return `
        <article class="media-card">
            <div class="cover">${image}</div>
            <div class="media-info">
                <div class="media-meta"><span>${escapeHtml(media.type)}</span><span>${escapeHtml(media.year)}</span></div>
                <h3>${escapeHtml(media.title)}</h3>
                <p>${escapeHtml(media.genre)}</p>
                ${creatorView ? `<button class="button button-danger delete-media" data-id="${media.id}">Hapus konten</button>` : ''}
            </div>
        </article>
    `;
}

function adjustCoverImages(container) {
    container.querySelectorAll('.cover img').forEach((image) => {
        const setAspect = () => {
            const cover = image.closest('.cover');
            if (cover && image.naturalWidth / image.naturalHeight > 1.3) {
                cover.classList.add('cover-wide');
                const backdrop = image.cloneNode();
                backdrop.className = 'cover-backdrop';
                backdrop.alt = '';
                backdrop.setAttribute('aria-hidden', 'true');
                image.classList.add('cover-foreground');
                cover.insertBefore(backdrop, image);
            }
        };

        if (image.complete) setAspect();
        else image.addEventListener('load', setAspect, { once: true });
    });
}

async function loadHome() {
    renderShell(`
        <section class="hero">
            <div class="hero-copy">
                <p class="eyebrow">CERITA UNTUK SETIAP SUASANA</p>
                <h1>Temukan dunia<br>favoritmu berikutnya.</h1>
                <p>Jelajahi koleksi film dan anime pilihan dari komunitas FlipPlay.</p>
                <a class="button button-primary" href="#catalog">Jelajahi koleksi <span aria-hidden="true">↓</span></a>
            </div>
            <div class="hero-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="art-center">F<span>P</span></div><i class="spark spark-one">✦</i><i class="spark spark-two">✦</i></div>
        </section>
        <section class="catalog" id="catalog">
            <div class="section-heading"><div><p class="eyebrow">PILIHAN HARI INI</p><h2>Jelajahi FlipPlay</h2></div><span id="catalog-count" class="catalog-count"></span></div>
            <div id="catalog-loading" class="loading"><span class="spinner"></span> Memuat koleksi...</div>
            <div id="catalog-error" class="notice error" hidden></div>
            <div id="media-grid" class="media-grid"></div>
        </section>
    `);

    try {
        const response = await request('/media', { auth: false });
        mediaItems = response.data || [];
        document.querySelector('#catalog-loading').hidden = true;
        document.querySelector('#catalog-count').textContent = `${mediaItems.length} judul`;
        const grid = document.querySelector('#media-grid');
        grid.innerHTML = mediaItems.length
            ? mediaItems.map((media) => mediaCard(media)).join('')
            : '<p class="empty-state">Belum ada konten. Silakan kembali lagi nanti.</p>';
        adjustCoverImages(grid);
    } catch (error) {
        document.querySelector('#catalog-loading').hidden = true;
        const node = document.querySelector('#catalog-error');
        node.textContent = error.message;
        node.hidden = false;
    }
}

function renderAuth(mode) {
    const register = mode === 'register';
    const message = new URLSearchParams(window.location.search).get('message');
    renderShell(`
        <section class="auth-layout">
            <div class="auth-aside"><p class="eyebrow">SELAMAT DATANG DI FLIPPLAY</p><h1>${register ? 'Mulai perjalanan ceritamu.' : 'Cerita favorit menunggumu.'}</h1><p>Masuk untuk menyimpan koleksi dan menikmati pengalaman FlipPlay.</p><div class="aside-mark">F<span>P</span></div></div>
            <div class="auth-card">
                <p class="eyebrow">${register ? 'BUAT AKUN BARU' : 'AKSES AKUN'}</p><h2>${register ? 'Daftar FlipPlay' : 'Selamat datang kembali'}</h2>
                <p class="auth-switch">${register ? 'Sudah punya akun? <a href="/login">Masuk</a>' : 'Belum punya akun? <a href="/register">Daftar</a>'}</p>
                <div id="notice" class="notice error" ${message ? '' : 'hidden'}>${escapeHtml(message || '')}</div>
                <form id="auth-form" novalidate>
                    ${register ? `<label>Nama<input name="name" autocomplete="name" required><small class="field-error" data-error-for="name" hidden></small></label>` : ''}
                    <label>Email<input name="email" type="email" autocomplete="email" required><small class="field-error" data-error-for="email" hidden></small></label>
                    <label>Password<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" required><small class="field-error" data-error-for="password" hidden></small></label>
                    ${register ? '<label>Konfirmasi password<input name="password_confirmation" type="password" autocomplete="new-password" required><small class="field-error" data-error-for="password_confirmation" hidden></small></label>' : ''}
                    <button class="button button-primary full-width" type="submit">${register ? 'Buat akun' : 'Masuk'}</button>
                </form>
            </div>
        </section>
    `);
    document.querySelector('#auth-form').addEventListener('submit', (event) => submitAuth(event, register));
}

async function submitAuth(event, register) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice('');
    formErrors(form, { fields: {} });
    setBusy(form, true, register ? 'Mendaftarkan...' : 'Memeriksa...');
    const body = Object.fromEntries(new FormData(form).entries());

    try {
        if (register) await request('/auth/register', { method: 'POST', body, auth: false });
        const response = await request('/auth/login', {
            method: 'POST',
            body: register ? { email: body.email, password: body.password } : body,
            auth: false,
        });
        setSession(response.access_token, response.user);
        window.location.assign(response.user.role === 'creator' ? '/creator' : '/');
    } catch (error) {
        formErrors(form, error);
        setNotice(error.message);
    } finally {
        setBusy(form, false);
    }
}

async function loadCreatorStudio() {
    if (!token || currentUser?.role !== 'creator') {
        redirectToLogin(token
            ? 'Creator Studio hanya dapat diakses oleh akun creator.'
            : 'Silakan login untuk membuka Creator Studio.');
        return;
    }

    try {
        const response = await request('/auth/me');
        currentUser = response.user;
        localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
        if (currentUser.role !== 'creator') {
            redirectToLogin('Creator Studio hanya dapat diakses oleh akun creator.');
            return;
        }
    } catch (error) {
        if (error.status === 401) return;
        if (error.status === 403) {
            redirectToLogin('Akses ditolak (403). Silakan login dengan akun creator.');
            return;
        }
        renderSessionError(`Gagal memeriksa sesi: ${error.message}`);
        return;
    }

    renderShell(`
        <section class="studio-heading"><div><p class="eyebrow">RUANG KREATOR</p><h1>Creator Studio</h1><p>Kelola koleksi FlipPlay dan tambahkan cerita baru.</p></div><a class="button button-quiet" href="/">← Kembali ke katalog</a></section>
        <div id="notice" class="notice error" hidden></div>
        <section class="studio-layout">
            <form id="create-media-form" class="studio-form" novalidate>
                <p class="eyebrow">KONTEN BARU</p><h2>Tambah ke katalog</h2>
                <label>Judul<input name="title" maxlength="255" required><small class="field-error" data-error-for="title" hidden></small></label>
                <div class="form-row">
                    <label>Jenis<select name="type" required><option value="">Pilih jenis</option><option>Anime</option><option>Film</option></select><small class="field-error" data-error-for="type" hidden></small></label>
                    <label>Tahun<input name="year" type="number" min="1900" max="${new Date().getFullYear()}" required><small class="field-error" data-error-for="year" hidden></small></label>
                </div>
                <label>Genre<input name="genre" maxlength="100" required><small class="field-error" data-error-for="genre" hidden></small></label>
                <label>Cover / gambar <span class="optional">(opsional, maks. 2 MB)</span><input name="thumbnail" type="file" accept="image/jpeg,image/png,image/webp"><small class="field-error" data-error-for="thumbnail" hidden></small></label>
                <p class="form-caption">Format: JPG, PNG, atau WebP. File dikirim menggunakan FormData.</p>
                <button class="button button-primary full-width" type="submit">Terbitkan konten</button>
            </form>
            <section class="studio-content"><div class="section-heading"><div><p class="eyebrow">KATALOG</p><h2>Konten saat ini</h2></div><span class="catalog-count" id="studio-count"></span></div><div id="studio-loading" class="loading"><span class="spinner"></span> Memuat katalog...</div><div id="studio-grid" class="studio-grid"></div></section>
        </section>
    `);

    document.querySelector('#create-media-form').addEventListener('submit', createMedia);
    await refreshStudioMedia();
}

async function refreshStudioMedia() {
    const loading = document.querySelector('#studio-loading');
    loading.hidden = false;
    try {
        const response = await request('/media', { auth: false });
        mediaItems = response.data || [];
        document.querySelector('#studio-count').textContent = `${mediaItems.length} judul`;
        const grid = document.querySelector('#studio-grid');
        grid.innerHTML = mediaItems.length
            ? mediaItems.map((media) => mediaCard(media, true)).join('')
            : '<p class="empty-state">Belum ada konten.</p>';
        adjustCoverImages(grid);
        document.querySelectorAll('.delete-media').forEach((button) => {
            button.addEventListener('click', () => deleteMedia(button.dataset.id));
        });
    } catch (error) {
        setNotice(error.message);
    } finally {
        loading.hidden = true;
    }
}

async function createMedia(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setNotice('');
    formErrors(form, { fields: {} });
    const formData = new FormData(form);
    if (!formData.get('thumbnail')?.size) formData.delete('thumbnail');
    setBusy(form, true, 'Menerbitkan...');
    try {
        const response = await request('/creator/media', { method: 'POST', body: formData });
        form.reset();
        setNotice(`Konten "${response.data?.title || 'baru'}" berhasil diterbitkan.`, 'success');
        await refreshStudioMedia();
    } catch (error) {
        formErrors(form, error);
        setNotice(error.message);
    } finally {
        setBusy(form, false);
    }
}

async function deleteMedia(id) {
    const media = mediaItems.find((item) => String(item.id) === String(id));
    if (!media || !window.confirm(`Hapus "${media.title}" dari katalog?`)) return;
    const button = Array.from(document.querySelectorAll('.delete-media'))
        .find((item) => item.dataset.id === String(id));
    if (button) {
        button.disabled = true;
        button.textContent = 'Menghapus...';
    }
    setNotice('');
    try {
        await request(`/creator/media/${encodeURIComponent(id)}`, { method: 'DELETE' });
        setNotice(`Konten "${media.title}" berhasil dihapus.`, 'success');
        await refreshStudioMedia();
    } catch (error) {
        setNotice(error.status === 403 ? 'Akses ditolak (403). Hanya creator yang dapat menghapus konten.' : error.message);
    } finally {
        if (button?.isConnected) {
            button.disabled = false;
            button.textContent = 'Hapus konten';
        }
    }
}

async function logout() {
    let sessionExpired = false;
    let logoutError = null;
    const button = document.querySelector('#logout-button');
    if (button) {
        button.disabled = true;
        button.textContent = 'Keluar...';
    }
    try {
        if (token) await request('/auth/logout', { method: 'POST' });
    } catch (error) {
        sessionExpired = error.status === 401;
        if (!sessionExpired) logoutError = error.message;
    } finally {
        clearSession();
        if (!sessionExpired) {
            const message = logoutError
                ? `Sesi lokal dihapus, tetapi server gagal memproses logout: ${logoutError}`
                : '';
            window.location.assign(message ? `/login?message=${encodeURIComponent(message)}` : '/');
        }
    }
}

async function start() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (token) {
        try {
            const response = await request('/auth/me');
            currentUser = response.user;
            localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
        } catch (error) {
            if (error.status === 401) return;
            if (error.status === 403) {
                redirectToLogin('Akses ditolak (403). Silakan login kembali.');
                return;
            }
            return renderSessionError(`Gagal memeriksa sesi: ${error.message}`);
        }
    }

    if (path === '/creator') return loadCreatorStudio();
    if (path === '/login') return renderAuth('login');
    if (path === '/register') return renderAuth('register');
    return loadHome();
}

start();
