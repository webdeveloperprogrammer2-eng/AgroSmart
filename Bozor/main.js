let API = 'https://69de7969d6de26e11927f9be.mockapi.io/AgroSmart';

const BUYER_BOT_TOKEN = '8929854636:AAE4pngPEZgsRlHFg5h68gsz4N1MvVPpo7E';
const ADMIN_BOT_TOKEN = '8893308829:AAEJnmH4iwHCBp3LHHPfS_R_4myw9P8vpX0';
const ADMIN_CHAT_ID = '8893308829';

let BUYER_CHAT_ID = localStorage.getItem('buyer_chat_id') || null;
let tg = null;

if (window.Telegram && window.Telegram.WebApp) {
    tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    
    if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
        BUYER_CHAT_ID = tg.initDataUnsafe.user.id.toString();
        localStorage.setItem('buyer_chat_id', BUYER_CHAT_ID);
        console.log("ID-и харидор аз Web App ёфт шуд:", BUYER_CHAT_ID);
    }
}

let cart = JSON.parse(localStorage.getItem('agroCart')) || [];
let search = document.querySelector('#search-input');

let lastUpdateId = 0;

async function listenToBotUpdates() {
    try {
        let response = await fetch(`https://api.telegram.org/bot${BUYER_BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`);
        if (!response.ok) return;
        
        let data = await response.json();
        if (data.ok && data.result.length > 0) {
            for (let update of data.result) {
                lastUpdateId = update.update_id;
                
                if (update.message && update.message.text) {
                    let chatId = update.message.chat.id.toString();
                    let text = update.message.text.trim();
                    let firstName = update.message.from.first_name || "Корбар";

                    if (text.startsWith('/start')) {
                        BUYER_CHAT_ID = chatId;
                        localStorage.setItem('buyer_chat_id', chatId);

                        let welcomeMessage = `Салом, <b>${firstName}</b>! 👋\n\n` +
                                             `🌱 Ба боти расмии <b>AgroSmart</b> хуш омадед!\n\n` +
                                             `🛒 Маълумоти супоришҳо ва чеки харидҳои шумо ба ҳаминҷо фиристода мешавад!`;
                        
                        await fetch(`https://api.telegram.org/bot${BUYER_BOT_TOKEN}/sendMessage`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ chat_id: chatId, text: welcomeMessage, parse_mode: 'HTML' })
                        });
                    }
                }
            }
        }
    } catch (err) {
        console.error("Хатогӣ дар гӯш кардани бот:", err);
    }
    setTimeout(listenToBotUpdates, 2000);
}

listenToBotUpdates();

async function sendToAdminBot(message) {
    try {
        await fetch(`https://api.telegram.org/bot${ADMIN_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text: message, parse_mode: 'HTML' })
        });
    } catch (err) {
        console.error("Хатогӣ дар боти admin:", err);
    }
}

async function sendToBuyerBot(message) {
    if (!BUYER_CHAT_ID) return false;
    try {
        let res = await fetch(`https://api.telegram.org/bot${BUYER_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: BUYER_CHAT_ID, text: message, parse_mode: 'HTML' })
        });
        return res.ok;
    } catch (err) {
        console.error("Хатогӣ дар боти харидор:", err);
        return false;
    }
}

if (search) {
    search.oninput = async () => {
        try {
            let url = search.value.trim() ? `${API}?name=${search.value.trim()}` : API;
            let res = await fetch(url);
            let data = await res.json();
            showProduct(data);
        } catch (error) {
            console.error(error);
        }
    };
}

export async function get() {
    try {
        let response = await fetch(API);
        let data = await response.json();
        showProduct(data);
    } catch (error) {
        console.error(error);
    }
}

export async function addUser(newUser) {
    try {
        let response = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });
        if (!response.ok) throw new Error("Хатогӣ");
        await sendToAdminBot(`➕ <b>МАҲСУЛОТИ НАВ!</b>\n\n📝 Ном: ${newUser.name}\n💰 Нарх: ${newUser.price}$`);
        if (document.querySelector('.box')) get();
    } catch (error) {
        console.error(error);
    }
}


export async function updateUserProduct(id, updatedData) {
    try {
        let response = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        if (!response.ok) throw new Error("Хатогӣ ҳангоми таҳрири маҳсулот");
    } catch (error) {
        console.error(error);
    }
}

