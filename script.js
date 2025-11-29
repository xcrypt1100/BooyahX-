 <script>
    // Initialize Firebase
    const firebaseConfig = {
      apiKey: "AIzaSyAIFaywhmFiUhWhuQyz3uRweXSP_9nYDZA",
      authDomain: "new-killer.firebaseapp.com",
      databaseURL: "https://new-killer-default-rtdb.firebaseio.com",
      projectId: "new-killer",
      storageBucket: "new-killer.appspot.com",
      messagingSenderId: "772398782404",
      appId: "1:772398782404:web:3b63dcc5a4c0033410b691"
    };
    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();

    // DOM ready to avoid missing-element errors
    document.addEventListener('DOMContentLoaded', () => {
      // Elements
      const sidebar = document.getElementById('sidebar');
      const hamburger = document.getElementById('hamburger');
      const linkCreate = document.getElementById('linkCreate');
      const linkManage = document.getElementById('linkManage');
      const createAdminContainer = document.getElementById('createAdminContainer');
      const manageAdmins = document.getElementById('manageAdmins');
      const createBtn = document.getElementById('createBtn');
      const usernameInput = document.getElementById('username');
      const passwordInput = document.getElementById('password');
      const togglePassword = document.getElementById('togglePassword');
      const popup = document.getElementById('popup');
      const adminListEl = document.getElementById('adminList');
      const searchInput = document.getElementById('searchInput');
      const modalBackdrop = document.getElementById('modalBackdrop');
      const modalUser = document.getElementById('modalUser');
      const modalPass = document.getElementById('modalPass');
      const closeModalBtn = document.getElementById('closeModalBtn');

      // Sidebar toggle
      hamburger.addEventListener('click', () => sidebar.classList.toggle('active'));
      linkCreate.addEventListener('click', (e) => { e.preventDefault(); showCreateAdmin(); });
      linkManage.addEventListener('click', (e) => { e.preventDefault(); showManageAdmins(); });

      function showCreateAdmin() {
        createAdminContainer.style.display = 'block';
        manageAdmins.style.display = 'none';
        sidebar.classList.remove('active');
      }
      function showManageAdmins() {
        createAdminContainer.style.display = 'none';
        manageAdmins.style.display = 'block';
        loadAdmins();
        sidebar.classList.remove('active');
      }

      // Password toggle
      let isHidden = true;
      togglePassword.addEventListener('click', () => {
        isHidden = !isHidden;
        passwordInput.type = isHidden ? 'password' : 'text';
        togglePassword.src = isHidden
          ? 'https://img.icons8.com/ios-glyphs/30/000000/hide.png'
          : 'https://img.icons8.com/ios-glyphs/30/000000/visible.png';
      });

      // Toast util
      function showToast(msg) {
        popup.textContent = msg;
        popup.classList.add('show');
        setTimeout(() => popup.classList.remove('show'), 2000);
      }

      // Create admin
      createBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        if (!username || !password) return;
        const adminRef = db.ref('admins').push();
        adminRef.set({ username, password }, (err) => {
          if (err) return;
          showToast('ADMIN CREATED SUCCESSFULLY ✅');
          usernameInput.value = '';
          passwordInput.value = '';
        });
      });

      // Admins cache & rendering
      let cachedAdmins = [];
      function loadAdmins() {
        adminListEl.innerHTML = '';
        cachedAdmins = [];
        db.ref('admins').once('value', snapshot => {
          snapshot.forEach(child => {
            const id = child.key;
            const data = child.val();
            cachedAdmins.push({ id, username: data.username || '', password: data.password || '' });
          });
          renderAdmins(cachedAdmins);
        });
      }

      function renderAdmins(list) {
        adminListEl.innerHTML = '';
        list.forEach(item => {
          const li = document.createElement('li');
          li.setAttribute('data-id', item.id);

          const info = document.createElement('div');
          info.className = 'admin-info';
          const u = document.createElement('span');
          u.className = 'admin-username';
          u.textContent = item.username;
          info.appendChild(u);

          const actions = document.createElement('div');
          actions.className = 'admin-actions';

          const viewBtn = document.createElement('button');
          viewBtn.className = 'action-btn view';
          viewBtn.textContent = 'View';
          viewBtn.addEventListener('click', () => viewAdmin(item));

          const delBtn = document.createElement('button');
          delBtn.className = 'action-btn delete';
          delBtn.textContent = 'Delete';
          delBtn.addEventListener('click', () => deleteAdmin(item.id));

          actions.appendChild(viewBtn);
          actions.appendChild(delBtn);

          li.appendChild(info);
          li.appendChild(actions);
          adminListEl.appendChild(li);
        });
      }

      // View modal
      function viewAdmin(item) {
        modalUser.innerHTML = '<strong>Username:</strong> ' + (item.username || '');
        modalPass.innerHTML = '<strong>Password:</strong> ' + (item.password || '');
        modalBackdrop.classList.add('show');
        modalBackdrop.setAttribute('aria-hidden', 'false');
      }
      closeModalBtn.addEventListener('click', () => {
        modalBackdrop.classList.remove('show');
        modalBackdrop.setAttribute('aria-hidden', 'true');
      });
      modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) { modalBackdrop.classList.remove('show'); modalBackdrop.setAttribute('aria-hidden', 'true'); } });

      // Delete admin
      function deleteAdmin(id) {
        if (!id) return;
        db.ref('admins/' + id).remove(err => {
          if (err) return;
          cachedAdmins = cachedAdmins.filter(a => a.id !== id);
          renderAdmins(cachedAdmins);
          showToast('ADMIN DELETED 🗑️');
        });
      }

      // Search / filter
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        const filtered = cachedAdmins.filter(a => (a.username || '').toLowerCase().includes(q));
        renderAdmins(filtered);
      });

      // Start on create view
      showCreateAdmin();
    });
  </script>
</body>
</html>