const ADMIN_EMAILS = ['8yskvkwj@gmail.com', '8yskvkwj.gmail.com', 'jdaadj0228@gmail.com'];

let artworks = JSON.parse(localStorage.getItem('diml_artworks')) || [
    { id: 1, title: '작품 1 · 아기자기 SD 캐릭터', price: '15,000원 ~', desc: '동글동글 귀여운 비율로 특징을 살린 캐릭터', img: '' },
    { id: 2, title: '작품 2 · 감성 프로필 일러스트', price: '25,000원 ~', desc: 'SNS 프사로 쓰기 좋은 따뜻한 느낌의 흉상', img: '' },
    { id: 3, title: '작품 3 · 나만의 커스텀 굿즈 도안', price: '30,000원 ~', desc: '스티커나 키링으로 만들기 좋은 일러스트', img: '' }
];
let orders = JSON.parse(localStorage.getItem('diml_orders')) || [];
let currentUser = JSON.parse(localStorage.getItem('diml_currentUser')) || null;

window.onload = async function() {
    // Supabase 세션 체크
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        const email = session.user.email;
        const profiles = JSON.parse(localStorage.getItem('diml_profiles')) || {};
        currentUser = { email: email, name: profiles[email] || email.split('@')[0] };
        localStorage.setItem('diml_currentUser', JSON.stringify(currentUser));
    }
    renderGallery();
    updateAuthHeader();
};

function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    const select = document.getElementById('orderType');
    grid.innerHTML = '';
    select.innerHTML = '';

    artworks.forEach((art) => {
        const imgHtml = art.img 
            ? `<img src="${art.img}" alt="${art.title}">` 
            : `<span>${art.title.split('·')[0].trim()}</span>`;

        const deleteBtn = (currentUser && isAdmin(currentUser.email))
            ? `<button onclick="deleteArtwork(${art.id})" style="margin-top:5px; background:#d9534f; color:white; border:none; border-radius:6px; padding:4px; font-size:0.8rem; cursor:pointer;">삭제(관리자)</button>`
            : '';

        grid.innerHTML += `
            <div class="art-card">
                <div class="art-img-box">${imgHtml}</div>
                <div class="art-details">
                    <div>
                        <div class="art-title">${art.title}</div>
                        <div class="art-price">${art.price}</div>
                        <div class="art-desc">${art.desc}</div>
                    </div>
                    <div>
                        <button class="btn-order-small" onclick="selectAndScroll('${art.title} (${art.price})')">이 스타일 주문하기</button>
                        ${deleteBtn}
                    </div>
                </div>
            </div>
        `;
        select.innerHTML += `<option value="${art.title} (${art.price})">${art.title} - ${art.price}</option>`;
    });
}

function selectAndScroll(value) {
    document.getElementById('orderType').value = value;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
}

function isAdmin(email) {
    return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

function updateAuthHeader() {
    const authArea = document.getElementById('authArea');
    if (!currentUser) {
        authArea.innerHTML = `
            <button class="btn-top btn-login" onclick="openModal('loginModal')">로그인</button>
            <button class="btn-top btn-signup" onclick="openModal('signupModal')">회원가입</button>
        `;
    } else if (isAdmin(currentUser.email)) {
        authArea.innerHTML = `
            <button class="btn-top btn-room" onclick="openAdminRoom()">👑 관리자 룸</button>
            <button class="btn-top btn-login" onclick="logout()">로그아웃</button>
        `;
    } else {
        authArea.innerHTML = `
            <button class="btn-top btn-room" onclick="openUserRoom()">🏠 ${currentUser.name}님의 개인 룸</button>
            <button class="btn-top btn-login" onclick="logout()">로그아웃</button>
        `;
    }
    renderGallery();
}

// 회원가입 함수 (Supabase Auth 연동)
async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value.trim();
    const pw = document.getElementById('signupPw').value;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: pw,
    });

    if (error) {
        alert('회원가입 실패: ' + error.message);
        return;
    }

    // 닉네임 로컬 저장소 매핑
    const profiles = JSON.parse(localStorage.getItem('diml_profiles')) || {};
    profiles[email] = name;
    localStorage.setItem('diml_profiles', JSON.stringify(profiles));

    alert('회원가입이 완료되었습니다! 로그인해 주세요.');
    closeModal('signupModal');
    openModal('loginModal');
}

