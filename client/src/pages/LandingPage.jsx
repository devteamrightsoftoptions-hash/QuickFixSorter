import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertCircle, MapPin, Bell, ChevronRight, Phone, Mail, CheckCircle, ArrowRight, Activity, Users, Check, Menu, X, ShieldAlert } from 'lucide-react';

const LandingPage = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [stats, setStats] = useState({ complaints: 1200, resolved: 980, users: 5400 });

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);

        // Simulate live stats increment
        const interval = setInterval(() => {
            setStats(prev => ({
                complaints: prev.complaints + Math.floor(Math.random() * 2),
                resolved: prev.resolved + Math.floor(Math.random() * 1),
                users: prev.users + Math.floor(Math.random() * 3)
            }));
        }, 3000);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearInterval(interval);
        };
    }, []);

    return (
        <div className="font-sans text-slate-900 bg-white overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
            {/* Navbar */}
            <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 group cursor-pointer">
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 rounded-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                                <Shield className="text-white w-6 h-6" />
                            </div>
                            <span className="font-extrabold text-2xl tracking-tight text-slate-900 group-hover:text-blue-700 transition-colors">Quick Fix</span>
                        </div>

                        {/* Desktop Nav */}
                        <div className="hidden md:flex items-center space-x-8">
                            {['Home', 'About', 'Features', 'Contact'].map((item) => (
                                <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-0.5 after:bg-blue-600 after:transition-all hover:after:w-full">
                                    {item}
                                </a>
                            ))}
                            <Link to="/emergency-sos" className="text-sm font-black text-red-600 hover:text-red-700 transition-colors flex items-center gap-1.5 animate-pulse">
                                <ShieldAlert size={16} /> SOS
                            </Link>
                        </div>

                        <div className="hidden md:flex items-center gap-4">
                            <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">
                                Login
                            </Link>
                            <Link to="/citizen-register" className="px-6 py-2.5 bg-slate-900 text-white rounded-full font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-blue-600 hover:shadow-blue-600/30 transition-all duration-300 hover:-translate-y-0.5 transform">
                                Get Started
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <button className="md:hidden p-2 text-slate-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                            {mobileMenuOpen ? <X /> : <Menu />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-slate-100 p-4 flex flex-col gap-4 md:hidden animate-fade-in-down">
                        <Link to="/emergency-sos" onClick={() => setMobileMenuOpen(false)} className="text-red-600 font-black py-2 border-b border-red-50 flex items-center gap-2">
                             <ShieldAlert size={18} /> Emergency SOS
                        </Link>
                        {['Home', 'About', 'Features', 'Contact'].map((item) => (
                            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="text-slate-600 font-bold py-2 border-b border-slate-50">
                                {item}
                            </a>
                        ))}
                        <div className="flex flex-col gap-3 mt-2">
                            <Link to="/login" className="text-center py-3 font-bold text-slate-600 bg-slate-50 rounded-xl">Login</Link>
                            <Link to="/citizen-register" className="text-center py-3 font-bold text-white bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">Register Now</Link>
                        </div>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section id="home" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-0 right-0 w-3/4 h-full bg-gradient-to-bl from-blue-50 via-white to-white rounded-bl-[100px] opacity-60"></div>
                    <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-blue-50/30 to-transparent"></div>
                    {/* Animated Blobs */}
                    <div className="absolute top-1/4 right-10 w-72 h-72 bg-purple-200/30 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl animate-pulse delay-700"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8 relative z-10">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-100 text-blue-700 text-sm font-bold shadow-sm animate-fade-in-up">
                                <span className="relative flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600"></span>
                                </span>
                                Live: {stats.activeSOS || 2} Active SOS Alerts
                            </div>

                            <h1 className="text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-slate-900">
                                Smarter City. <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 animate-gradient-x">Faster Action.</span>
                            </h1>

                            <p className="text-xl text-slate-600 leading-relaxed max-w-xl font-medium">
                                Join {stats.users.toLocaleString()}+ citizens making a difference. Report issues, track resolutions, and request emergency help instantly.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <Link to="/emergency-sos" className="px-8 py-4 bg-red-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-red-600/30 hover:bg-red-700 hover:shadow-red-700/40 transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-3 group animate-pulse">
                                    <Shield size={24} className="animate-bounce" />
                                    Emergency SOS
                                </Link>
                                <Link to="/citizen-register" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 hover:bg-blue-600 hover:shadow-blue-600/30 transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-3 group">
                                    Report an Issue
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link to="/login" className="px-8 py-4 bg-white border-2 border-slate-100 text-slate-700 rounded-2xl font-bold text-lg hover:border-red-100 hover:bg-red-50 hover:text-red-600 transition-all duration-300 flex items-center justify-center gap-2">
                                    <AlertCircle className="w-5 h-5" />
                                    Rescue Team
                                </Link>
                            </div>

                            <div className="pt-8 flex items-center gap-8 text-slate-500">
                                <div>
                                    <p className="text-3xl font-black text-slate-900">{stats.complaints.toLocaleString()}</p>
                                    <p className="text-sm font-bold uppercase tracking-wider text-slate-400">Reports Filed</p>
                                </div>
                                <div className="w-px h-12 bg-slate-200"></div>
                                <div>
                                    <p className="text-3xl font-black text-slate-900">{stats.resolved.toLocaleString()}</p>
                                    <p className="text-sm font-bold uppercase tracking-wider text-green-600">Resolved</p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Hero Visual */}
                        <div className="relative lg:h-[600px] flex items-center justify-center perspective-1000">
                            <div className="relative w-full max-w-md aspect-[4/5] bg-slate-900 rounded-[2.5rem] p-4 shadow-2xl shadow-blue-900/40 border-8 border-slate-900 transform rotate-y-12 rotate-z-2 hover:rotate-0 transition-all duration-700 ease-out-back overflow-hidden ring-1 ring-white/20">
                                {/* Screen Content */}
                                <div className="absolute inset-0 bg-slate-800 rounded-[2rem] overflow-hidden">
                                    {/* Fake UI */}
                                    <div className="h-full w-full bg-white relative">
                                        <div className="h-40 bg-blue-600 rounded-b-[3rem] absolute top-0 w-full p-6 text-white">
                                            <div className="flex justify-between items-center mb-6">
                                                <Menu className="w-6 h-6" />
                                                <Bell className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-2xl font-bold">Hello, Resident 👋</h3>
                                            <p className="opacity-80">What would you like to do?</p>
                                        </div>

                                        <div className="absolute top-32 left-0 w-full px-6 space-y-4">
                                            <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-4 hover:scale-105 transition-transform cursor-pointer">
                                                <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                                    <AlertCircle />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900">Emergency SOS</h4>
                                                    <p className="text-xs text-slate-500">Get immediate help</p>
                                                </div>
                                            </div>
                                            <div className="bg-white p-4 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-4 hover:scale-105 transition-transform cursor-pointer">
                                                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                                                    <MapPin />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900">Report Issue</h4>
                                                    <p className="text-xs text-slate-500">Potholes, Garbage, Lights</p>
                                                </div>
                                            </div>

                                            <div className="mt-6">
                                                <h5 className="font-bold text-slate-900 mb-3">Recent Activity</h5>
                                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <div className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded inline-block mb-1">RESOLVED</div>
                                                            <p className="font-bold text-sm text-slate-800">Street Light Repair</p>
                                                            <p className="text-xs text-slate-500">Indiranagar, 2 days ago</p>
                                                        </div>
                                                        <CheckCircle className="text-green-500 w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Elements */}
                            <div className="absolute -top-10 -right-10 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 animate-bounce-slow z-20">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                        <Check className="w-5 h-5 stroke-[3]" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">Issue Resolved</p>
                                        <p className="text-xs text-slate-500">Just now</p>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute bottom-20 -left-10 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 animate-bounce-slow delay-1000 z-20">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 relative">
                                        <AlertCircle className="w-5 h-5" />
                                        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">SOS Team Dispatched</p>
                                        <p className="text-xs text-slate-500">ETA: 5 mins</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features (Grid Design) */}
            <section id="features" className="py-24 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <span className="text-blue-600 font-bold tracking-wider uppercase text-sm">Features</span>
                        <h2 className="text-4xl font-black text-slate-900 mt-2 mb-4">Complete City Management</h2>
                        <p className="text-slate-600 text-lg">Everything you need to report, track, and resolve community issues effectively.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: MapPin, title: "Geo-Location Tagging", desc: "Pinpoint accuracy for problem reporting with automatic coordinate detection.", color: "blue" },
                            { icon: AlertCircle, title: "Emergency SOS", desc: "One-touch alert system for immediate assistance from nearby rescue teams.", color: "red" },
                            { icon: Activity, title: "Real-time Tracking", desc: "Monitor your complaint status from submission to final resolution.", color: "green" },
                            { icon: Shield, title: "Verified Response", desc: "All actions are verified by department officers to ensure quality work.", color: "indigo" },
                            { icon: Users, title: "Community Dashboard", desc: "View issues in your area and support community improvement initiatives.", color: "purple" },
                            { icon: Bell, title: "Instant Alerts", desc: "Receive SMS and App notifications when status updates occur.", color: "orange" }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-${feature.color}-50 text-${feature.color}-600 group-hover:scale-110 transition-transform`}>
                                    <feature.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">{feature.title}</h3>
                                <p className="text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-slate-900">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                </div>
                <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
                    <h2 className="text-4xl lg:text-5xl font-black text-white mb-6">Ready to make a change?</h2>
                    <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">Join the fastest growing civic engagement platform and help build a better, safer city for everyone.</p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/citizen-register" className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all hover:scale-105">
                            Register Now
                        </Link>
                        <Link to="/contact" className="px-10 py-4 bg-transparent border-2 border-slate-600 text-white rounded-2xl font-bold text-lg hover:bg-white hover:text-slate-900 hover:border-white transition-all">
                            Contact Support
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-100 pt-20 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-12 mb-16">
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center gap-2 mb-6">
                                <Shield className="text-blue-600 w-8 h-8" />
                                <span className="font-black text-2xl text-slate-900">Quick Fix</span>
                            </div>
                            <p className="text-slate-500 leading-relaxed max-w-sm mb-6">
                                Building smarter, safer communities through technology and active citizen participation. Trusted by municipal corporations across the state.
                            </p>
                            <div className="flex gap-4">
                                {['twitter', 'facebook', 'instagram', 'linkedin'].map(social => (
                                    <a key={social} href="#" className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all">
                                        <span className="sr-only">{social}</span>
                                        <div className="w-4 h-4 bg-current rounded-sm"></div>
                                    </a>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-6">Platform</h4>
                            <ul className="space-y-4 text-slate-500 font-medium">
                                <li><a href="#" className="hover:text-blue-600 transition-colors">How it Works</a></li>
                                <li><a href="#" className="hover:text-blue-600 transition-colors">Features</a></li>
                                <li><a href="#" className="hover:text-blue-600 transition-colors">Pricing</a></li>
                                <li><a href="#" className="hover:text-blue-600 transition-colors">For Government</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900 mb-6">Support</h4>
                            <ul className="space-y-4 text-slate-500 font-medium">
                                <li><a href="#" className="hover:text-blue-600 transition-colors">Help Center</a></li>
                                <li><a href="#" className="hover:text-blue-600 transition-colors">Community Guidelines</a></li>
                                <li><Link to="/admin-login" className="hover:text-blue-600 transition-colors">Admin Portal</Link></li>
                                <li><Link to="/login" className="hover:text-blue-600 transition-colors">Rescue Team Login</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center text-sm font-medium text-slate-400">
                        <p>© 2026 Quick Fix Sorter. All rights reserved.</p>
                        <div className="flex gap-8 mt-4 md:mt-0">
                            <a href="#" className="hover:text-slate-600">Privacy Policy</a>
                            <a href="#" className="hover:text-slate-600">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
