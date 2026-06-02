/* Funkymon — Client-side auth simulation (localStorage).
 *
 * NOTE: this is a static-frontend mockup. Real authentication will be
 * delegated to the Medusa backend once integrated. No credentials are
 * embedded here — the owner registers once on their own device and is
 * recognised by email match (OWNER_EMAIL). Owner has lifetime free access
 * to AI grading and a perpetual badge.
 */
(function () {
  const SESSION_KEY = 'funkymon.session';
  const USERS_KEY = 'funkymon.users';
  const OWNER_EMAIL = 'luca@van-merksteijn.com'; // compared case-insensitively
  // No hardcoded password: a static site ships this file to the browser, so any
  // embedded secret is public. The owner registers once on their own device
  // (password stored only in that browser); owner privileges derive from the
  // email match. Real owner auth moves to Medusa when the backend is wired in.

  function readUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeSession(session) {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    window.dispatchEvent(new CustomEvent('funkymon:auth-changed'));
  }

  function isOwnerEmail(email) {
    return typeof email === 'string' && email.trim().toLowerCase() === OWNER_EMAIL;
  }

  function login(email, password) {
    if (!email || !password) {
      return { ok: false, error: 'missing-fields' };
    }
    const e = email.trim();
    const users = readUsers();
    const key = e.toLowerCase();
    const stored = users[key];
    if (!stored) return { ok: false, error: 'no-account' };
    if (stored.password !== password) return { ok: false, error: 'bad-password' };
    const session = userToSession(stored);
    writeSession(session);
    return { ok: true, user: session };
  }

  function signup(name, email, password) {
    if (!name || !email || !password) return { ok: false, error: 'missing-fields' };
    if (password.length < 6) return { ok: false, error: 'weak-password' };
    const e = email.trim();
    const key = e.toLowerCase();
    const users = readUsers();
    if (users[key]) return { ok: false, error: 'exists' };
    users[key] = {
      name: name.trim(),
      email: e,
      password: password,
      createdAt: new Date().toISOString(),
      spendCents: 0,
      isOwner: isOwnerEmail(e)
    };
    writeUsers(users);
    const session = userToSession(users[key]);
    writeSession(session);
    return { ok: true, user: session };
  }

  function logout() {
    writeSession(null);
  }

  function userToSession(stored) {
    return {
      name: stored.name,
      email: stored.email,
      isOwner: !!stored.isOwner,
      createdAt: stored.createdAt,
      spendCents: stored.spendCents || 0,
      grading: gradingStatusFor(stored)
    };
  }

  function gradingStatusFor(stored) {
    if (stored.isOwner) return { active: true, plan: 'owner', renewsAt: null };
    // Free 30 days if user spent >= €100 in last 30 days (mock: based on total spend)
    if ((stored.spendCents || 0) >= 10000) {
      const trialEnds = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      return { active: true, plan: 'free-with-spend', renewsAt: trialEnds };
    }
    if (stored.gradingSubscribed) {
      return { active: true, plan: 'paid', renewsAt: stored.gradingRenewsAt || null };
    }
    return { active: false, plan: null, renewsAt: null };
  }

  function getUser() {
    return readSession();
  }

  function subscribeToGrading() {
    const sess = readSession();
    if (!sess) return { ok: false, error: 'not-logged-in' };
    if (sess.isOwner) return { ok: true, alreadyOwner: true };
    const users = readUsers();
    const key = sess.email.toLowerCase();
    const stored = users[key];
    if (!stored) return { ok: false, error: 'no-account' };
    stored.gradingSubscribed = true;
    stored.gradingRenewsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    writeUsers(users);
    writeSession(userToSession(stored));
    return { ok: true };
  }

  // For demo: simulate the user spending money on the site
  function recordPurchase(amountEuros) {
    const sess = readSession();
    if (!sess) return;
    if (sess.isOwner) return; // owner doesn't accumulate spend
    const users = readUsers();
    const key = sess.email.toLowerCase();
    const stored = users[key];
    if (!stored) return;
    stored.spendCents = (stored.spendCents || 0) + Math.round(amountEuros * 100);
    writeUsers(users);
    writeSession(userToSession(stored));
  }

  window.FunkymonAuth = {
    login: login,
    signup: signup,
    logout: logout,
    getUser: getUser,
    subscribeToGrading: subscribeToGrading,
    recordPurchase: recordPurchase,
    OWNER_EMAIL: OWNER_EMAIL
  };
})();
