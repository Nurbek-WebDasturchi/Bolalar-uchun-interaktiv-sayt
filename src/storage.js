const prefix = "colorland_";

export function read(key, fallback = null) {
  try {
    const value = localStorage.getItem(prefix + key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  localStorage.setItem(prefix + key, JSON.stringify(value));
}

export function remove(key) {
  localStorage.removeItem(prefix + key);
}

export function getCurrentUser() {
  const username = read("current_user");
  const users = read("users", {});
  return username ? users[username] || null : null;
}

export function saveUser(user) {
  const users = read("users", {});
  users[user.username] = user;
  write("users", users);
  write("current_user", user.username);
}

export function logout() {
  remove("current_user");
}