export async function deleteUserProduct(id) {
    try {
        let response = await fetch(`${API}/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error("Хатогӣ ҳангоми несткунии маҳсулот");
    } catch (error) {
        console.error(error);
    }
}

export function showProduct(product) {
    let box = document.querySelector('.box'); 
    if (!box) return; 

    box.innerHTML = '';
    if (product.length === 0) {
        box.innerHTML = `<h3 style="text-align:center; width:100%; color:#64748b; margin-top:20px;">Маҳсулот ёфт нашуд...</h3>`;
        return;
    }

    product.forEach((el) => {
        let card = document.createElement('div');
        card.classList = 'card';
        let { id, img, name, price, leftovers } = el;

        card.innerHTML = `
        <img src='${img || '/img/image.png'}' alt='${name}'>
        <div>
            <div class="card-info">
                <h2 class="product-name">${name}</h2>
                <h2 class="product-price">${price}$</h2>
                <h2 class="product-stock">Боқимонда: ${leftovers} кг</h2>
            </div>
            <div class="card-actions">
                <button class='btn-buy' data-id='${id}'>Харид 🛒</button>
                <button class='btn-detail' data-id='${id}'>Муфассалтар 📄</button>
            </div>
        </div>
        `;
        box.appendChild(card);
    });

    document.querySelectorAll('.btn-detail').forEach(btn => {
        btn.onclick = () => {
            let pId = btn.getAttribute('data-id');
            let currentItem = product.find(p => p.id == pId);
            if (currentItem) {
                let detailContainer = document.getElementById('detail-container');
                if (detailContainer) {
                    detailContainer.innerHTML = `
                        <div style="text-align:center;">
                            <img src="${currentItem.img || '/img/image.png'}" style="max-width:100%; height:220px; object-fit:cover; border-radius:10px; margin-bottom:15px;">
                            <h2 style="color:#10b981; margin-bottom:10px;">${currentItem.name}</h2>
                            <p><b>Нарх:</b> ${currentItem.price}$</p>
                            <p><b>Мавҷудият:</b> ${currentItem.leftovers} кг</p>
                            <p><b>📍 Шаҳр:</b> ${currentItem.city || 'Dushanbe'}</p>
                        </div>
                    `;
                }
                let detailModal = document.getElementById('detail-modal');
                if (detailModal) detailModal.showModal();
            }
        };
    });

    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.onclick = () => {
            let pId = btn.getAttribute('data-id');
            let currentItem = product.find(p => p.id == pId);
            if (currentItem) {
                let found = cart.find(item => item.id == pId);
                if (found) { found.quantity += 1; } 
                else { cart.push({ ...currentItem, quantity: 1 }); }
                updateCartUI();
                alert(`"${currentItem.name}" ба сабад илова шуд!`);
            }
        };
    });
}

function updateCartUI() {
    localStorage.setItem('agroCart', JSON.stringify(cart));
    
    let cartCountEl = document.getElementById('cart-count');
    if(cartCountEl) cartCountEl.innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    let listContainer = document.getElementById('cart-items-list');
    let totalContainer = document.getElementById('cart-total-price');
    let btnCheckout = document.getElementById('btn-checkout');

    if (!listContainer) return;
    if (cart.length === 0) {
        listContainer.innerHTML = `<p style="text-align:center; color:#7f8c8d; padding:20px 0;">Сабад холӣ аст</p>`;
        if(totalContainer) totalContainer.innerText = "0";
        if(btnCheckout) btnCheckout.disabled = true;
        return;
    }

    listContainer.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
        let cost = item.price * item.quantity;
        total += cost;
        let div = document.createElement('div');
        div.style = "display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #edf2f7;";
        div.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p style="font-size:13px; color:#7f8c8d;">${item.price}$ &times; ${item.quantity}</p>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <b style="color:#10b981;">${cost}$</b>
                <button class="remove-cart-item" data-index="${index}" style="background:#ef4444; color:white; border:none; padding:2px 6px; border-radius:4px; cursor:pointer;">&times;</button>
            </div>
        `;
        listContainer.appendChild(div);
    });

    if(totalContainer) totalContainer.innerText = total;
    if(btnCheckout) btnCheckout.disabled = false;

    listContainer.querySelectorAll('.remove-cart-item').forEach(btn => {
        btn.onclick = () => {
            cart.splice(btn.getAttribute('data-index'), 1);
            updateCartUI();
        };
    });
}

if (document.getElementById('cart-toggle-btn')) {
    document.getElementById('cart-toggle-btn').onclick = () => {
        updateCartUI();
        document.getElementById('cart-modal').showModal();
    };
}
if(document.getElementById('close-cart')) document.getElementById('close-cart').onclick = () => document.getElementById('cart-modal').close();
if(document.getElementById('close-detail')) document.getElementById('close-detail').onclick = () => document.getElementById('detail-modal').close();
if(document.getElementById('close-checkout')) document.getElementById('close-checkout').onclick = () => document.getElementById('checkout-modal').close();

if (document.getElementById('btn-checkout')) {
    document.getElementById('btn-checkout').onclick = () => {
        document.getElementById('cart-modal').close();
        document.getElementById('checkout-modal').showModal();
    };
}