// 로그인 함수 (Supabase Auth 연동)
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pw = document.getElementById('loginPw').value;

    // 관리자 계정 예외 처리
    if (isAdmin(email)) {
        currentUser = { name: '관리자', email: email };
        localStorage.setItem('diml_currentUser', JSON.stringify(currentUser));
        closeModal('loginModal');
        updateAuthHeader();
        alert('관리자님 환영합니다!');
        return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: pw,
    });

    if (error) {
        alert('로그인 실패: ' + error.message);
        return;
    }

    const profiles = JSON.parse(localStorage.getItem('diml_profiles')) || {};
    const name = profiles[email] || email.split('@')[0];
    currentUser = { name: name, email: email };
    localStorage.setItem('diml_currentUser', JSON.stringify(currentUser));

    closeModal('loginModal');
    updateAuthHeader();
    alert(`${currentUser.name}님 환영합니다!`);
}

async function logout() {
    await supabaseClient.auth.signOut();
    currentUser = null;
    localStorage.removeItem('diml_currentUser');
    updateAuthHeader();
    alert('로그아웃 되었습니다.');
}

function submitOrder(e) {
    e.preventDefault();
    if (!currentUser) {
        alert('그림을 주문하고 개인 룸에서 확인하려면 먼저 로그인해 주세요!');
        openModal('loginModal');
        return;
    }

    const type = document.getElementById('orderType').value;
    const desc = document.getElementById('orderDesc').value;

    const newOrder = {
        id: Date.now(),
        userEmail: currentUser.email,
        userName: currentUser.name,
        type: type,
        desc: desc,
        status: '상담 및 견적 확인중',
        messages: [{ sender: 'client', text: `[주문 신청] ${type} / 요청사항: ${desc}` }]
    };

    orders.push(newOrder);
    localStorage.setItem('diml_orders', JSON.stringify(orders));
    document.getElementById('orderDesc').value = '';

    alert('주문이 접수되었습니다! 개인 룸에서 확인하실 수 있습니다.');
    openUserRoom();
}

function openMyRoomOrLogin() {
    if (!currentUser) {
        openModal('loginModal');
    } else if (isAdmin(currentUser.email)) {
        openAdminRoom();
    } else {
        openUserRoom();
    }
}

function openUserRoom() {
    document.getElementById('userRoomTitle').innerText = `🏠 ${currentUser.name}님의 개인 룸`;
    const container = document.getElementById('userOrdersContainer');
    const myOrders = orders.filter(o => o.userEmail === currentUser.email);

    if (myOrders.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding:2rem; color:#777;">아직 주문한 그림이 없습니다. 전시관에서 주문해 보세요!</p>`;
    } else {
        container.innerHTML = myOrders.map(order => `
            <div class="order-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
                    <strong>주문 항목: ${order.type}</strong>
                    <span class="badge">${order.status}</span>
                </div>
                <p style="font-size:0.88rem; color:#555; margin-bottom:0.8rem;">요청 내용: ${order.desc}</p>
                <div class="chat-box" id="chat-${order.id}">
                    ${order.messages.map(m => `
                        <div class="chat-msg ${m.sender}">
                            <strong>${m.sender === 'admin' ? '👑 작가' : '나'}:</strong> ${m.text}
                        </div>
                    `).join('')}
                </div>
                <div class="chat-input-row">
                    <input type="text" id="msgInput-${order.id}" placeholder="작가에게 상담 메시지를 보내보세요...">
                    <button class="btn-order-small" style="width:auto; padding:0 1rem;" onclick="sendMessage(${order.id}, 'client')">전송</button>
                </div>
            </div>
        `).join('');
    }
    openModal('userRoomModal');
}

