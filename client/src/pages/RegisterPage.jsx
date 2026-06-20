import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { GraduationCap } from "lucide-react";

const BRANCHES = ["CSE", "ECE", "EEE", "ME", "CE", "IT", "MBA", "MCA"];
const YEARS = [
  { label: "1st Year", value: 1 },
  { label: "2nd Year", value: 2 },
  { label: "3rd Year", value: 3 },
  { label: "4th Year", value: 4 },
];

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", branch: "", year: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post("/api/auth/register", form);
      login(data);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Make sure the backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center mb-4">
            <GraduationCap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Join CampusConnect</h1>
          <p className="text-slate-400 text-sm mt-1">GEC Bhubaneswar student community</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Full Name</label>
            <input className="input" placeholder="Sneha Panda" value={form.name} onChange={f("name")} required />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">College Email</label>
            <input className="input" type="email" placeholder="name@gec.ac.in" value={form.email} onChange={f("email")} required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Branch</label>
              <select className="input" value={form.branch} onChange={f("branch")} required>
                <option value="">Select Branch</option>
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Year</label>
              <select className="input" value={form.year} onChange={f("year")} required>
                <option value="">Select Year</option>
                {YEARS.map(({ label, value }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
            <input className="input" type="password" placeholder="Min 6 characters" value={form.password} onChange={f("password")} required minLength={6} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-center disabled:opacity-50">
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-center text-slate-400 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-500 hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}