let checkoutForm = document.getElementById('checkout-form');
if (checkoutForm) {
    checkoutForm.onsubmit = async (e) => {
        e.preventDefault();
        
        let address = document.getElementById('delivery-address').value.trim();
        let phone = document.getElementById('delivery-phone').value.trim();
        let totalSum = document.getElementById('cart-total-price').innerText;

        let orderDetails = cart.map(item => `▪️ ${item.name} (${item.quantity} x ${item.price}$) = ${item.quantity * item.price}$`).join('\n');
        
        let clientMessage = `🛒 <b>Фармоиши Шумо қабул шуд!</b>\n\n` +
                            `📋 <b>Рӯйхати харидҳо:</b>\n${orderDetails}\n\n` +
                            `💵 <b>Ҷамъи маблағ:</b> ${totalSum}$\n` +
                            `📍 <b>Суроға:</b> ${address}\n` +
                            `📞 <b>Телефон:</b> ${phone}\n\n` +
                            `🤝 Ташаккур барои харид!`;

        let adminMessage = `🚨 <b>ФАРМОИШИ НАВ ДАР САЙТ!</b>\n\n` +
                           `👤 <b>Телефон:</b> ${phone}\n` +
                           `📍 <b>Адрес:</b> ${address}\n\n` +
                           `📦 <b>Харидҳо:</b>\n${orderDetails}\n\n` +
                           `💰 <b>Маблағи умумӣ:</b> ${totalSum}$`;

        await sendToAdminBot(adminMessage);

        let oldCart = [...cart];
        cart = [];
        updateCartUI();
        document.getElementById('checkout-modal').close();

        let sentSuccessful = false;
        if (BUYER_CHAT_ID) {
            sentSuccessful = await sendToBuyerBot(clientMessage);
        }

        if (!sentSuccessful) {
            alert("Барои гирифтани ЧЕК-и харид, ботро як бор START кунед!");
            let botLink = "https://t.me/SmartDehqonbot?start=order";
            if (tg && typeof tg.openTelegramLink === 'function') {
                tg.openTelegramLink(botLink);
            } else {
                window.location.href = botLink;
            }
        } else {
            alert("Фармоиш бо муваффақият сабт шуд ва ЧЕК ба боти шумо рафт!");
            if (tg) tg.close();
        }
    };
}

/* ==========================================================================
   ЛОГИКАИ НАВБАР ФИЛТРҲО (Ивазкунандаи тугмаҳои кӯҳнаи сайдбар)
   ========================================================================== */
async function filterData() {
    try {
        const selectMahsulot = document.getElementById('filter-mahsulot');
        const selectShahr = document.getElementById('filter-shahr');
        
        if (!selectMahsulot || !selectShahr) return;

        let mahsulotText = selectMahsulot.options[selectMahsulot.selectedIndex].text;
        let cityName = selectShahr.options[selectShahr.selectedIndex].text;

        // Конвертатсияи маҳсулот ба забони лотинӣ барои API
        let cat = 'All';
        if (mahsulotText.includes('Сабзавот')) cat = 'Sabzavot';
        else if (mahsulotText.includes('Мева')) cat = 'Meva';
        else if (mahsulotText.includes('Хушк')) cat = 'Khushmeva';
        else if (mahsulotText.includes('Алаф')) cat = 'Alaf';

        // Конвертатсияи шаҳрҳо ба забони лотинӣ барои API
        let cityValue = "All";
        if (cityName.includes("Душанбе")) cityValue = "Dushanbe";
        else if (cityName.includes("Ҳамадонӣ")) cityValue = "NohiyaiHamadoni";
        else if (cityName.includes("Хуҷанд")) cityValue = "Khujand";
        else if (cityName.includes("Фархор")) cityValue = "Farkhor";
        else if (cityName.includes("Кӯлоб")) cityValue = "Kulob";
        else if (cityName.includes("Норак")) cityValue = "Norak";
        else if (cityName.includes("Файзобод")) cityValue = "Fayzobod";

        // Сохтани URL барои филтратсияи дугона (URL Search Params)
        let queryParams = [];
        if (cat !== 'All') queryParams.push(`category=${cat}`);
        if (cityValue !== 'All') queryParams.push(`city=${cityValue}`);

        let url = queryParams.length > 0 ? `${API}?${queryParams.join('&')}` : API;

        let res = await fetch(url);
        let data = await res.json();
        showProduct(data);
    } catch (error) {
        console.error("Хатогӣ ҳангоми филтратсия:", error);
    }
}

// Пайваст кардани ҳодисаи change ба селектҳо
if (document.querySelector('.box')) {
    get(); 
    updateCartUI();

    const selectMahsulot = document.getElementById('filter-mahsulot');
    const selectShahr = document.getElementById('filter-shahr');

    if (selectMahsulot) selectMahsulot.onchange = filterData;
    if (selectShahr) selectShahr.onchange = filterData;
}