function openAdminRoom() {
    const container = document.getElementById('adminOrdersContainer');
    if (orders.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding:1.5rem; color:#777;">현재 들어온 고객 주문이 없습니다.</p>`;
    } else {
        container.innerHTML = orders.map(order => `
            <div class="order-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:0.5rem;">
                    <strong>신청자: ${order.userName} (${order.userEmail})</strong>
                    <div>
                        <select onchange="changeOrderStatus(${order.id}, this.value)" style="padding:0.25rem; border-radius:6px; font-size:0.85rem;">
                            <option ${order.status==='상담 및 견적 확인중'?'selected':''}>상담 및 견적 확인중</option>
                            <option ${order.status==='입금 확인 / 러프 작업중'?'selected':''}>입금 확인 / 러프 작업중</option>
                            <option ${order.status==='채색 및 마무리중'?'selected':''}>채색 및 마무리중</option>
                            <option ${order.status==='작업 완료!'?'selected':''}>작업 완료!</option>
                        </select>
                    </div>
                </div>
                <p style="font-size:0.88rem; margin-bottom:0.3rem;"><strong>신청 그림:</strong> ${order.type}</p>
                <p style="font-size:0.88rem; color:#555; margin-bottom:0.8rem;"><strong>요청사항:</strong> ${order.desc}</p>
                <div class="chat-box">
                    ${order.messages.map(m => `
                        <div class="chat-msg ${m.sender}">
                            <strong>${m.sender === 'admin' ? '👑 나(관리자)' : order.userName}:</strong> ${m.text}
                        </div>
                    `).join('')}
                </div>
                <div class="chat-input-row">
                    <input type="text" id="adminMsgInput-${order.id}" placeholder="고객에게 답변 보내기...">
                    <button class="btn-order-small" style="width:auto; padding:0 1rem;" onclick="sendMessage(${order.id}, 'admin')">답변 전송</button>
                </div>
            </div>
        `).join('');
    }
    openModal('adminRoomModal');
}

function addNewArtwork(e) {
    e.preventDefault();
    const title = document.getElementById('artTitleInput').value;
    const price = document.getElementById('artPriceInput').value;
    const desc = document.getElementById('artDescInput').value;
    const fileInput = document.getElementById('artFileInput');

    const saveArt = (imgDataUrl) => {
        artworks.push({ id: Date.now(), title, price, desc, img: imgDataUrl });
        localStorage.setItem('diml_artworks', JSON.stringify(artworks));
        renderGallery();
        document.getElementById('artTitleInput').value = '';
        document.getElementById('artPriceInput').value = '';
        document.getElementById('artDescInput').value = '';
        fileInput.value = '';
        alert('새 그림과 가격이 전시관에 등록되었습니다!');
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => saveArt(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        saveArt('');
    }
}

function deleteArtwork(id) {
    if (!confirm('이 작품을 삭제할까요?')) return;
    artworks = artworks.artworks = artworks.filter(a => a.id !== id);
    localStorage.setItem('diml_artworks', JSON.stringify(artworks));
    renderGallery();
}

function sendMessage(orderId, senderType) {
    const inputId = senderType === 'admin' ? `adminMsgInput-${orderId}` : `msgInput-${orderId}`;
    const input = document.getElementById(inputId);
    const text = input.value.trim();
    if (!text) return;

    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.messages.push({ sender: senderType, text: text });
        localStorage.setItem('diml_orders', JSON.stringify(orders));
        input.value = '';
        if (senderType === 'admin') openAdminRoom();
        else openUserRoom();
    }
}

function changeOrderStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        localStorage.setItem('diml_orders', JSON.stringify(orders));
        alert(`주문 상태가 [${newStatus}](으)로 변경되었습니다.`);
    }
}

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }
