document.addEventListener("DOMContentLoaded", () => {
    const modalHtml = `
        <div id="regModal" class="custom-modal">
            <div class="modal-content">
                <h3>Регистратсия дар AgroSmart</h3>
                <p>Лутфан маълумоти худро ворид кунед:</p>
                <input type="text" id="regName" placeholder="Номи шумо..." required>
                <input type="tel" id="regPhone" placeholder="Рақами телефон (масалан: 992...)" required>
                <div class="modal-actions">
                    <button id="btnSaveReg" class="btn-main">Сабт кардан</button>
                    <button id="btnCloseReg" class="btn-sub">Пӯшидан</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    const style = document.createElement('style');
    style.innerHTML = `
        .custom-modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 99999; justify-content: center; align-items: center; backdrop-filter: blur(4px); }
        .modal-content { background: #fff; padding: 30px; border-radius: 12px; width: 90%; max-width: 400px; text-align: center; box-shadow: 0 5px 25px rgba(0,0,0,0.3); }
        .modal-content h3 { margin-bottom: 10px; color: #27ae60; font-size: 22px; font-weight: 700; }
        .modal-content p { color: #666; margin-bottom: 20px; font-size: 14px; }
        .modal-content input { width: 100%; padding: 12px; margin-bottom: 15px; border: 1px solid #ddd; border-radius: 8px; font-size: 16px; outline: none; color: #333; }
        .modal-content input:focus { border-color: #27ae60; }
        .modal-actions { display: flex; gap: 10px; justify-content: center; margin-top: 10px; }
        .modal-content button { padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: bold; border: none; font-size: 15px; }
        .btn-main { background: #27ae60; color: white; }
        .btn-sub { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1 !important; }
    `;
    document.head.appendChild(style);

    const profileTrigger = document.getElementById("profileTrigger");
    const regModal = document.getElementById("regModal");
    const btnSaveReg = document.getElementById("btnSaveReg");
    const btnCloseReg = document.getElementById("btnCloseReg");
    const regNameInput = document.getElementById("regName");
    const regPhoneInput = document.getElementById("regPhone");
    const menuCheck = document.getElementById("menu-check");

    const profileUrl = "/UserProfile/index.html"; 

    if (profileTrigger) {
        profileTrigger.addEventListener("click", (e) => {
            e.preventDefault(); 
            
            if (menuCheck) menuCheck.checked = false;

            const currentUser = localStorage.getItem("agroUser");
            
            if (currentUser) {
                window.location.href = profileUrl;
            } else {
                regModal.style.display = "flex";
            }
        });
    }

    if (btnSaveReg) {
        btnSaveReg.onclick = function() {
            const name = regNameInput.value.trim();
            const phone = regPhoneInput.value.trim();

            if (name === "" || phone === "") {
                alert("Лутфан, ҳамаи майдонҳоро пур кунед!");
                return;
            }

            const userObject = {
                id: Date.now(),
                userName: name,
                userPhone: phone,
                myProducts: [], 
                myLands: []   
            };

            localStorage.setItem("agroUser", JSON.stringify(userObject));

            alert("Шумо бо муваффақият регистратсия шудед!");
            regModal.style.display = "none";

            window.location.href = profileUrl;
        };
    }

    if (btnCloseReg) {
        btnCloseReg.onclick = () => {
            regModal.style.display = "none";
        };
    }
});