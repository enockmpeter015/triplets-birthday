// ==========================================
// 1. REGISTRATION (register.html)
// ==========================================
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('fullname').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const pin = document.getElementById('pin').value.trim();

        let members = JSON.parse(localStorage.getItem('members')) || [];
        if (members.find(m => m.phone === phone)) return alert("This phone number is already registered.");

        members.push({ id: Date.now(), name: name, phone: phone, pin: pin, pledge: 0, paid: 0 });
        localStorage.setItem('members', JSON.stringify(members));
        localStorage.setItem('currentMember', phone); 
        
        alert("Registration successful! Logging you in...");
        window.location.href = 'member_dashboard.html';
    });
}

// ==========================================
// 2. MEMBER LOGIN (member_login.html)
// ==========================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const phone = document.getElementById('phone').value.trim();
        const pin = document.getElementById('pin').value.trim();

        let members = JSON.parse(localStorage.getItem('members')) || [];
        const member = members.find(m => m.phone === phone && m.pin === pin);

        if (member) {
            localStorage.setItem('currentMember', phone);
            window.location.href = 'member_dashboard.html';
        } else {
            const err = document.getElementById('errorMsg');
            if (err) { err.textContent = "Incorrect phone number or PIN."; err.style.display = 'block'; }
            else { alert("Incorrect phone number or PIN."); }
        }
    });
}

// ==========================================
// 3. MEMBER DASHBOARD (member_dashboard.html)
// ==========================================
if (document.getElementById('memName')) {
    const currentPhone = localStorage.getItem('currentMember');
    if (!currentPhone) window.location.href = 'member_login.html';
    else loadMemberData();

    function loadMemberData() {
        let members = JSON.parse(localStorage.getItem('members')) || [];
        const member = members.find(m => m.phone === currentPhone);
        if (!member) return logoutMember();

        document.getElementById('memName').textContent = member.name;
        document.getElementById('memPledge').textContent = `KSh ${member.pledge.toFixed(2)}`;
        document.getElementById('memPaid').textContent = `KSh ${member.paid.toFixed(2)}`;
        document.getElementById('memBalance').textContent = `KSh ${(member.pledge - member.paid).toFixed(2)}`;
        
        const progressBar = document.getElementById('pledgeProgress');
        if (progressBar) {
            let percentage = member.pledge > 0 ? (member.paid / member.pledge) * 100 : 0;
            progressBar.style.width = (percentage > 100 ? 100 : percentage) + "%";
        }
        const pledgeInput = document.getElementById('pledgeInput');
        if (pledgeInput) pledgeInput.value = member.pledge > 0 ? member.pledge : '';
    }

    const pledgeForm = document.getElementById('pledgeForm');
    if (pledgeForm) {
        pledgeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newPledge = parseFloat(document.getElementById('pledgeInput').value);
            if (isNaN(newPledge) || newPledge < 0) return alert("Please enter a valid amount.");

            let members = JSON.parse(localStorage.getItem('members')) || [];
            const index = members.findIndex(m => m.phone === currentPhone);
            
            if (index > -1) {
                members[index].pledge = newPledge;
                localStorage.setItem('members', JSON.stringify(members));
                if (typeof confetti === 'function') confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#d4af37', '#f5df91', '#ffffff'] });
                setTimeout(() => { alert('Pledge saved successfully!'); loadMemberData(); }, 500);
            }
        });
    }
}

function logoutMember() { localStorage.removeItem('currentMember'); window.location.href = 'member_login.html'; }