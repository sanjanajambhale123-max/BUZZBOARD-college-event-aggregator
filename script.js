document.addEventListener('DOMContentLoaded', () => {
    // Backend API Configuration
    const API_BASE = 'http://localhost:3002/api';
    let authToken = localStorage.getItem('buzzboard_token');

    let allEvents = [];
    let currentUser = null;
    let notifications = [];
    let editingEventId = null;
    let eventToDeleteId = null;
    let eventToRegisterId = null;

    const initialEvents = [
        { id: 1, title: 'InnovateX 2025 Tech Fest', department: 'Computer Science Dept.', date: '2025-10-15', time: '09:00', location: 'Main Auditorium', type: 'Fest', registrations: 287, description: 'A grand tech fest featuring coding competitions, robotics workshops, and guest lectures from industry leaders. A must-attend for all tech enthusiasts!', image: 'https://placehold.co/600x400/6366f1/ffffff?text=InnovateX' },
        { id: 2, title: 'Mechanical Engineering Workshop', department: 'Mechanical Dept.', date: '2025-10-20', time: '10:00', location: 'Workshop Block B', type: 'Workshop', registrations: 95, description: 'Hands-on workshop on the latest advancements in automotive engineering. Limited seats available. Get practical experience with modern tools and techniques.', image: 'https://placehold.co/600x400/f59e0b/ffffff?text=Workshop' },
        { id: 3, title: 'Summer Internship Fair', department: 'Placement Cell', date: '2025-11-01', time: '11:00', location: 'College Gymnasium', type: 'Internship', registrations: 742, description: 'Connect with top companies offering summer internships. Bring your resumes and dress to impress. Your career starts here!', image: 'https://placehold.co/600x400/10b981/ffffff?text=Internships' },
        { id: 4, title: 'Annual Cultural Fest "AURA"', department: 'Student Council', date: '2025-11-10', time: '17:00', location: 'Main College Ground', type: 'Fest', registrations: 0, description: 'Experience a vibrant celebration of art, music, and dance. Featuring live bands, dance competitions, food stalls, and much more.', image: 'https://placehold.co/600x400/ec4899/ffffff?text=AURA+Fest' },
        { id: 5, title: 'National Level Debate Competition', department: 'Literary Club', date: '2025-10-25', time: '13:00', location: 'Seminar Hall 1', type: 'Competition', registrations: 48, description: 'Sharpen your arguments and battle with words. Exciting prizes to be won for the best speakers. Topics will be given on the spot.', image: 'https://placehold.co/600x400/ef4444/ffffff?text=Debate' },
        { id: 6, title: 'Seminar on AI & Machine Learning', department: 'IT Department', date: '2025-09-22', time: '14:00', location: 'Smart Classroom 3', type: 'Seminar', registrations: 153, description: 'An insightful seminar by Dr. Alisha Verma on the future of Artificial Intelligence and its impact on various industries. Includes a Q&A session.', image: 'https://placehold.co/600x400/3b82f6/ffffff?text=AI+Seminar' }
    ];

    // DOM Elements
    const welcomeView = document.getElementById('welcomeView');
    const mainApp = document.getElementById('mainApp');
    const showLoginBtn = document.getElementById('showLoginBtn');
    const showSignupBtn = document.getElementById('showSignupBtn');
    const loginModalBackdrop = document.getElementById('loginModalBackdrop');
    const signupModalBackdrop = document.getElementById('signupModalBackdrop');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const userActions = document.getElementById('userActions');
    const studentView = document.getElementById('studentView');
    const adminView = document.getElementById('adminView');
    const eventGrid = document.getElementById('eventGrid');
    const noResults = document.getElementById('noResults');
    const searchInput = document.getElementById('search');
    const filterButtonsContainer = document.getElementById('filter-buttons');
    const eventDetailModalBackdrop = document.getElementById('eventDetailModalBackdrop');
    const eventDetailModal = document.getElementById('eventDetailModal');
    const createEventBtn = document.getElementById('createEventBtn');
    const eventFormModalBackdrop = document.getElementById('eventFormModalBackdrop');
    const eventForm = document.getElementById('eventForm');
    const adminEventList = document.getElementById('adminEventList');
    const generateDescriptionBtn = document.getElementById('generateDescriptionBtn');
    const editProfileModalBackdrop = document.getElementById('editProfileModalBackdrop');
    const settingsModalBackdrop = document.getElementById('settingsModalBackdrop');
    const profileView = document.getElementById('profileView');
    const backToEventsBtn = document.getElementById('backToEventsBtn');
    const showEditProfileModalBtn = document.getElementById('showEditProfileModalBtn');
    const editProfileForm = document.getElementById('editProfileForm');
    const settingsForm = document.getElementById('settingsForm');
    const notificationsView = document.getElementById('notificationsView');
    const backToEventsFromNotifBtn = document.getElementById('backToEventsFromNotifBtn');
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    const notificationPageList = document.getElementById('notificationPageList');
    const showCreateNotificationBtn = document.getElementById('showCreateNotificationBtn');
    const createNotificationModalBackdrop = document.getElementById('createNotificationModalBackdrop');
    const createNotificationForm = document.getElementById('createNotificationForm');
    const deleteConfirmModalBackdrop = document.getElementById('deleteConfirmModalBackdrop');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const completeProfileModalBackdrop = document.getElementById('completeProfileModalBackdrop');
    const completeProfileForm = document.getElementById('completeProfileForm');
    const registerConfirmModalBackdrop = document.getElementById('registerConfirmModalBackdrop');
    const confirmRegisterBtn = document.getElementById('confirmRegisterBtn');
    const cancelRegisterBtn = document.getElementById('cancelRegisterBtn');
    const registeredUsersModalBackdrop = document.getElementById('registeredUsersModalBackdrop');


    // --- Gemini API Call ---
    async function callGeminiAPI(prompt) {
        const apiKey = "AIzaSyAI-eGi0XOYbao7hp8JcaNwGMH8p-5PVSE";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`API call failed with status: ${response.status}`);
            }

            const result = await response.json();
            const candidate = result.candidates?.[0];

            if (candidate && candidate.content?.parts?.[0]?.text) {
                return candidate.content.parts[0].text;
            } else {
                throw new Error("Invalid response structure from API.");
            }
        } catch (error) {
            console.error("Gemini API Error:", error);
            return "AI is currently unavailable. Please write a description manually.";
        }
    }


    // --- UTILS ---
    const showToast = (message, isError = false) => {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        toast.classList.toggle('bg-red-500', isError);
        toast.classList.toggle('bg-green-500', !isError);
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 5000);
    };

    const formatDate = (dateString) => new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    const formatTime = (timeString) => {
        if (!timeString) return '';
        const [hour, minute] = timeString.split(':');
        const date = new Date();
        date.setHours(hour, minute);
        return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: 'numeric', hour12: true });
    };
    const getStatus = (dateString) => {
        const eventDate = new Date(dateString);
        const today = new Date();
        today.setHours(0,0,0,0);
        if (eventDate < today) return { text: 'Completed', color: 'bg-gray-100 text-gray-800' };
        if (eventDate.getTime() === today.getTime()) return { text: 'Ongoing', color: 'bg-red-100 text-red-800' };
        return { text: 'Upcoming', color: 'bg-green-100 text-green-800' };
    };

    // --- AUTH ---
    const getCurrentUser = () => JSON.parse(sessionStorage.getItem('buzzboard_user'));
    const setCurrentUser = (user) => {
        sessionStorage.setItem('buzzboard_user', JSON.stringify(user));
        currentUser = user;
    };
    const logout = () => {
        localStorage.removeItem('buzzboard_token');
        sessionStorage.removeItem('buzzboard_user');
        sessionStorage.removeItem('buzzboard_viewed_events');
        sessionStorage.removeItem('buzzboard_has_unread');
        authToken = null;
        currentUser = null;
        showWelcomeView();
    };
    
    // API Helper
    const apiCall = async (endpoint, options = {}) => {
        const config = {
            headers: { 'Content-Type': 'application/json' },
            ...options
        };
        if (authToken) config.headers['x-auth-token'] = authToken;
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        return response.json();
    };
     // --- ACTIVITY TRACKING ---
    const getRecentlyViewed = () => JSON.parse(sessionStorage.getItem('buzzboard_viewed_events')) || [];
    const addRecentlyViewed = (eventId) => {
        let viewed = getRecentlyViewed();
        viewed = viewed.filter(id => id !== eventId);
        viewed.unshift(eventId);
        const recentlyViewed = viewed.slice(0, 5);
        sessionStorage.setItem('buzzboard_viewed_events', JSON.stringify(recentlyViewed));
    };

    // --- RENDERING ---
    const renderEvents = (eventList) => {
        eventGrid.innerHTML = '';
        noResults.classList.toggle('hidden', eventList.length > 0);
        eventList.sort((a,b) => new Date(a.date) - new Date(b.date));
        eventList.forEach(event => {
            const status = getStatus(event.date);
            eventGrid.innerHTML += `
                <div class="bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col">
                    <img src="${event.image}" alt="${event.title}" class="w-full h-48 object-cover" onerror="this.onerror=null;this.src='https://placehold.co/600x400/cccccc/ffffff?text=Image+Error';">
                    <div class="p-6 flex-grow flex flex-col">
                        <div class="flex justify-between items-start">
                            <span class="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">${event.type}</span>
                            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full ${status.color}">${status.text}</span>
                        </div>
                        <h3 class="mt-4 text-xl font-bold text-gray-900">${event.title}</h3>
                        <p class="text-sm text-gray-500 mt-1">${event.department}</p>
                        <div class="mt-4 flex items-center text-gray-600 text-sm space-x-4">
                            <div class="flex items-center space-x-1.5"><i data-lucide="calendar" class="h-4 w-4"></i><span>${formatDate(event.date)}</span></div>
                            <div class="flex items-center space-x-1.5"><i data-lucide="clock" class="h-4 w-4"></i><span>${formatTime(event.time)}</span></div>
                        </div>
                        <div class="mt-6 flex-grow"></div>
                        <div class="flex space-x-2 mt-4">
                            <button data-event-id="${event.id}" class="view-details-btn flex-1 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors">View Details</button>
                            <button data-event-id="${event.id}" class="quick-summary-btn bg-gray-200 text-gray-700 p-2 rounded-md hover:bg-gray-300 transition-colors" title="Quick Summary">✨</button>
                        </div>
                    </div>
                </div>`;
        });
        lucide.createIcons();
    };
    
    const renderAdminList = () => {
        if (!adminEventList) return;
        adminEventList.innerHTML = '';
        allEvents.sort((a,b) => new Date(b.date) - new Date(a.date));
        allEvents.forEach(event => {
            const status = getStatus(event.date);
            adminEventList.innerHTML += `
                <tr>
                    <td class="px-6 py-4 whitespace-nowrap"><div class="text-sm font-medium text-gray-900">${event.title}</div><div class="text-sm text-gray-500">${event.department}</div></td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatDate(event.date)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        <button data-event-id="${event.id}" class="view-registrations-btn text-indigo-600 hover:underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed" ${event.registrations === 0 ? 'disabled' : ''}>
                            ${event.registrations.toLocaleString()}
                        </button>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap"><span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status.color}">${status.text}</span></td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button data-event-id="${event.id}" class="edit-event-btn text-indigo-600 hover:text-indigo-900">Edit</button>
                        <button data-event-id="${event.id}" class="delete-event-btn text-red-600 hover:text-red-900">Delete</button>
                    </td>
                </tr>`;
        });
    };

    const updateAnalytics = () => {
        const totalEvents = allEvents.length;
        const totalRegistrations = allEvents.reduce((sum, event) => sum + (event.registeredUsers ? event.registeredUsers.length : 0), 0);
        const engagementRate = totalEvents > 0 ? Math.round((totalRegistrations / (totalEvents * 200)) * 100) : 0; // Dummy calculation
        document.getElementById('totalEventsStat').textContent = totalEvents;
        document.getElementById('totalRegistrationsStat').textContent = totalRegistrations.toLocaleString();
        document.getElementById('engagementRateStat').textContent = `${engagementRate}%`;
    };

    const renderHeader = () => {
        const isAdmin = currentUser.role === 'Dept Head' || currentUser.role === 'Faculty';
        userActions.innerHTML = (isAdmin ? `
            <div class="flex items-center space-x-2">
                <span class="text-sm font-medium text-gray-600 hidden sm:inline">Student View</span>
                <label class="toggle-switch"><input type="checkbox" id="viewToggle" checked><span class="slider"></span></label>
                <span class="text-sm font-medium text-gray-600 hidden sm:inline">Admin View</span>
            </div>
            <div class="h-6 border-l border-gray-300 hidden sm:block"></div>` : '') +
            `<!-- Notification Bell -->
            <div class="relative">
                <button id="notificationBtn" type="button" class="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    <span class="sr-only">Open notifications</span>
                    <i data-lucide="bell" class="h-5 w-5 text-gray-600"></i>
                    <div id="notificationDot" class="notification-dot hidden"></div>
                </button>
                <div id="notificationDropdown" class="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none hidden" role="menu" aria-orientation="vertical">
                    <div class="p-2 border-b flex justify-between items-center">
                        <h4 class="font-semibold text-gray-800 px-2">Notifications</h4>
                    </div>
                    <ul id="notificationList" class="py-1 max-h-80 overflow-y-auto"></ul>
                    <div class="p-2 border-t">
                        <button id="viewAllNotifsBtn" class="w-full text-center text-sm text-indigo-600 font-semibold hover:underline py-1">View All Notifications</button>
                    </div>
                </div>
            </div>
            <!-- User Menu -->
            <div class="relative">
                <button id="moreOptionsBtn" type="button" class="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                     <span class="sr-only">Open user menu</span>
                     <i data-lucide="more-vertical" class="h-5 w-5 text-gray-600"></i>
                </button>
                <div id="moreOptionsDropdown" class="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none hidden" role="menu" aria-orientation="vertical">
                    <div class="py-1" role="none">
                        <div class="px-4 py-2 border-b">
                            <p class="text-sm text-gray-500" role="none">Signed in as</p>
                            <p class="text-sm font-medium text-gray-800 truncate" role="none">${currentUser.username}</p>
                        </div>
                        <a href="#" id="editProfileBtn" class="text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">Profile</a>
                        <a href="#" id="settingsBtn" class="text-gray-700 block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">Settings</a>
                    </div>
                    <div class="py-1" role="none">
                        <a href="#" id="logoutBtn" class="text-red-600 block w-full text-left px-4 py-2 text-sm hover:bg-red-50" role="menuitem">Logout</a>
                    </div>
                </div>
            </div>`;

        lucide.createIcons();
        
        const hasUnread = sessionStorage.getItem('buzzboard_has_unread') === 'true';
        document.getElementById('notificationDot').classList.toggle('hidden', !hasUnread);

        if(document.getElementById('logoutBtn')) document.getElementById('logoutBtn').addEventListener('click', logout);
        if(document.getElementById('viewToggle')) document.getElementById('viewToggle').addEventListener('change', (e) => {
            studentView.classList.toggle('hidden', e.target.checked);
            adminView.classList.toggle('hidden', !e.target.checked);
        });
        
        const notificationBtn = document.getElementById('notificationBtn');
        const notificationDropdown = document.getElementById('notificationDropdown');
        if(notificationBtn) notificationBtn.addEventListener('click', () => {
            notificationDropdown.classList.toggle('hidden');
            if(!notificationDropdown.classList.contains('hidden')) {
                const latestId = localStorage.getItem('buzzboard_latest_notif_id') || '0';
                localStorage.setItem('buzzboard_last_read_notif_' + currentUser.email, latestId);
                sessionStorage.setItem('buzzboard_has_unread', 'false');
                document.getElementById('notificationDot').classList.add('hidden');
            }
        });
        
        if(document.getElementById('viewAllNotifsBtn')) document.getElementById('viewAllNotifsBtn').addEventListener('click', (e) => {
            e.preventDefault();
            showNotificationsView();
            notificationDropdown.classList.add('hidden');
        });


        if(document.getElementById('moreOptionsBtn')) document.getElementById('moreOptionsBtn').addEventListener('click', () => {
            document.getElementById('moreOptionsDropdown').classList.toggle('hidden');
        });
        if(document.getElementById('editProfileBtn')) document.getElementById('editProfileBtn').addEventListener('click', (e) => {
            e.preventDefault();
            showProfileView();
            document.getElementById('moreOptionsDropdown').classList.add('hidden');
        });
        if(document.getElementById('settingsBtn')) document.getElementById('settingsBtn').addEventListener('click', (e) => {
            e.preventDefault();
            populateSettingsForm();
            settingsModalBackdrop.classList.add('show');
            settingsModalBackdrop.querySelector('.modal').classList.add('show');
            document.getElementById('moreOptionsDropdown').classList.add('hidden');
        });
    };

    const renderProfileView = () => {
        document.getElementById('profileName').textContent = currentUser.fullName || currentUser.username;
        document.getElementById('profileEmail').textContent = currentUser.email;
        document.getElementById('profileRole').textContent = currentUser.role;
        document.getElementById('profileUsername').textContent = currentUser.username || 'Not set';
        document.getElementById('profileGender').textContent = currentUser.gender || 'Not set';
        document.getElementById('profileDepartment').textContent = currentUser.department || 'Not set';
        document.getElementById('profileLocation').textContent = currentUser.location || 'Not set';

        const courseWrapper = document.getElementById('profileCourseWrapper');
        if (currentUser.role === 'Student') {
            document.getElementById('profileCourse').textContent = currentUser.course || 'Not set';
            courseWrapper.classList.remove('hidden');
        } else {
            courseWrapper.classList.add('hidden');
        }

        const registeredList = document.getElementById('registeredEventsList');
        const recentlyViewedList = document.getElementById('recentlyViewedList');
        registeredList.innerHTML = '';
        recentlyViewedList.innerHTML = '';

        const registeredEventIds = currentUser.registeredEvents || [];
        const registeredEventObjects = registeredEventIds
            .map(id => allEvents.find(event => event.id === id))
            .filter(event => event);

        if (registeredEventObjects.length > 0) {
            registeredEventObjects.forEach(event => {
                registeredList.innerHTML += `
                    <div class="bg-white p-4 rounded-lg shadow-sm border flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
                        <div>
                            <p class="font-bold text-gray-800">${event.title}</p>
                            <p class="text-sm text-gray-500">${formatDate(event.date)} - ${event.type}</p>
                        </div>
                        <div class="flex items-center space-x-2">
                            <button data-event-id="${event.id}" class="view-details-btn whitespace-nowrap bg-indigo-100 text-indigo-700 font-semibold py-1 px-3 rounded-md text-sm hover:bg-indigo-200">View Event</button>
                        </div>
                    </div>`;
            });
        } else {
             registeredList.innerHTML = '<p class="text-gray-500">You haven\'t registered for any upcoming events.</p>';
        }

        const viewedEventIds = getRecentlyViewed();
        if (viewedEventIds.length > 0) {
            viewedEventIds.forEach(eventId => {
                const event = allEvents.find(e => e.id === eventId);
                if (event) {
                     recentlyViewedList.innerHTML += `
                        <div class="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center">
                            <div>
                                <p class="font-bold text-gray-800">${event.title}</p>
                                <p class="text-sm text-gray-500">${formatDate(event.date)} - ${event.type}</p>
                            </div>
                           <button data-event-id="${event.id}" class="view-details-btn whitespace-nowrap bg-indigo-100 text-indigo-700 font-semibold py-1 px-3 rounded-md text-sm hover:bg-indigo-200">View Event</button>
                        </div>`;
                }
            });
        } else {
            recentlyViewedList.innerHTML = '<p class="text-gray-500">No recently viewed events.</p>';
        }
    };
    
    const generateNotifications = () => {
        notifications = JSON.parse(localStorage.getItem('buzzboard_notifications')) || [];
        const sortedEvents = [...allEvents].sort((a, b) => b.id - a.id);
        
        sortedEvents.forEach(event => {
            const notifId = `new-${event.id}`;
            if (!notifications.find(n => n.id === notifId)) {
                const newNotif = {
                    id: notifId, type: 'New Event',
                    icon: 'sparkles', color: 'text-amber-500', title: 'New Event Posted!',
                    message: `A new event, <strong>${event.title}</strong>, has just been announced.`, time: 'Just now'
                };
                notifications.unshift(newNotif);
            }
        });
        
        localStorage.setItem('buzzboard_notifications', JSON.stringify(notifications));
    };
    
    const renderNotificationDropdown = () => {
        const list = document.getElementById('notificationList');
        list.innerHTML = '';
         if (notifications.length > 0) {
            notifications.slice(0, 4).forEach(n => {
                list.innerHTML += `
                     <li>
                        <a href="#" class="flex items-start px-3 py-2 hover:bg-gray-100">
                            <div class="flex-shrink-0 pt-1"><i data-lucide="${n.icon}" class="h-5 w-5 ${n.color}"></i></div>
                            <div class="ml-3 w-full overflow-hidden">
                                <p class="text-sm text-gray-700">${n.message}</p>
                                <p class="text-xs text-gray-400">${n.time}</p>
                            </div>
                        </a>
                    </li>`;
            });
        } else {
            list.innerHTML = `<li class="p-4 text-center text-sm text-gray-500">No new notifications.</li>`;
        }
        lucide.createIcons();
    };

    const renderNotificationPage = () => {
        notificationPageList.innerHTML = '';
        const renderSection = (title, notifs) => {
            if (notifs.length === 0) return '';
            return `
                <section>
                    <h3 class="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b">${title}</h3>
                    <div class="space-y-4">
                        ${notifs.map(n => `<div class="bg-white p-4 rounded-lg shadow-sm border flex items-start space-x-4">
                                <div class="flex-shrink-0 pt-1"><i data-lucide="${n.icon}" class="h-6 w-6 ${n.color}"></i></div>
                                <div>
                                    <p class="font-semibold text-gray-800">${n.title}</p>
                                    <p class="text-sm text-gray-600">${n.message}</p>
                                    <p class="text-xs text-gray-400 mt-1">${n.time}</p>
                                </div>
                            </div>`).join('')}
                    </div>
                </section>`;
        };
        const newEventNotifs = notifications.filter(n => n.type === 'New Event' || n.type === 'Announcement');
        notificationPageList.innerHTML += renderSection('Announcements & New Events', newEventNotifs);
        if (notificationPageList.innerHTML === '') {
            notificationPageList.innerHTML = `<div class="text-center py-16">
                <i data-lucide="bell-off" class="mx-auto h-16 w-16 text-gray-400"></i>
                <h3 class="mt-2 text-xl font-semibold text-gray-900">All Caught Up!</h3>
                <p class="mt-1 text-gray-500">You have no new notifications.</p>
            </div>`;
        }
        lucide.createIcons();
    };

    // --- APP FLOW ---
    const showWelcomeView = () => {
        welcomeView.classList.remove('hidden');
        mainApp.classList.add('hidden');
    };

    const showMainApp = () => {
        welcomeView.classList.add('hidden');
        mainApp.classList.remove('hidden');
        profileView.classList.add('hidden');
        notificationsView.classList.add('hidden');
        generateNotifications();
        renderHeader();
        renderNotificationDropdown();
        if (currentUser.role === 'Dept Head' || currentUser.role === 'Faculty') {
            studentView.classList.add('hidden');
            adminView.classList.remove('hidden');
            renderAdminList();
            updateAnalytics();
        } else {
            studentView.classList.remove('hidden');
            adminView.classList.add('hidden');
        }
        filterAndSearch();
    };

    const showProfileView = () => {
        studentView.classList.add('hidden');
        adminView.classList.add('hidden');
        notificationsView.classList.add('hidden');
        profileView.classList.remove('hidden');
        renderProfileView();
    };
    
    const showNotificationsView = () => {
        studentView.classList.add('hidden');
        adminView.classList.add('hidden');
        profileView.classList.add('hidden');
        notificationsView.classList.remove('hidden');
        const createBtn = document.getElementById('showCreateNotificationBtn');
        const isAdmin = currentUser.role === 'Dept Head' || currentUser.role === 'Faculty';
        createBtn.classList.toggle('hidden', !isAdmin);
        renderNotificationPage();
    };

    const promptProfileCompletion = () => {
        closeAllModals();
        document.getElementById('completeFullName').value = currentUser.fullName || currentUser.username;
        document.getElementById('completeUsername').value = currentUser.username;
        const courseWrapper = document.getElementById('completeCourseWrapper');
        if (currentUser.role === 'Student') {
            courseWrapper.classList.remove('hidden');
        } else {
            courseWrapper.classList.add('hidden');
        }
        completeProfileModalBackdrop.classList.add('show');
        completeProfileModalBackdrop.querySelector('.modal').classList.add('show');
    };
    
    // --- EVENT HANDLERS ---
    const handleSignup = async (e) => {
        e.preventDefault();
        const email = signupForm.signupEmail.value;
        const username = signupForm.signupUsername.value;
        const role = signupForm.signupRole.value;
        const password = signupForm.signupPassword.value;
        const errorEl = document.getElementById('signupError');
        
        // Clear previous errors
        errorEl.classList.add('hidden');
        
        if (password !== signupForm.confirmPassword.value) {
            errorEl.textContent = "Passwords do not match.";
            errorEl.classList.remove('hidden');
            return;
        }
        
        // For now, use localStorage until backend is fully connected
        const users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        if (users.find(u => u.email === email)) {
            errorEl.textContent = "An account with this email already exists.";
            errorEl.classList.remove('hidden');
            return;
        }
        
        const newUser = { 
            email, username, role, password: "hashed_" + password, fullName: username,
            isProfileComplete: false, gender: '', department: '', course: '', location: '',
            registeredEvents: [],
            settings: { notifications: { newEvent: true, reminders: true }, emails: { newsletter: true, recommendations: false } }
        };
        
        users.push(newUser);
        localStorage.setItem('buzzboard_users', JSON.stringify(users));
        setCurrentUser(newUser);
        closeAllModals();
        promptProfileCompletion();
    };

    const handleLogin = (e) => {
        e.preventDefault();
        const users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const email = loginForm.loginEmail.value;
        const password = "hashed_" + loginForm.loginPassword.value;
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            setCurrentUser(user);
            closeAllModals();
            if (user.isProfileComplete !== false) {
                checkUnreadNotifications();
                showMainApp();
                showToast(`Welcome back, ${user.username}!`);
            } else {
                promptProfileCompletion();
            }
        } else {
            document.getElementById('loginError').classList.remove('hidden');
        }
    };

    const handleRegistrationToggle = (eventId) => {
        if (!currentUser.registeredEvents) currentUser.registeredEvents = [];
        const isRegistered = currentUser.registeredEvents.includes(eventId);
        if (isRegistered) return;

        // Update user's registrations
        currentUser.registeredEvents.push(eventId);
        setCurrentUser(currentUser);
        let users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex].registeredEvents = currentUser.registeredEvents;
            localStorage.setItem('buzzboard_users', JSON.stringify(users));
        }

        // Update event's registration count and user list
        const eventIndex = allEvents.findIndex(e => e.id === eventId);
        if (eventIndex > -1) {
            if (!allEvents[eventIndex].registeredUsers) {
                allEvents[eventIndex].registeredUsers = [];
            }
            allEvents[eventIndex].registeredUsers.push(currentUser.email);
            allEvents[eventIndex].registrations = allEvents[eventIndex].registeredUsers.length;
            localStorage.setItem('buzzboard_events', JSON.stringify(allEvents));
        }
        
        showToast('Successfully registered for the event!');
        const openModalRegisterBtn = eventDetailModal.querySelector(`.toggle-register-btn[data-event-id="${eventId}"]`);
        if (openModalRegisterBtn) {
            openModalRegisterBtn.disabled = true;
            openModalRegisterBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
            openModalRegisterBtn.classList.add('bg-gray-400', 'cursor-not-allowed');
            openModalRegisterBtn.innerHTML = `<i data-lucide="check-circle" class="h-5 w-5"></i><span>Registered</span>`;
            lucide.createIcons();
        }

        if (!profileView.classList.contains('hidden')) renderProfileView();
        if (!adminView.classList.contains('hidden')) {
            renderAdminList();
            updateAnalytics();
        }
    };

    const handleInitialProfileSubmit = (e) => {
        e.preventDefault();
        currentUser.fullName = document.getElementById('completeFullName').value;
        currentUser.username = document.getElementById('completeUsername').value;
        currentUser.gender = document.getElementById('completeGender').value;
        currentUser.department = document.getElementById('completeDepartment').value;
        currentUser.location = document.getElementById('completeLocation').value;
        if(currentUser.role === 'Student') currentUser.course = document.getElementById('completeCourse').value;
        currentUser.isProfileComplete = true;
        setCurrentUser(currentUser); 
        
        let users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex] = {...users[userIndex], ...currentUser};
            localStorage.setItem('buzzboard_users', JSON.stringify(users));
        }
        closeAllModals();
        checkUnreadNotifications();
        showMainApp();
        showToast('Profile setup complete. Welcome!');
    };
    
    const handleCreateNotification = (e) => {
        e.preventDefault();
        const title = createNotificationForm.notificationTitle.value;
        const message = createNotificationForm.notificationMessage.value;
        const newNotifId = Date.now();
        const newNotif = {
            id: `custom-${newNotifId}`, type: 'Announcement', icon: 'megaphone',
            color: 'text-indigo-500', title: title,
            message: `<strong>${message}</strong>`, time: 'Just now'
        };
        notifications.unshift(newNotif);
        localStorage.setItem('buzzboard_notifications', JSON.stringify(notifications));
        
        localStorage.setItem('buzzboard_latest_notif_id', newNotifId);
        sessionStorage.setItem('buzzboard_has_unread', 'true');
        renderHeader();

        renderNotificationPage();
        renderNotificationDropdown();
        closeAllModals();
        showToast("Notification posted successfully!");
    };

    const handleSettingsUpdate = (e) => {
        e.preventDefault();
        const newSettings = {
            notifications: { newEvent: document.getElementById('setting-notif-new').checked, reminders: document.getElementById('setting-notif-reminders').checked },
            emails: { newsletter: document.getElementById('setting-email-newsletter').checked, recommendations: document.getElementById('setting-email-recommendations').checked }
        };
        currentUser.settings = newSettings;
        setCurrentUser(currentUser);
        let users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex].settings = newSettings;
            localStorage.setItem('buzzboard_users', JSON.stringify(users));
        }
        closeAllModals();
        showToast('Settings saved successfully!');
    };

    const populateSettingsForm = () => {
        const settings = currentUser.settings || { notifications: { newEvent: true, reminders: true }, emails: { newsletter: true, recommendations: false } };
        document.getElementById('setting-notif-new').checked = settings.notifications.newEvent;
        document.getElementById('setting-notif-reminders').checked = settings.notifications.reminders;
        document.getElementById('setting-email-newsletter').checked = settings.emails.newsletter;
        document.getElementById('setting-email-recommendations').checked = settings.emails.recommendations;
    };
    
    const handleProfileUpdate = (e) => {
        e.preventDefault();
        const errorEl = document.getElementById('editProfileError');
        errorEl.classList.add('hidden');
        const newPassword = document.getElementById('editPassword').value;
        const confirmPassword = document.getElementById('editConfirmPassword').value;
        if (newPassword && newPassword !== confirmPassword) {
            errorEl.textContent = "Passwords do not match.";
            return errorEl.classList.remove('hidden');
        }
        currentUser.fullName = document.getElementById('editFullName').value;
        currentUser.username = document.getElementById('editUsername').value;
        currentUser.gender = document.getElementById('editGender').value;
        currentUser.department = document.getElementById('editDepartment').value;
        currentUser.location = document.getElementById('editLocation').value;
        if(currentUser.role === 'Student') currentUser.course = document.getElementById('editCourse').value;
        setCurrentUser(currentUser); 
        let users = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex] = {...users[userIndex], ...currentUser};
            if (newPassword) users[userIndex].password = "hashed_" + newPassword;
            localStorage.setItem('buzzboard_users', JSON.stringify(users));
        }
        renderHeader();
        renderProfileView();
        closeAllModals();
        showToast('Profile updated successfully!');
    };

    const handleEventSubmit = (e) => {
        e.preventDefault();
        const eventData = {
            title: eventForm.eventTitle.value, department: eventForm.eventDepartment.value, date: eventForm.eventDate.value,
            time: eventForm.eventTime.value, location: eventForm.eventLocation.value, type: eventForm.eventType.value,
            description: eventForm.eventDescription.value, image: eventForm.eventImage.value || `https://placehold.co/600x400/cccccc/ffffff?text=${eventForm.eventTitle.value.replace(/\s/g, '+')}`
        };
        if (editingEventId) {
            const eventIndex = allEvents.findIndex(event => event.id === editingEventId);
            if (eventIndex > -1) {
                const existingEvent = allEvents[eventIndex];
                allEvents[eventIndex] = { ...existingEvent, ...eventData };
            }
            showToast('Event updated successfully!');
        } else {
            const newEvent = { ...eventData, id: Date.now(), registrations: 0, registeredUsers: [] };
            allEvents.push(newEvent);
            localStorage.setItem('buzzboard_latest_notif_id', newEvent.id);
            sessionStorage.setItem('buzzboard_has_unread', 'true');
            renderHeader();
            showToast('Event created successfully!');
        }
        localStorage.setItem('buzzboard_events', JSON.stringify(allEvents));
        renderAdminList();
        updateAnalytics();
        generateNotifications(); 
        renderNotificationDropdown();
        closeAllModals();
    };
    
    const handleConfirmDelete = () => {
        allEvents = allEvents.filter(event => event.id !== eventToDeleteId);
        localStorage.setItem('buzzboard_events', JSON.stringify(allEvents));
        renderAdminList();
        updateAnalytics();
        closeAllModals();
        showToast('Event deleted successfully.');
        eventToDeleteId = null;
    };

    const filterAndSearch = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const activeFilterButton = filterButtonsContainer.querySelector('.bg-indigo-600');
        const filterValue = activeFilterButton ? activeFilterButton.dataset.filter : 'all';
        const filteredEvents = allEvents.filter(event => 
            (event.title.toLowerCase().includes(searchTerm) || event.department.toLowerCase().includes(searchTerm)) &&
            (filterValue === 'all' || event.type === filterValue)
        );
        renderEvents(filteredEvents);
    };

    const handleGenerateDescription = async () => {
        const title = eventForm.eventTitle.value, type = eventForm.eventType.value, department = eventForm.eventDepartment.value;
        const btn = generateDescriptionBtn, spinner = btn.querySelector('.spinner');
        if (!title || !type || !department) return showToast("Please fill in Title, Category, and Department first.", true);
        btn.disabled = true;
        spinner.classList.remove('hidden');
        const prompt = `Write an exciting and engaging event description for a college event. The event is called "${title}", it is a "${type}" organized by the "${department}". Keep it under 100 words and make it appealing to college students.`;
        const generatedDescription = await callGeminiAPI(prompt);
        eventForm.eventDescription.value = generatedDescription;
        btn.disabled = false;
        spinner.classList.add('hidden');
    };

    const handleQuickSummary = async (e) => {
        const btn = e.target.closest('.quick-summary-btn');
        const eventId = parseInt(btn.dataset.eventId);
        const event = allEvents.find(ev => ev.id === eventId);
        if (!event) return;
        
        // Show loading
        btn.innerHTML = '⏳';
        btn.disabled = true;
        
        try {
            const prompt = `Summarize in 10 words: "${event.description}"`;
            const summary = await callGeminiAPI(prompt);
            showToast(summary);
        } catch (error) {
            showToast('Quick summary unavailable', true);
        } finally {
            // Reset button
            btn.innerHTML = '✨';
            btn.disabled = false;
        }
    };

    const handleFilterClick = (e) => {
        if (e.target.classList.contains('filter-btn')) {
            filterButtonsContainer.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('bg-indigo-600', 'text-white');
                btn.classList.add('bg-gray-200', 'text-gray-700');
            });
            e.target.classList.add('bg-indigo-600', 'text-white');
            e.target.classList.remove('bg-gray-200', 'text-gray-700');
            filterAndSearch();
        }
    };

    const openEventDetailModal = (eventId) => {
        const event = allEvents.find(ev => ev.id === eventId);
        if (!event) return;
        addRecentlyViewed(eventId);
        const isRegistered = currentUser.registeredEvents && currentUser.registeredEvents.includes(event.id);
        eventDetailModal.innerHTML = `
            <div class="relative">
                <img src="${event.image}" alt="${event.title}" class="w-full h-64 object-cover rounded-t-lg" onerror="this.onerror=null;this.src='https://placehold.co/600x400/cccccc/ffffff?text=Image+Error';">
                <button class="close-modal absolute top-4 right-4 bg-white/70 rounded-full p-2 hover:bg-white transition-colors"><i data-lucide="x" class="h-6 w-6 text-gray-800"></i></button>
            </div>
            <div class="p-6 md:p-8">
                <span class="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full mb-2">${event.type}</span>
                <h3 class="text-3xl font-bold text-gray-900">${event.title}</h3>
                <p class="text-md text-gray-500 mt-1 font-medium">${event.department}</p>
                <div class="mt-6 border-t border-b border-gray-200 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div class="flex flex-col items-center"><i data-lucide="calendar" class="h-6 w-6 text-indigo-600 mb-1"></i><span class="font-semibold text-gray-800">Date</span><span class="text-gray-600">${formatDate(event.date)}</span></div>
                    <div class="flex flex-col items-center"><i data-lucide="clock" class="h-6 w-6 text-indigo-600 mb-1"></i><span class="font-semibold text-gray-800">Time</span><span class="text-gray-600">${formatTime(event.time)}</span></div>
                    <div class="flex flex-col items-center"><i data-lucide="map-pin" class="h-6 w-6 text-indigo-600 mb-1"></i><span class="font-semibold text-gray-800">Venue</span><span class="text-gray-600">${event.location}</span></div>
                </div>
                <h4 class="mt-6 text-lg font-semibold text-gray-800">About the event</h4>
                <p class="mt-2 text-gray-600">${event.description}</p>
                <button data-event-id="${event.id}" class="toggle-register-btn mt-8 w-full ${isRegistered ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'} text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg flex items-center justify-center space-x-2" ${isRegistered ? 'disabled' : ''}>
                    <i data-lucide="${isRegistered ? 'check-circle' : 'user-plus'}" class="h-5 w-5"></i>
                    <span>${isRegistered ? 'Registered' : 'Register Now'}</span>
                </button>
            </div>`;
        eventDetailModalBackdrop.classList.add('show');
        eventDetailModal.classList.add('show');
        lucide.createIcons();
    };
    
    const openRegisteredUsersModal = (eventId) => {
        const event = allEvents.find(e => e.id === eventId);
        if (!event) return;

        const allUsers = JSON.parse(localStorage.getItem('buzzboard_users')) || [];
        const registeredUserEmails = event.registeredUsers || [];
        const registeredUsers = allUsers.filter(user => registeredUserEmails.includes(user.email));
        
        const modalTitleEl = document.getElementById('registeredUsersModalTitle');
        const listContainer = document.getElementById('registeredUsersListContainer');

        modalTitleEl.textContent = `Registrations for "${event.title}"`;
        listContainer.innerHTML = '';

        if (registeredUsers.length > 0) {
            let userListHtml = '<ul class="divide-y divide-gray-200">';
            registeredUsers.forEach(user => {
                userListHtml += `
                    <li class="py-4 flex items-center">
                        <img class="h-10 w-10 rounded-full" src="https://placehold.co/100x100/e0e7ff/6366f1?text=${user.username.charAt(0).toUpperCase()}" alt="">
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-900">${user.fullName || user.username}</p>
                            <p class="text-sm text-gray-500">${user.email}</p>
                            <p class="text-sm text-gray-500">${user.department || 'No department'}</p>
                        </div>
                    </li>
                `;
            });
            userListHtml += '</ul>';
            listContainer.innerHTML = userListHtml;
        } else {
            listContainer.innerHTML = '<p class="text-gray-500 text-center py-8">No users have registered for this event yet.</p>';
        }

        registeredUsersModalBackdrop.classList.add('show');
        registeredUsersModalBackdrop.querySelector('.modal').classList.add('show');
        lucide.createIcons();
    };

    const closeAllModals = () => {
        document.querySelectorAll('.modal-backdrop').forEach(b => b.classList.remove('show'));
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('show'));
        editingEventId = null;
        eventToDeleteId = null;
        eventToRegisterId = null;
    };
    
    const checkUnreadNotifications = () => {
        if (!currentUser) return;
        const latestId = parseInt(localStorage.getItem('buzzboard_latest_notif_id') || '0');
        const lastReadId = parseInt(localStorage.getItem('buzzboard_last_read_notif_' + currentUser.email) || '0');
        
        if (latestId > lastReadId) {
            sessionStorage.setItem('buzzboard_has_unread', 'true');
        } else {
            sessionStorage.setItem('buzzboard_has_unread', 'false');
        }
    };

    // --- Event Listeners ---
    showLoginBtn.addEventListener('click', () => { loginModalBackdrop.classList.add('show'); loginModalBackdrop.querySelector('.modal').classList.add('show'); });
    showSignupBtn.addEventListener('click', () => { signupModalBackdrop.classList.add('show'); signupModalBackdrop.querySelector('.modal').classList.add('show'); });
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);
    completeProfileForm.addEventListener('submit', handleInitialProfileSubmit);
    
    document.querySelectorAll('.modal-backdrop').forEach(b => b.addEventListener('click', e => {
        if (e.target.id === 'completeProfileModalBackdrop') return;
        if (e.target.id === 'signupModalBackdrop' || e.target.id === 'loginModalBackdrop') {
            if (e.target === b) closeAllModals();
            return;
        }
        if (e.target === b) closeAllModals()
    }));

    document.body.addEventListener('click', e => {
        // Prevent modal closing when clicking inside form inputs (except buttons)
        if (e.target.closest('input, textarea, select') && !e.target.closest('button')) return;
        
        if (e.target.closest('.close-modal')) closeAllModals();
        if (e.target.closest('.view-details-btn')) openEventDetailModal(parseInt(e.target.closest('.view-details-btn').dataset.eventId));
        
        if (e.target.closest('.toggle-register-btn')) {
            eventToRegisterId = parseInt(e.target.closest('.toggle-register-btn').dataset.eventId);
            const event = allEvents.find(e => e.id === eventToRegisterId);
            if (event) {
                document.getElementById('registerConfirmText').innerHTML = `Are you sure you want to register for <strong>${event.title}</strong>?`;
                registerConfirmModalBackdrop.classList.add('show');
                registerConfirmModalBackdrop.querySelector('.modal').classList.add('show');
            }
        }

        if (e.target.closest('.quick-summary-btn')) handleQuickSummary(e);

        const dropdown = document.getElementById('moreOptionsDropdown');
        const notificationDropdown = document.getElementById('notificationDropdown');
        if (dropdown && !dropdown.classList.contains('hidden') && !e.target.closest('#moreOptionsBtn') && !e.target.closest('#moreOptionsDropdown')) dropdown.classList.add('hidden');
        if (notificationDropdown && !notificationDropdown.classList.contains('hidden') && !e.target.closest('#notificationBtn') && !e.target.closest('#notificationDropdown')) notificationDropdown.classList.add('hidden');
    });
    
    createEventBtn.addEventListener('click', () => {
        editingEventId = null;
        eventForm.reset();
        document.getElementById('eventFormTitle').textContent = 'Create a New Event';
        document.getElementById('eventFormSubmitBtn').textContent = 'Publish Event';
        eventFormModalBackdrop.classList.add('show');
        eventFormModalBackdrop.querySelector('.modal').classList.add('show');
    });

    adminEventList.addEventListener('click', e => {
        if(e.target.closest('.edit-event-btn')) {
            editingEventId = parseInt(e.target.closest('.edit-event-btn').dataset.eventId);
            const eventToEdit = allEvents.find(event => event.id === editingEventId);
            if (eventToEdit) {
                eventForm.eventTitle.value = eventToEdit.title;
                eventForm.eventDate.value = eventToEdit.date;
                eventForm.eventTime.value = eventToEdit.time;
                eventForm.eventLocation.value = eventToEdit.location;
                eventForm.eventDepartment.value = eventToEdit.department;
                eventForm.eventType.value = eventToEdit.type;
                eventForm.eventImage.value = eventToEdit.image;
                eventForm.eventDescription.value = eventToEdit.description;
                document.getElementById('eventFormTitle').textContent = 'Edit Event';
                document.getElementById('eventFormSubmitBtn').textContent = 'Save Changes';
                eventFormModalBackdrop.classList.add('show');
                eventFormModalBackdrop.querySelector('.modal').classList.add('show');
            }
        }
        if (e.target.closest('.delete-event-btn')) {
            eventToDeleteId = parseInt(e.target.closest('.delete-event-btn').dataset.eventId);
            deleteConfirmModalBackdrop.classList.add('show');
            deleteConfirmModalBackdrop.querySelector('.modal').classList.add('show');
        }
        if (e.target.closest('.view-registrations-btn')) {
            const eventId = parseInt(e.target.closest('.view-registrations-btn').dataset.eventId);
            openRegisteredUsersModal(eventId);
        }
    });
    
    confirmDeleteBtn.addEventListener('click', handleConfirmDelete);
    cancelDeleteBtn.addEventListener('click', closeAllModals);
    
    confirmRegisterBtn.addEventListener('click', () => {
        if(eventToRegisterId) handleRegistrationToggle(eventToRegisterId);
        closeAllModals();
    });
    cancelRegisterBtn.addEventListener('click', closeAllModals);

    eventForm.addEventListener('submit', handleEventSubmit);
    generateDescriptionBtn.addEventListener('click', handleGenerateDescription);
    searchInput.addEventListener('input', filterAndSearch);
    filterButtonsContainer.addEventListener('click', handleFilterClick);
    backToEventsBtn.addEventListener('click', showMainApp);
    backToEventsFromNotifBtn.addEventListener('click', showMainApp);
    markAllReadBtn.addEventListener('click', () => {
        const latestId = localStorage.getItem('buzzboard_latest_notif_id') || '0';
        localStorage.setItem('buzzboard_last_read_notif_' + currentUser.email, latestId);
        sessionStorage.setItem('buzzboard_has_unread', 'false');
        renderHeader();
        showToast("All notifications marked as read.");
    });
    showCreateNotificationBtn.addEventListener('click', () => {
        createNotificationForm.reset();
        createNotificationModalBackdrop.classList.add('show');
        createNotificationModalBackdrop.querySelector('.modal').classList.add('show');
    });
    createNotificationForm.addEventListener('submit', handleCreateNotification);

    showEditProfileModalBtn.addEventListener('click', () => {
        document.getElementById('editFullName').value = currentUser.fullName || currentUser.username;
        document.getElementById('editUsername').value = currentUser.username || '';
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editRole').value = currentUser.role;
        document.getElementById('editGender').value = currentUser.gender || '';
        document.getElementById('editDepartment').value = currentUser.department || '';
        document.getElementById('editLocation').value = currentUser.location || '';
        const courseWrapper = document.getElementById('editCourseWrapper');
        if (currentUser.role === 'Student') {
            document.getElementById('editCourse').value = currentUser.course || '';
            courseWrapper.classList.remove('hidden');
        } else {
            courseWrapper.classList.add('hidden');
        }
        document.getElementById('editPassword').value = '';
        document.getElementById('editConfirmPassword').value = '';
        document.getElementById('editProfileError').classList.add('hidden');
        editProfileModalBackdrop.classList.add('show');
        editProfileModalBackdrop.querySelector('.modal').classList.add('show');
    });
    editProfileForm.addEventListener('submit', handleProfileUpdate);
    settingsForm.addEventListener('submit', handleSettingsUpdate);
    
    window.addEventListener('storage', (e) => {
        if (e.key === 'buzzboard_latest_notif_id') {
            checkUnreadNotifications();
            if (currentUser && mainApp && !mainApp.classList.contains('hidden')) {
                renderHeader();
            }
        }
    });

    // Load events from backend
    const loadEvents = async () => {
        try {
            allEvents = await apiCall('/events');
        } catch (error) {
            allEvents = initialEvents;
        }
    };
    
    // --- INIT ---
    const init = () => {
        allEvents = JSON.parse(localStorage.getItem('buzzboard_events')) || initialEvents;
        localStorage.setItem('buzzboard_events', JSON.stringify(allEvents));
        currentUser = getCurrentUser();
        if (currentUser) {
            checkUnreadNotifications();
            if (currentUser.isProfileComplete !== false) showMainApp();
            else promptProfileCompletion();
        } else {
            showWelcomeView();
        }
        lucide.createIcons();
    };

    init();
});
