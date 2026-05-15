const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const statusMessage = document.getElementById('status-message');

function setStatusMessage(text) {
    if (statusMessage) {
        statusMessage.textContent = text;
    }
}

async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (loginMessage) {
        loginMessage.textContent = '';
    }

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        if (response.ok && data.auth) {
            localStorage.setItem('jwt-token', data.token);
            window.location.href = 'aluno.html';
            return;
        }

        if (loginMessage) {
            loginMessage.textContent = data.message || 'Usuário ou senha incorretos';
        } else {
            alert(data.message || 'Usuário ou senha incorretos');
        }
    } catch (error) {
        if (loginMessage) {
            loginMessage.textContent = 'Erro ao conectar com o servidor. Tente novamente.';
        } else {
            alert('Erro ao conectar com o servidor. Tente novamente.');
        }
        console.error('Login error:', error);
    }
}

if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}

const currentPage = window.location.pathname.split('/').pop();
const token = localStorage.getItem('jwt-token');

if (currentPage === 'aluno.html') {
    if (!token) {
        setStatusMessage('Você precisa fazer login. Redirecionando...');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        fetch('/validar', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error('Token inválido');
                }
                return res.json();
            })
            .then(() => {
                setStatusMessage('Acesso liberado. Bem-vindo!');
            })
            .catch(() => {
                localStorage.removeItem('jwt-token');
                setStatusMessage('Token inválido. Redirecionando ao login...');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            });
    }
}

if ((currentPage === '' || currentPage === 'index.html') && token) {
    window.location.href = 'aluno.html';
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('jwt-token');
        window.location.href = 'index.html';
    });
}
