let API = 'https://69de7969d6de26e11927f9be.mockapi.io/Server';

const BUYER_BOT_TOKEN = '8929854636:AAE4pngPEZgsRlHFg5h68gsz4N1MvVPpo7E';
const ADMIN_BOT_TOKEN = '8893308829:AAEJnmH4iwHCBp3LHHPfS_R_4myw9P8vpX0';
const ADMIN_CHAT_ID = '6691064861';

let BUYER_CHAT_ID = localStorage.getItem('buyer_chat_id') || null;
let tg = window.Telegram?.WebApp || null;

let cart = JSON.parse(localStorage.getItem('zaminCart')) || [];
let search = document.querySelector('#search-input');

// Массив барои сабт кардани заминҳо, то ҷустуҷӯи тез кор кунад
let localZamins = [];

// 1. Функсияи гирифтани заминҳо
export async function getZamin() {
    try {
        let response = await fetch(API);
        let data = await response.json();
        // Сабти маълумот дар массиви глобалӣ
        localZamins = data.filter(item => !item.type || item.type === 'zamin');
        showZamin(localZamins);
    } catch (error) {
        console.error("Хатогӣ дар бозори замин ҳангоми гирифтан:", error);
    }
}

// 2. Лоҷикаи ҷустуҷӯи бехато ва тез (бе fetch-и такрорӣ)
if (search) {
    search.oninput = () => {
        let searchValue = search.value.toLowerCase().trim();
        let filtered = localZamins.filter(item => 
            item.name.toLowerCase().includes(searchValue)
        );
        showZamin(filtered);
    };
}

// 3. Функсияи нишон додани заминҳо дар DOM
function showZamin(zamins) {
    let box = document.querySelector('.box');
    if (!box) return;
    box.innerHTML = '';

    if (zamins.length === 0) {
        box.innerHTML = `<h3 style="text-align:center; width:100%; color:#64748b; padding:20px;">Ягон замин ёфт нашуд...</h3>`;
        return;
    }

    zamins.forEach((el) => {
        let card = document.createElement('div');
        card.classList = 'card';
        card.innerHTML = `
            <img src='${el.img || 'https://via.placeholder.com/300x200?text=Zamin'}' alt='${el.name}'>
            <div>
                <div class="card-info">
                    <h2 class="product-name">${el.name}</h2>
                    <h2 class="product-price">${el.price}$</h2>
                    <h2 class="product-stock">📍 Шаҳр: ${el.city || 'Душанбе'}</h2>
                    <h2 class="product-stock">📐 Андоза: ${el.leftovers || '10'} сотиқ</h2>
                </div>
                <div class="card-actions">
                    <button class='btn-buy' data-id='${el.id}'>Интихоб 🛒</button>
                    <button class='btn-detail' data-id='${el.id}'>Муфассал 📄</button>
                </div>
            </div>
        `;
        box.appendChild(card);
    });

    // Тугмаи Муфассал (Modal detail)
    document.querySelectorAll('.btn-detail').forEach(btn => {
        btn.onclick = () => {
            let id = btn.getAttribute('data-id');
            let current = zamins.find(z => z.id == id);
            if (current) {
                document.getElementById('detail-container').innerHTML = `
                    <div style="text-align:center;">
                        <img src="${current.img || 'https://via.placeholder.com/300x200?text=Zamin'}" style="max-width:100%; height:220px; object-fit:cover; border-radius:10px; margin-bottom:15px;">
                        <h2 style="color:#3b82f6; margin-bottom:10px;">${current.name}</h2>
                        <p><b>Нарх:</b> ${current.price}$</p>
                        <p><b>Мавқеъ:</b> ${current.city}</p>
                        <p><b>Маълумот:</b> ${current.desc || 'Маълумоти иловагӣ нест.'}</p>
                    </div>
                `;
                document.getElementById('detail-modal').showModal();
            }
        };
    });

    // Тугмаи Илова ба Сабад
    document.querySelectorAll('.btn-buy').forEach(btn => {
        btn.onclick = () => {
            let id = btn.getAttribute('data-id');
            let current = zamins.find(z => z.id == id);
            if (current) {
                if (!cart.find(c => c.id == id)) {
                    cart.push({ ...current, quantity: 1 });
                    updateZaminCartUI();
                    alert("Замин ба сабад илова шуд!");
                } else {
                    alert("Ин замин аллакай дар сабад ҳаст!");
                }
            }
        };
    });
}

