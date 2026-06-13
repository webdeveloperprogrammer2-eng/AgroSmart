const API_URL = 'http://localhost:8000/jobs';

document.addEventListener('DOMContentLoaded', () => {
    // Парда (Drawer)
    const drawer = document.getElementById('rightDrawer');
    const overlay = document.getElementById('drawerOverlay');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');

    if (hamburgerBtn) {
        hamburgerBtn.addEventListener('click', () => {
            drawer.classList.add('active');
            overlay.classList.add('active');
        });
    }
    const closeDrawer = () => {
        drawer.classList.remove('active');
        overlay.classList.remove('active');
    };
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);

    // Функсияҳои умумии модалҳо
    function openModal(modal) {
        modal.showModal();
        setTimeout(() => modal.classList.add('modal-visible'), 10);
    }
    function closeModal(modal) {
        modal.classList.remove('modal-visible');
        setTimeout(() => modal.close(), 300);
    }

    // 1. ЭҶОДИ ДАРХОСТИ НАВ ВА САБТ ДАР СЕРВЕР
    const requestModal = document.getElementById('requestModal');
    const createRequestBtn = document.getElementById('createRequestBtn');
    const requestForm = document.getElementById('requestForm');

    if (createRequestBtn) {
        createRequestBtn.addEventListener('click', () => {
            const storedUser = localStorage.getItem("agroUser");
            if (!storedUser) {
                showRegRedirectModal();
                return;
            }
            openModal(requestModal);
        });
    }

    document.getElementById('closeRequestModalX').addEventListener('click', () => closeModal(requestModal));
    document.getElementById('closeRequestModalBtn').addEventListener('click', () => closeModal(requestModal));

    if (requestForm) {
        requestForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const storedUser = localStorage.getItem("agroUser");
            if (!storedUser) return;
            const userData = JSON.parse(storedUser);

            // Маълумоти пинҳонии эҷодкор (соҳиби запрос)
            const creatorName = userData.userName || userData.name || "Корбар";
            const creatorPhone = userData.userPhone || userData.phone || "";

            const newRequest = {
                companyName: document.getElementById('reqCompany').value,
                productName: document.getElementById('reqProduct').value,
                volume: document.getElementById('reqVolume').value,
                description: document.getElementById('reqDesc').value,
                creatorName: creatorName,    // Барои тафтиши соҳиби корт
                creatorPhone: creatorPhone,  // Барои тафтиши соҳиби корт
                createdAt: new Date().toISOString()
            };

            try {
                await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newRequest)
                });
                alert('Дархости ширкат бо муваффақият илова шуд!');
                requestForm.reset();
                closeModal(requestModal);
                loadRequestsFromServer();
            } catch (error) {
                alert('Хатогӣ ҳангоми пайвастшавӣ ба сервер!');
            }
        });
    }

    // 2. БОР КАРДАНИ ДАРХОСТҲО ВА МАНТИҚИ ҲО В Е Р (1.5 СОНИЯ ТАФТИШ)
    async function loadRequestsFromServer() {
        const cardsGrid = document.querySelector('.cards-grid');
        if (!cardsGrid) return;

        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            cardsGrid.innerHTML = '';

            if (data.length === 0) {
                cardsGrid.innerHTML = '<div class="empty-text" style="grid-column: 1/-1; text-align: center; color: #64748b; padding: 40px;">Ҳоло ягон дархост мавҷуд нест.</div>';
                return;
            }

            data.forEach(req => {
                const card = document.createElement('div');
                card.className = 'display-card card-border-blue';
                card.style.position = 'relative';

                // Сабт кардани маълумоти соҳиби запрос дар худи элемент барои тафтиши ҳовер
                card.setAttribute('data-creator-name', req.creatorName || '');
                card.setAttribute('data-creator-phone', req.creatorPhone || '');
                card.setAttribute('data-id', req.id);

                card.innerHTML = `
                    <div class="user-icon-avatar">🏢</div>
                    <div class="display-card-body">
                        <span class="card-tag tag-blue">Ҷустуҷӯи Маҳсулот</span>
                        <h4>${req.companyName}</h4>
                        <p class="card-desc"><strong>Маҳсулот:</strong> ${req.productName}<br>${req.description}</p>
                        <div class="card-footer-info">
                            <div>
                                <span class="card-price price-blue">${req.volume}</span>
                                <div class="card-count">Ҳаҷми лозима</div>
                            </div>
                            <button class="btn-accept-order" 
                                    data-buyer="${req.companyName}" 
                                    data-phone="${req.creatorPhone}"
                                    data-product="${req.productName}" 
                                    data-volume="${req.volume}">
                                📞 Тамос
                            </button>
                        </div>
                        <div class="manage-box" id="manage-box-${req.id}"></div>
                    </div>
                `;
                cardsGrid.appendChild(card);
            });

            initAcceptButtons();
            initHoverCheck(); // Ба кор андохтани мантиқи сканкунии Сичқонча

        } catch (error) {
            cardsGrid.innerHTML = '<div class="empty-text" style="grid-column: 1/-1; text-align: center; color: #ef4444; padding: 40px;">Хатогӣ ҳангоми боркунии маълумот!</div>';
        }
    }

    // МАНТИҚИ ТАФТИШИ ҲОВЕРИ СИЧҚОНЧА (1.5 СОНИЯ)
    function initHoverCheck() {
        document.querySelectorAll('.display-card').forEach(card => {
            let hoverTimer;

            card.addEventListener('mouseenter', () => {
                const storedUser = localStorage.getItem("agroUser");
                if (!storedUser) return;

                const userData = JSON.parse(storedUser);
                const currentName = userData.userName || userData.name || "";
                const currentPhone = userData.userPhone || userData.phone || "";

                const creatorName = card.getAttribute('data-creator-name');
                const creatorPhone = card.getAttribute('data-creator-phone');
                const id = card.getAttribute('data-id');
                const manageBox = document.getElementById(`manage-box-${id}`);

                // Агар аллакай тугмаҳо сохта шуда бошанд, таймерро намемонем
                if (manageBox.innerHTML !== "") return;

                // Сканкунии 1.5 сония (1500 миллисония)
                hoverTimer = setTimeout(() => {
                    if (currentName === creatorName && currentPhone === creatorPhone) {
                        manageBox.innerHTML = `
                            <div class="card-manage-actions">
                                <button class="btn-card-edit" data-id="${id}">✏️ Таҳрир</button>
                                <button class="btn-card-delete" data-id="${id}">❌ Нест кардан</button>
                            </div>
                        `;
                        // Пайваст кардани Клик ба тугмаҳои нав
                        initManageButtons(card, id);
                    }
                }, 1500);
            });

            // Агар сичқончаро аз болои корт дур кунад - таймер бекор мешавад
            card.addEventListener('mouseleave', () => {
                clearTimeout(hoverTimer);
            });
        });
    }

    // ТАҲРИР ВА НЕСТ КАРДАН АЗ ДАРУНИ КОРТ
    let currentEditId = null;
    const editModal = document.getElementById('editRequestModal');

    function initManageButtons(card, id) {
        card.querySelector('.btn-card-delete').addEventListener('click', async () => {
            if (confirm('Оё дар ҳақиқат ин дархостро нест кардан мехоҳед?')) {
                try {
                    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                    alert('Дархост нест карда шуд!');
                    loadRequestsFromServer();
                } catch (e) { alert('Хатогӣ ҳангоми несткунӣ!'); }
            }
        });

        card.querySelector('.btn-card-edit').addEventListener('click', async () => {
            currentEditId = id;
            try {
                const res = await fetch(`${API_URL}/${id}`);
                const req = await res.json();

                document.getElementById('editReqCompany').value = req.companyName;
                document.getElementById('editReqProduct').value = req.productName;
                document.getElementById('editReqVolume').value = req.volume;
                document.getElementById('editReqDesc').value = req.description;

                openModal(editModal);
            } catch (e) { alert('Маълумот ёфт нашуд!'); }
        });
    }

    // Бастани модали таҳрир
    document.getElementById('closeEditX').addEventListener('click', () => closeModal(editModal));
    document.getElementById('closeEditBtn').addEventListener('click', () => closeModal(editModal));

    document.getElementById('editRequestForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentEditId) return;

        const updatedData = {
            companyName: document.getElementById('editReqCompany').value,
            productName: document.getElementById('editReqProduct').value,
            volume: document.getElementById('editReqVolume').value,
            description: document.getElementById('editReqDesc').value
        };

        try {
            await fetch(`${API_URL}/${currentEditId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });
            alert('Дархост бо муваффақият навсозӣ шуд!');
            closeModal(editModal);
            loadRequestsFromServer();
        } catch (e) { alert('Хатогӣ ҳангоми навсозии сервер!'); }
    });

    // 3. ТАФТИШИ ТУГМАИ ТАМОС (ЛОАДЕРИ ОМОДАШУДА ВА ДУРУСТ КАРДАШУДА)
    const loadingOverlay = document.getElementById('loadingOverlay');
    const acceptOrderModal = document.getElementById('acceptOrderModal');
    const regRedirectModal = document.getElementById('regRedirectModal');

    function initAcceptButtons() {
        document.querySelectorAll('.btn-accept-order').forEach(button => {
            button.addEventListener('click', () => {
                // Пурра нишон додани лоадер дар экран
                if (loadingOverlay) loadingOverlay.classList.add('active');

                setTimeout(() => {
                    if (loadingOverlay) loadingOverlay.classList.remove('active');

                    const storedUser = localStorage.getItem("agroUser");

                    if (!storedUser) {
                        showRegRedirectModal();
                    } else {
                        const buyer = button.getAttribute('data-buyer');
                        const phone = button.getAttribute('data-phone');
                        const product = button.getAttribute('data-product');
                        const volume = button.getAttribute('data-volume');

                        document.getElementById('buyerName').value = buyer;
                        document.getElementById('buyerPhone').value = phone || "Пинҳонӣ";
                        document.getElementById('requestedProduct').value = `${product} (${volume})`;

                        document.getElementById('hasProductCheckbox').checked = false;
                        document.getElementById('priceSection').style.display = 'none';

                        openModal(acceptOrderModal);
                    }
                }, 3000); // 3 сония мунтазир шудан
            });
        });
    }

    function showRegRedirectModal() {
        openModal(regRedirectModal);
        document.getElementById('goToRegBtn').onclick = () => {
            closeModal(regRedirectModal);
            localStorage.setItem("triggerRegistrationModal", "true");
            window.location.href = "/Menu/index.html";
        };
    }

    // ДИНАМИКАИ ЧЕКБОКС
    const hasProductCheckbox = document.getElementById('hasProductCheckbox');
    const priceSection = document.getElementById('priceSection');
    if (hasProductCheckbox && priceSection) {
        hasProductCheckbox.addEventListener('change', () => {
            priceSection.style.display = hasProductCheckbox.checked ? 'flex' : 'none';
            document.getElementById('productPrice').some = hasProductCheckbox.checked ? 'required' : '';
        });
    }

    document.getElementById('closeAcceptModalX').addEventListener('click', () => closeModal(acceptOrderModal));
    document.getElementById('closeAcceptModalBtn').addEventListener('click', () => closeModal(acceptOrderModal));

    document.getElementById('acceptForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Шартнома фиристода шуд!');
        closeModal(acceptOrderModal);
    });

    loadRequestsFromServer();
});