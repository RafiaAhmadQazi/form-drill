import { useState } from "react";

export default function SettingsForm({ onSave }: { onSave: (v: any) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState("light");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!name || !email || !username) {
      alert("Please fill all required fields");
      return;
    }
    if (!email.includes("@")) {
      alert("Invalid email");
      return;
    }
    if (password && password.length < 6) {
      alert("Password too short");
      return;
    }
    onSave({ name, email, username, bio, notifications, theme, password });
    alert("Settings saved!");
  };

  return (
    <div>
      <h2>Settings</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <textarea placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
        <input type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <div>
          <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
          Email notifications
        </div>
        <button>Save</button>
      </form>
    </div>
  );
}