// 4. Навсозии Сабад (Cart UI)
function updateZaminCartUI() {
    localStorage.setItem('zaminCart', JSON.stringify(cart));
    if(document.getElementById('cart-count')) document.getElementById('cart-count').innerText = cart.length;

    let list = document.getElementById('cart-items-list');
    let totalEl = document.getElementById('cart-total-price');
    let btnCheckout = document.getElementById('btn-checkout');

    if (!list) return;
    list.innerHTML = "";

    if (cart.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:#7f8c8d; padding:20px 0;">Сабад холӣ аст</p>`;
        if(totalEl) totalEl.innerText = "0";
        if(btnCheckout) btnCheckout.disabled = true;
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += Number(item.price);
        let div = document.createElement('div');
        div.style = "display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #edf2f7;";
        div.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p style="font-size:13px; color:#7f8c8d;">📍 ${item.city}</p>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <b style="color:#3b82f6;">${item.price}$</b>
                <button class="remove-item" data-index="${index}" style="background:#ef4444; color:white; border:none; padding:2px 6px; border-radius:4px; cursor:pointer;">&times;</button>
            </div>
        `;
        list.appendChild(div);
    });

    if(totalEl) totalEl.innerText = total;
    if(btnCheckout) btnCheckout.disabled = false;

    list.querySelectorAll('.remove-item').forEach(btn => {
        btn.onclick = () => {
            cart.splice(btn.getAttribute('data-index'), 1);
            updateZaminCartUI();
        };
    });
}

// 5. Филтратсия аз рӯи шаҳрҳо
async function filterZaminCity(cityValue) {
    if (cityValue === 'All') {
        showZamin(localZamins);
    } else {
        let filtered = localZamins.filter(z => z.city === cityValue);
        showZamin(filtered);
    }
}

const selectShahr = document.getElementById('filter-shahr');
if (selectShahr) {
    selectShahr.onchange = () => {
        filterZaminCity(selectShahr.value);
    };
}

// Модалҳо ва Тугмаҳо
if(document.getElementById('cart-toggle-btn')) document.getElementById('cart-toggle-btn').onclick = () => document.getElementById('cart-modal').showModal();
if(document.getElementById('close-cart')) document.getElementById('close-cart').onclick = () => document.getElementById('cart-modal').close();
if(document.getElementById('close-detail')) document.getElementById('close-detail').onclick = () => document.getElementById('detail-modal').close();
if(document.getElementById('close-checkout')) document.getElementById('close-checkout').onclick = () => document.getElementById('checkout-modal').close();

if(document.getElementById('btn-checkout')) {
    document.getElementById('btn-checkout').onclick = () => {
        document.getElementById('cart-modal').close();
        document.getElementById('checkout-modal').showModal();
    };
}

// 6. Лоҷикаи супоридани Фармоиш (Checkout) ва фиристодан ба Телеграм
let checkoutForm = document.getElementById('checkout-form');

if (checkoutForm) {
    checkoutForm.onsubmit = async (e) => {
        e.preventDefault();

        let phone = document.getElementById('delivery-phone').value.trim();

        // ИСЛОҲ ШУД: Агар farmerName ё farmerPhone дар даруни маҳсулот бошад, аз ҳамон ҷо мегирем
        let orderDetails = cart.map(item => `
🏡 Замин: ${item.name}
📍 Шаҳр: ${item.city}
📐 Андоза: ${item.leftovers || 'Номаълум'} сотиқ
💰 Нарх: ${item.price}$
👨‍🌾 Деҳқон: ${item.farmerName || 'Номаълум'}
📞 Рақами деҳқон: ${item.farmerPhone || 'Номаълум'}
`).join('\n\n');

        let message = `
🏡 <b>ДАРХОСТИ НАВ БАРОИ ИҶОРАИ ЗАМИН</b>

📞 Телефони муштарӣ: ${phone}

${orderDetails}

ℹ️ Муштарӣ мехоҳед ин заминро ба иҷора гирад.
☎️ Барои маълумоти бештар бо деҳқон тамос гиред.
        `;

        try {
            let res = await fetch(`https://api.telegram.org/bot${ADMIN_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: ADMIN_CHAT_ID,
                    text: message,
                    parse_mode: 'HTML'
                })
            });

            let resData = await res.json();

            if (!resData.ok) {
                throw new Error(resData.description);
            }

            // Тоза кардани сабад баъди муваффақият
            cart = [];
            updateZaminCartUI();

            document.getElementById('checkout-modal').close();
            alert("Дархости шумо бомуваффақият фиристода шуд!");
        } catch (error) {
            console.error("Хатогӣ ҳангоми фиристодан:", error);
            alert("Хатогӣ рӯй дод! Интиқоли паём ноком шуд.");
        }
    };
}

// Оғози кор
getZamin();
updateZaminCartUI();