import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  GraduationCap, MessageCircle, Heart, BookOpen, Briefcase,
  Bell, ArrowRight, Sparkles, Mail, Github, Linkedin,
  UserPlus, Users, Share2
} from "lucide-react";

const FEED_ITEMS = [
  { type: "post", name: "Rahul Sahu", text: "Anyone has DBMS notes for sem 4? Exam in 2 days", time: "2m" },
  { type: "notif", name: "Ananya", text: "liked your TCS interview experience", time: "5m" },
  { type: "chat", name: "CSE - 3rd Year", text: "bro placement drive is on the 22nd not 20th, check again", time: "now" },
];

const HOW_IT_WORKS = [
  {
    icon: UserPlus,
    step: "01",
    title: "Sign up with college email",
    desc: "Create your account using your GEC email. Takes less than a minute.",
  },
  {
    icon: Users,
    step: "02",
    title: "Join your branch channels",
    desc: "Auto-joined to your branch and year groups. Real-time chat starts immediately.",
  },
  {
    icon: Share2,
    step: "03",
    title: "Share, find, and connect",
    desc: "Upload notes, read placement experiences, and chat with your entire batch.",
  },
];

export default function LandingPage() {
  const [visibleCount, setVisibleCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let count = 0;
    const interval = setInterval(() => {
      count = count >= FEED_ITEMS.length ? 0 : count + 1;
      setVisibleCount(count);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)" }}>

      {/* Sticky Nav */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "py-3 backdrop-blur-xl bg-white/10 shadow-lg shadow-black/20 border-b border-white/10" : "py-5 bg-transparent"}`}>
        <div className="flex items-center justify-between px-6 md:px-12 max-w-6xl mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <GraduationCap size={18} className="text-white" />
            </div>
            <span className="font-bold text-white text-base">CampusConnect</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link to="/register" className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all shadow-lg shadow-blue-500/20">
              Get started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto pt-32 md:pt-36 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-sm bg-white/10 border border-white/20 text-blue-200 text-xs font-medium mb-6">
            <Sparkles size={12} />
            Built for Gandhi Engineering College
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-[1.1] mb-5">
            Everything happening
            <br />
            on campus.
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              In one place.
            </span>
          </h1>
          <p className="text-white/60 text-base md:text-lg leading-relaxed mb-8 max-w-md">
            Notes scattered across WhatsApp. Placement tips lost in someone's screenshot folder.
            CampusConnect puts your branch, your batch, and your prep in a feed that doesn't disappear.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium px-6 py-3 rounded-xl transition-all shadow-lg shadow-blue-500/30"
            >
              Get started <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="text-sm font-medium text-white/60 hover:text-white transition-colors">
              I already have an account
            </Link>
          </div>
        </div>

        {/* Glass mock card */}
        <div className="relative">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-500/30 rounded-full blur-3xl" />

          <div className="relative rounded-2xl overflow-hidden mb-4 shadow-2xl">
            <img src="/hero-photo.jpg" alt="Students collaborating" className="w-full h-48 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent" />
          </div>

          <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">Live on CampusConnect</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            {visibleCount === 0 ? (
              <div className="h-14 rounded-xl bg-white/5 animate-pulse" />
            ) : (
              FEED_ITEMS.slice(0, visibleCount).map((item, i) => (
                <FeedMockCard key={`${i}-${visibleCount}`} item={item} />
              ))
            )}
            {visibleCount > 0 && visibleCount < FEED_ITEMS.length && (
              <div className="h-14 rounded-xl bg-white/5 animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto py-16 border-t border-white/10">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            How it works
          </h2>
          <p className="text-white/50">Three steps and you're in. No complicated setup.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all group">
              <div className="text-5xl font-bold text-white/5 absolute top-4 right-4 group-hover:text-white/10 transition-colors">
                {item.step}
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                <item.icon size={22} className="text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto py-16 border-t border-white/10">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
          One app, four things you actually need
        </h2>
        <p className="text-white/50 mb-10">No more switching between five apps to find one PDF.</p>
        <div className="grid md:grid-cols-2 gap-5">
          <FeatureCard icon={MessageCircle} gradient="from-cyan-500 to-blue-500" title="Real-time channels" desc="Branch groups, year groups, placement chat. Messages and presence update live, no refreshing." />
          <FeatureCard icon={BookOpen} gradient="from-emerald-500 to-teal-500" title="Resources by semester" desc="Upload and find notes filtered by branch and semester, so search doesn't mean scrolling a chat from March." />
          <FeatureCard icon={Briefcase} gradient="from-orange-500 to-amber-500" title="Placement intel" desc="Real interview experiences shared by students, with rounds, difficulty, and tips that helped them." />
          <FeatureCard icon={Bell} gradient="from-pink-500 to-rose-500" title="Notifications that matter" desc="Know the moment someone replies, likes, or messages you, without checking four different apps." />
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto py-16 border-t border-white/10 text-center">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Your batch is already missing something.
          </h2>
          <p className="text-white/50 mb-8 max-w-md mx-auto">
            Join with your college email and see what's already being shared.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium px-7 py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/30"
          >
            Create your account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Contact */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto py-16 border-t border-white/10">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">Built and maintained by Sneha Panda</h3>
            <p className="text-white/50 text-sm">CSE student, Gandhi Engineering College · Got feedback or found a bug?</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <a href="mailto:snehapanda492@gmail.com" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all">
              <Mail size={15} /> Contact me
            </a>
            <a href="https://github.com/sneh214" target="_blank" rel="noreferrer" className="w-10 h-10 flex items-center justify-center rounded-xl backdrop-blur-sm bg-white/10 border border-white/20 text-white/60 hover:text-white transition-colors">
              <Github size={17} />
            </a>
            <a href="https://linkedin.com/in/sneha-panda-b9ba74303" target="_blank" rel="noreferrer" className="w-10 h-10 flex items-center justify-center rounded-xl backdrop-blur-sm bg-white/10 border border-white/20 text-white/60 hover:text-white transition-colors">
              <Linkedin size={17} />
            </a>
          </div>
        </div>
      </section>

      <footer className="px-6 md:px-12 max-w-6xl mx-auto py-8 border-t border-white/10 flex items-center justify-between text-xs text-white/30">
        <span>CampusConnect · Gandhi Engineering College, Bhubaneswar</span>
        <span>Built by students, for students</span>
      </footer>
    </div>
  );
}

function FeedMockCard({ item }) {
  return (
    <div className="flex items-start gap-3 backdrop-blur-sm bg-white/5 rounded-xl p-3 animate-[fadeIn_0.4s_ease-out] border border-white/10">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        {item.name[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white/60">
          <span className="font-medium text-white">{item.name}</span> {item.text}
        </p>
      </div>
      <span className="text-[10px] text-white/30 flex-shrink-0">{item.time}</span>
    </div>
  );
}

function FeatureCard({ icon: Icon, gradient, title, desc }) {
  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-all">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-lg`}>
        <Icon size={18} className="text-white" />
      </div>
      <h3 className="font-semibold text-white mb-1.5">{title}</h3>
      <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
    </div>
  );
}