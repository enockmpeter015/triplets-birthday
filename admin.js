document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const user = document.getElementById('adminUser').value.trim();
            const pass = document.getElementById('adminPass').value.trim();
            if (user === 'admin' && pass === 'ChangeMe123!') {
                localStorage.setItem('adminLoggedIn', 'true');
                window.location.href = 'admin.html';
            } else {
                const err = document.getElementById('errorMsg');
                if (err) err.style.display = 'block';
            }
        });
    }
});

if (document.getElementById('adminTableBody')) {
    if (localStorage.getItem('adminLoggedIn') !== 'true') window.location.href = 'admin_login.html';

    window.loadAdminData = function() {
        let members = JSON.parse(localStorage.getItem('members')) || [];
        let searchTerm = document.getElementById('searchInput') ? document.getElementById('searchInput').value.toLowerCase() : '';
        let totalPledge = 0, totalPaid = 0;
        const tbody = document.getElementById('adminTableBody');
        tbody.innerHTML = '';

        let filteredMembers = members.filter(m => m.name.toLowerCase().includes(searchTerm) || m.phone.includes(searchTerm));
        members.forEach(m => { totalPledge += m.pledge; totalPaid += m.paid; });

        document.getElementById('statTotal').textContent = members.length;
        document.getElementById('statPledge').textContent = `KSh ${totalPledge.toFixed(2)}`;
        document.getElementById('statPaid').textContent = `KSh ${totalPaid.toFixed(2)}`;
        document.getElementById('statBalance').textContent = `KSh ${(totalPledge - totalPaid).toFixed(2)}`;

        if (filteredMembers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No members found.</td></tr>';
            return;
        }

        filteredMembers.forEach((m) => {
            const originalIndex = members.findIndex(orig => orig.phone === m.phone);
            const balance = Math.max(0, m.pledge - m.paid);
            let actionHtml = '';
            
            if (balance > 0) {
                actionHtml = `<form onsubmit="recordPayment(event, ${originalIndex})"><input type="number" id="pay_${originalIndex}" min="1" max="${balance}" step="0.01" placeholder="Amount" required><button type="submit" class="gold-button">RECORD</button></form>`;
            } else if (m.pledge > 0) {
                actionHtml = `<span style="color:#55cc77; font-weight:bold; display:block; margin-bottom:10px;">FULLY PAID</span><a href="receipt.html?phone=${m.phone}" target="_blank" class="gold-button" style="display:block; text-align:center;">RECEIPT</a>`;
            } else {
                actionHtml = `<span style="color:#e3bd4c;">NO PLEDGE</span>`;
            }
            actionHtml += `<br><button class="delete-btn" onclick="deleteMember(${originalIndex})">DELETE</button>`;

            tbody.innerHTML += `<tr><td>${m.name}</td><td>${m.phone}</td><td>KSh ${m.pledge.toFixed(2)}</td><td>KSh ${m.paid.toFixed(2)}</td><td>KSh ${balance.toFixed(2)}</td><td>${actionHtml}</td></tr>`;
        });
    };

    window.loadAdminData();

    window.recordPayment = function(e, index) {
        e.preventDefault();
        const amount = parseFloat(document.getElementById(`pay_${index}`).value);
        let members = JSON.parse(localStorage.getItem('members'));
        if (amount > 0) { members[index].paid += amount; localStorage.setItem('members', JSON.stringify(members)); loadAdminData(); }
    };

    window.deleteMember = function(index) {
        if (confirm('Delete this member?')) {
            let members = JSON.parse(localStorage.getItem('members'));
            members.splice(index, 1);
            localStorage.setItem('members', JSON.stringify(members));
            loadAdminData();
        }
    };

    window.exportToCSV = function() {
        let members = JSON.parse(localStorage.getItem('members')) || [];
        if (members.length === 0) return alert("No data.");
        let csv = "data:text/csv;charset=utf-8,Name,Phone,Pledge,Paid,Balance\n";
        members.forEach(m => { csv += `"${m.name}","${m.phone}",${m.pledge},${m.paid},${Math.max(0, m.pledge - m.paid)}\n`; });
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csv));
        link.setAttribute("download", "members.csv");
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
    };
}

function logoutAdmin() { localStorage.removeItem('adminLoggedIn'); window.location.href = 'admin_login.html'; }