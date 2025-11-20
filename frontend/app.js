const API_BASE = 'http://localhost:5000/api/v1';

let currentToken = localStorage.getItem('token');
let currentUser = null;

// Check if user is already logged in
if (currentToken) {
    checkAuth();
}

function showMessage(message, type, elementId = 'message') {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
    messageEl.classList.remove('hidden');
    
    setTimeout(() => {
        messageEl.classList.add('hidden');
    }, 5000);
}

function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

async function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentToken = data.data.token;
            currentUser = data.data.user;
            localStorage.setItem('token', currentToken);
            showMessage('Login successful!', 'success');
            showTasksSection();
        } else {
            showMessage(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error');
    }
}

async function register() {
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    if (!email || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Registration successful! Please login.', 'success');
            showLogin();
            // Clear form
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
        } else {
            showMessage(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error');
    }
}

async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.data;
            showTasksSection();
        } else {
            logout();
        }
    } catch (error) {
        logout();
    }
}

// Update showTasksSection to include admin button
function showTasksSection() {
    document.getElementById('authSection').classList.add('hidden');
    document.getElementById('tasksSection').classList.remove('hidden');
    
    // Add admin button if user is admin
    const header = document.querySelector('#tasksSection h2');
    if (currentUser.role === 'admin') {
        header.innerHTML = `
            My Tasks 
            <button onclick="loadAllTasks()" style="background: #9b59b6; font-size: 14px; padding: 5px 10px;">
                👑 View All Tasks
            </button>
        `;
    }
    
    loadTasks();
}

function logout() {
    currentToken = null;
    currentUser = null;
    localStorage.removeItem('token');
    document.getElementById('authSection').classList.remove('hidden');
    document.getElementById('tasksSection').classList.add('hidden');
    // Clear forms
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

// Add this function to load all tasks for admin
async function loadAllTasks() {
    try {
        const response = await fetch(`${API_BASE}/tasks/all`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayTasks(data.data, true); // true means show all tasks
        } else {
            showMessage(data.message || 'Failed to load all tasks', 'error', 'taskMessage');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error', 'taskMessage');
    }
}

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayTasks(data.data);
        } else {
            showMessage(data.message || 'Failed to load tasks', 'error', 'taskMessage');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error', 'taskMessage');
    }
}

// Update displayTasks function
function displayTasks(tasks, showAll = false) {
    const tasksList = document.getElementById('tasksList');
    
    if (tasks.length === 0) {
        tasksList.innerHTML = '<p>No tasks found. Create your first task!</p>';
        return;
    }
    
    // Add admin header if showing all tasks
    if (showAll && currentUser.role === 'admin') {
        tasksList.innerHTML = `
            <div style="background: #e3f2fd; padding: 10px; border-radius: 5px; margin-bottom: 15px;">
                <strong>👑 Admin View - All Users' Tasks</strong>
                <button onclick="loadTasks()" style="float: right;">View My Tasks</button>
            </div>
        `;
    }
    
    tasksList.innerHTML += tasks.map(task => `
        <div class="task-item">
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-status status-${task.status}">${task.status.replace('_', ' ').toUpperCase()}</div>
            </div>
            <div class="task-description">${task.description || 'No description'}</div>
            <div style="margin-top: 10px; font-size: 12px; color: #666;">
                Created: ${new Date(task.created_at).toLocaleDateString()}
                ${task.user_email ? ` • Owner: ${task.user_email}` : ''}
                ${task.user_id === currentUser.id ? ' (Your task)' : ''}
            </div>
            <div style="margin-top: 10px;">
                <button onclick="updateTask(${task.id})">Update</button>
                <button onclick="deleteTask(${task.id})" style="background: #e74c3c;">Delete</button>
            </div>
        </div>
    `).join('');
}

async function createTask() {
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const status = document.getElementById('taskStatus').value;
    
    if (!title) {
        showMessage('Title is required', 'error', 'taskMessage');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ title, description, status })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Task created successfully!', 'success', 'taskMessage');
            // Clear form
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDescription').value = '';
            document.getElementById('taskStatus').value = 'pending';
            // Reload tasks
            loadTasks();
        } else {
            showMessage(data.message || 'Failed to create task', 'error', 'taskMessage');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error', 'taskMessage');
    }
}

async function updateTask(taskId) {
    const newTitle = prompt('Enter new title:');
    const newDescription = prompt('Enter new description:');
    const newStatus = prompt('Enter new status (pending/in_progress/completed):');
    
    if (!newTitle || !newStatus) {
        showMessage('Title and status are required', 'error', 'taskMessage');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ 
                title: newTitle, 
                description: newDescription,
                status: newStatus 
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Task updated successfully!', 'success', 'taskMessage');
            loadTasks();
        } else {
            showMessage(data.message || 'Failed to update task', 'error', 'taskMessage');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error', 'taskMessage');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Task deleted successfully!', 'success', 'taskMessage');
            loadTasks();
        } else {
            showMessage(data.message || 'Failed to delete task', 'error', 'taskMessage');
        }
    } catch (error) {
        showMessage('Network error: ' + error.message, 'error', 'taskMessage');
    }
}