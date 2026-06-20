import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { GraduationCap, UserPlus } from "lucide-react";
import "./Auth.css";

const BRANCHES = ["CSE", "ECE", "EEE", "ME", "CE", "IT", "AIML", "Data Science"];

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", branch: "CSE", year: "2" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post("/api/auth/register", form);
      login(data);
      navigate("/");
      toast.success("Welcome to CampusHub! 🎓");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <GraduationCap size={36} color="var(--accent)" />
          <h1>Join CampusHub</h1>
          <p>Connect with your college community</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="input-field" name="name" placeholder="Sneha Panda" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">College Email</label>
            <input className="input-field" name="email" type="email" placeholder="you@college.ac.in" value={form.email} onChange={handleChange} required />
          </div>
          <div className="auth-grid">
            <div className="form-group">
              <label className="form-label">Branch</label>
              <select className="input-field" name="branch" value={form.branch} onChange={handleChange}>
                {BRANCHES.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year</label>
              <select className="input-field" name="year" value={form.year} onChange={handleChange}>
                {[1,2,3,4].map((y) => <option key={y} value={y}>{y}st/nd Year</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="input-field" name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? <span className="spinner" /> : <><UserPlus size={16} /> Create Account</>}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
