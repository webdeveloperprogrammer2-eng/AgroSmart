const API_URL = 'https://69de7969d6de26e11927f9be.mockapi.io/AgroSmart';
const LAND_API_URL = 'https://69de7969d6de26e11927f9be.mockapi.io/Server';

document.addEventListener("DOMContentLoaded", () => {
    const storedUser = localStorage.getItem("agroUser");
    if (!storedUser) {
        alert("Лутфан, аввал регистратсия кунед!");
        window.location.href = "/index.html";
        return;
    }

    let userData = JSON.parse(storedUser);
    let currentEditId = null;
    let currentDeleteId = null;
    let currentLandEditId = null;
    let currentLandDeleteId = null;

    // Нишон додани маълумоти профил дар Drawer ва Navbar
    const nameDisplay = document.getElementById("profileName");
    const phoneDisplay = document.getElementById("profilePhone");
    const avatarDisplay = document.getElementById("avatarLetter");
    const navAvatarDisplay = document.getElementById("navAvatarLetter");

    let finalName = userData.userName || userData.name || "Деҳқон";
    let finalPhone = userData.userPhone || userData.phone || "+992 ...";

    if (nameDisplay) nameDisplay.innerText = finalName;
    if (phoneDisplay) phoneDisplay.innerText = "📱 " + finalPhone;
    if (finalName) {
        let letter = finalName.charAt(0).toUpperCase();
        if (avatarDisplay) avatarDisplay.innerText = letter;
        if (navAvatarDisplay) navAvatarDisplay.innerText = letter;
    }

    // Идоракунии राइट Дровер (Right Drawer Open/Close)
    const openMenuBtn = document.getElementById("openMenuBtn");
    const closeMenuBtn = document.getElementById("closeMenuBtn");
    const profileSidebar = document.getElementById("profileSidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (openMenuBtn && profileSidebar && sidebarOverlay) {
        openMenuBtn.onclick = () => {
            profileSidebar.classList.add("active");
            sidebarOverlay.classList.add("active");
        };
    }

    const closeDrawer = () => {
        if (profileSidebar) profileSidebar.classList.remove("active");
        if (sidebarOverlay) sidebarOverlay.classList.remove("active");
    };

    if (closeMenuBtn) closeMenuBtn.onclick = closeDrawer;
    if (sidebarOverlay) sidebarOverlay.onclick = closeDrawer;

    // Селекторҳои Модалкаҳо ва Формаҳо
    const AddModal = document.querySelector('.AddModal');
    const EditModal = document.querySelector('.EditModal');
    const DeleteModal = document.querySelector('.DeleteModal');
    const addForm = document.querySelector('.addForm');
    const editForm = document.querySelector('.editForm');

    const LandModal = document.querySelector('.LandModal');
    const EditLandModal = document.querySelector('.EditLandModal');
    const DeleteLandModal = document.querySelector('.DeleteLandModal');
    const landForm = document.querySelector('.landForm');
    const editLandForm = document.querySelector('.editLandForm');

    // Функцияҳои умумӣ барои кушодану пӯшидани зебои модалҳо бо аниматсия
    function openModal(modal) {
        if (!modal) return;
        modal.showModal();
        setTimeout(() => modal.classList.add('modal-visible'), 10);
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('modal-visible');
        setTimeout(() => modal.close(), 500); // Барои анҷоми аниматсияи 0.5s
    }

    // --- НАМОИШИ МАҲСУЛОТҲО ---
    async function showMyProducts() {
        const container = document.getElementById("myProductsContainer");
        if (!container) return;
        try {
            let res = await fetch(API_URL);
            let allData = await res.json();

            let myProducts = allData.filter(item => String(item.userId) === String(userData.id));
            userData.myProducts = myProducts;
            localStorage.setItem("agroUser", JSON.stringify(userData));

            const prodCountEl = document.getElementById("prodCount");
            if (prodCountEl) prodCountEl.innerText = myProducts.length;

            if (myProducts.length === 0) {
                container.innerHTML = `<p class="empty-text">Шумо ҳоло ҳеҷ маҳсулот илова накардаед.</p>`;
                return;
            }

            container.innerHTML = "";
            myProducts.forEach((prod) => {
                let item = document.createElement("div");
                item.className = "display-card card-border-green";
                item.innerHTML = `
                    <img src="${prod.img || 'https://via.placeholder.com/300x160?text=Mahsulot'}" alt="product">
                    <div class="display-card-body">
                        <span class="card-tag tag-green">${prod.category || 'Мева'}</span>
                        <h4>${prod.name}</h4>
                        <p class="card-location">📍 ${prod.city || 'Душанбе'}</p>
                        <p class="card-desc">${prod.description || 'Тавсиф мавҷуд нест.'}</p>
                        <div class="card-footer-info">
                            <span class="card-price">${prod.price} TJS</span>
                            <span class="card-count">Миқдор: ${prod.leftovers || 0} кг</span>
                        </div>
                        <div class="card-buttons" style="display:flex; gap:8px; margin-top:12px; border-top: 1px solid #f1f5f9; padding-top:10px;">
                            <button class="btn-edit-item" data-id="${prod.id}" style="flex:1; background:#3b82f6; color:white; border:none; padding:8px; border-radius:6px; cursor:pointer;">✏️ Таҳрир</button>
                            <button class="btn-delete-item" data-id="${prod.id}" style="flex:1; background:#ef4444; color:white; border:none; padding:8px; border-radius:6px; cursor:pointer;">❌ Нест кун</button>
                        </div>
                    </div>
                `;
                container.appendChild(item);
            });

            // Клик Таҳрири Маҳсулот
            container.querySelectorAll(".btn-edit-item").forEach(btn => {
                btn.onclick = () => {
                    currentEditId = btn.getAttribute("data-id");
                    let targetProd = userData.myProducts.find(p => p.id == currentEditId);
                    if (targetProd && editForm) {
                        if (editForm['editImage']) editForm['editImage'].value = targetProd.img || "";
                        if (editForm['editName']) editForm['editName'].value = targetProd.name || "";
                        if (editForm['editCateg']) editForm['editCateg'].value = targetProd.category || "";
                        if (editForm['editCity']) editForm['editCity'].value = targetProd.city || "Dushanbe";
                        if (editForm['editDesc']) editForm['editDesc'].value = targetProd.description || "";
                        if (editForm['editPrice']) editForm['editPrice'].value = targetProd.price || 0;
                        if (editForm['editHamagi']) editForm['editHamagi'].value = targetProd.leftovers || 0;
                        openModal(EditModal);
                    }
                };
            });

            // Клик Несткунии Маҳсулот
            container.querySelectorAll(".btn-delete-item").forEach(btn => {
                btn.onclick = () => {
                    currentDeleteId = btn.getAttribute("data-id");
                    openModal(DeleteModal);
                };
            });

        } catch (err) {
            console.error("Хатогӣ дар гирифтани маҳсулот:", err);
        }
    }

    // --- НАМОИШИ ЗАМИНҲО ---
    async function showMyLands() {
        const container = document.getElementById("myLandsContainer");
        if (!container) return;
        try {
            let res = await fetch(LAND_API_URL);
            let allData = await res.json();

            let myLands = allData.filter(item => String(item.userId) === String(userData.id));
            userData.myLands = myLands;
            localStorage.setItem("agroUser", JSON.stringify(userData));

            const landCountEl = document.getElementById("landCount");
            if (landCountEl) landCountEl.innerText = myLands.length;

            if (myLands.length === 0) {
                container.innerHTML = `<p class="empty-text">Шумо ҳоло ҳеҷ замин барои иҷора илова накардаед.</p>`;
                return;
            }

            container.innerHTML = "";
            myLands.forEach(land => {
                let item = document.createElement("div");
                item.className = "display-card card-border-blue";
                item.innerHTML = `
                    <img src="${land.img || 'https://via.placeholder.com/300x160?text=Zamin'}" alt="land">
                    <div class="display-card-body">
                        <span class="card-tag tag-blue">Иҷора</span>
                        <h4>${land.name || 'Замини корам'}</h4>
                        <p class="card-location">📍 Шаҳр: ${land.city || 'Душанбе'}</p>
                        <p class="card-desc">${land.desc || 'Маълумоти иловагӣ нест.'}</p>
                        <div class="card-footer-info">
                            <span class="card-price price-blue">${land.price} TJS / моҳ</span>
                            <span class="card-count">Масоҳат: ${land.leftovers || land.landArea || 0} сотиқ</span>
                        </div>
                        <div class="card-buttons" style="display:flex; gap:8px; margin-top:12px; border-top: 1px solid #f1f5f9; padding-top:10px;">
                            <button class="btn-edit-land" data-id="${land.id}" style="flex:1; background:#3b82f6; color:white; border:none; padding:8px; border-radius:6px; cursor:pointer;">✏️ Таҳрир</button>
                            <button class="btn-delete-land" data-id="${land.id}" style="flex:1; background:#ef4444; color:white; border:none; padding:8px; border-radius:6px; cursor:pointer;">❌ Нест кун</button>
                        </div>
                    </div>
                `;
                container.appendChild(item);
            });

            // Клик Таҳрири Замин
            container.querySelectorAll(".btn-edit-land").forEach(btn => {
                btn.onclick = () => {
                    currentLandEditId = btn.getAttribute("data-id");
                    let targetLand = userData.myLands.find(l => l.id == currentLandEditId);
                    if (targetLand && editLandForm) {
                        if (editLandForm['editLandImage']) editLandForm['editLandImage'].value = targetLand.img || "";
                        if (editLandForm['editLandName']) editLandForm['editLandName'].value = targetLand.name || "";
                        if (editLandForm['editLandCity']) editLandForm['editLandCity'].value = targetLand.city || "Dushanbe";
                        if (editLandForm['editLandPrice']) editLandForm['editLandPrice'].value = targetLand.price || 0;
                        if (editLandForm['editLandSize']) editLandForm['editLandSize'].value = targetLand.leftovers || 0;
                        if (editLandForm['editLandDesc']) editLandForm['editLandDesc'].value = targetLand.desc || "";
                        openModal(EditLandModal);
                    }
                };
            });

            // Клик Несткунии Замин
            container.querySelectorAll(".btn-delete-land").forEach(btn => {
                btn.onclick = () => {
                    currentLandDeleteId = btn.getAttribute("data-id");
                    openModal(DeleteLandModal);
                };
            });
        } catch (error) {
            console.error("Хатогӣ дар гирифтани заминҳо:", error);
        }
    }

    // Боркунии аввалияи маълумотҳо
    showMyProducts();
    showMyLands();

    // Пӯшидану кушодани модалҳои иловакунӣ
    const btnAddProduct = document.getElementById("btnAddProduct");
    if (btnAddProduct) btnAddProduct.onclick = () => openModal(AddModal);

    document.querySelectorAll(".closeBtnAdding").forEach(btn => {
        btn.onclick = () => closeModal(AddModal);
    });

    const btnAddLand = document.getElementById("btnAddLand");
    if (btnAddLand) btnAddLand.onclick = () => openModal(LandModal);

    document.querySelectorAll(".closeBtnLand, .closeBtnLandSecondary").forEach(btn => {
        btn.onclick = () => closeModal(LandModal);
    });

    // POST: Иловаи Маҳсулоти Нав
    if (addForm) {
        addForm.onsubmit = async (e) => {
            e.preventDefault();
            let newProduct = {
                img: addForm['inpImage'] ? addForm['inpImage'].value.trim() : 'https://via.placeholder.com/300x160?text=Mahsulot',
                name: addForm['inpName'] ? addForm['inpName'].value.trim() : '',
                category: addForm['selectCateg'] ? addForm['selectCateg'].value : '',
                city: addForm['selectCity'] ? addForm['selectCity'].value : 'Dushanbe',
                farmerName: finalName,
                farmerPhone: finalPhone,
                description: addForm['inpDesc'] ? addForm['inpDesc'].value.trim() : '',
                price: addForm['inpPrice'] ? Number(addForm['inpPrice'].value) : 0,
                leftovers: addForm['inpHamagi'] ? Number(addForm['inpHamagi'].value) : 0,
                userId: userData.id
            };
            try {
                await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newProduct)
                });
                addForm.reset();
                closeModal(AddModal);
                await showMyProducts();
                alert("Маҳсулот бо муваффақият ба сервер илова шуд!");
            } catch (err) {
                console.error(err);
            }
        };
    }

    // POST: Иловаи Замини Нав
    if (landForm) {
        landForm.onsubmit = async (e) => {
            e.preventDefault();
            let newLand = {
                type: 'zamin',
                img: landForm['landImage'] ? landForm['landImage'].value.trim() : 'https://via.placeholder.com/300x160?text=Zamin',
                name: landForm['landName'] ? landForm['landName'].value.trim() : 'Замини корам',
                city: landForm['landCity'] ? landForm['landCity'].value : 'Dushanbe',
                price: landForm['landPrice'] ? Number(landForm['landPrice'].value) : 0,
                leftovers: landForm['landSize'] ? Number(landForm['landSize'].value) : 0,
                desc: landForm['landDesc'] ? landForm['landDesc'].value.trim() : 'Маълумоти иловагӣ нест.',
                farmerName: finalName,
                farmerPhone: finalPhone,
                userId: userData.id
            };
            try {
                await fetch(LAND_API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newLand)
                });
                landForm.reset();
                closeModal(LandModal);
                await showMyLands();
                alert("Замин ба бозори заминҳо илова шуд!");
            } catch (err) {
                console.error(err);
            }
        };
    }

    // Пӯшидани модалҳои таҳрир
    document.querySelectorAll(".closeBtnEditing").forEach(btn => {
        btn.onclick = () => closeModal(EditModal);
    });
    document.querySelectorAll(".closeBtnEditLand, .closeBtnEditLandSecondary").forEach(btn => {
        btn.onclick = () => closeModal(EditLandModal);
    });

    // PUT: Навсозии Маҳсулот
    if (editForm) {
        editForm.onsubmit = async (e) => {
            e.preventDefault();
            let updatedData = {
                img: editForm['editImage'] ? editForm['editImage'].value.trim() : 'https://via.placeholder.com/300x160?text=Mahsulot',
                name: editForm['editName'] ? editForm['editName'].value.trim() : '',
                category: editForm['editCateg'] ? editForm['editCateg'].value : '',
                city: editForm['editCity'] ? editForm['editCity'].value : 'Dushanbe',
                farmerName: finalName,
                farmerPhone: finalPhone,
                description: editForm['editDesc'] ? editForm['editDesc'].value.trim() : '',
                price: editForm['editPrice'] ? Number(editForm['editPrice'].value) : 0,
                leftovers: editForm['editHamagi'] ? Number(editForm['editHamagi'].value) : 0,
                userId: userData.id
            };
            try {
                await fetch(`${API_URL}/${currentEditId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedData)
                });
                closeModal(EditModal);
                await showMyProducts();
                alert("Маҳсулот навсозӣ шуд!");
            } catch (error) {
                alert("Хатогӣ дар таҳрир!");
            }
        };
    }

    // PUT: Навсозии Замин
    if (editLandForm) {
        editLandForm.onsubmit = async (e) => {
            e.preventDefault();
            let updatedLandData = {
                type: 'zamin',
                img: editLandForm['editLandImage'] ? editLandForm['editLandImage'].value.trim() : 'https://via.placeholder.com/300x160?text=Zamin',
                name: editLandForm['editLandName'] ? editLandForm['editLandName'].value.trim() : '',
                city: editLandForm['editLandCity'] ? editLandForm['editLandCity'].value : 'Dushanbe',
                price: editLandForm['editLandPrice'] ? Number(editLandForm['editLandPrice'].value) : 0,
                leftovers: editLandForm['editLandSize'] ? Number(editLandForm['editLandSize'].value) : 0,
                desc: editLandForm['editLandDesc'] ? editLandForm['editLandDesc'].value.trim() : '',
                farmerName: finalName,
                farmerPhone: finalPhone,
                userId: userData.id
            };
            try {
                await fetch(`${LAND_API_URL}/${currentLandEditId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedLandData)
                });
                closeModal(EditLandModal);
                await showMyLands();
                alert("Замин навсозӣ шуд!");
            } catch (error) {
                alert("Хатогӣ дар таҳрири замин!");
            }
        };
    }

    // DELETE: Несткунии Маҳсулот
    const btnCancelDelete = document.getElementById("btnCancelDelete");
    if (btnCancelDelete) btnCancelDelete.onclick = () => closeModal(DeleteModal);

    const btnConfirmDelete = document.getElementById("btnConfirmDelete");
    if (btnConfirmDelete) {
        btnConfirmDelete.onclick = async () => {
            if (currentDeleteId) {
                try {
                    await fetch(`${API_URL}/${currentDeleteId}`, { method: 'DELETE' });
                    closeModal(DeleteModal);
                    await showMyProducts();
                    alert("Маҳсулот нест карда шуд!");
                } catch (error) {
                    alert("Хатогии сервер ҳангоми несткунӣ!");
                }
            }
        };
    }

    // DELETE: Несткунии Замин
    const btnCancelDeleteLand = document.getElementById("btnCancelDeleteLand");
    if (btnCancelDeleteLand) btnCancelDeleteLand.onclick = () => closeModal(DeleteLandModal);

    const btnConfirmDeleteLand = document.getElementById("btnConfirmDeleteLand");
    if (btnConfirmDeleteLand) {
        btnConfirmDeleteLand.onclick = async () => {
            if (currentLandDeleteId) {
                try {
                    await fetch(`${LAND_API_URL}/${currentLandDeleteId}`, { method: 'DELETE' });
                    closeModal(DeleteLandModal);
                    await showMyLands();
                    alert("Замин нест карда шуд!");
                } catch (error) {
                    alert("Хатогӣ!");
                }
            }
        };
    }

    // Выход аз профил
    const btnLogout = document.getElementById("btnLogout");
    if (btnLogout) {
        btnLogout.onclick = () => {
            if (confirm("Оё мехоҳед аз профил бароед?")) {
                localStorage.removeItem("agroUser");
                window.location.href = "/Menu/index.html";
            }
        };
    }
});
