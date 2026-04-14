// import React, { useState,useEffect } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, CheckCircle, ArrowRight, Shield, MapPin } from 'lucide-react';
// import CitySearchSelect from '../common/CitySearchSelect';

// const CitizenRegister = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     phone: '',
//     city: ''
//   });
//   const [cities, setCities] = useState([]);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const { register } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     fetchCities();
//   }, []);

//   const fetchCities = async () => {
//     try {
//       const resp = await fetch('/api/admin/cities');
//       if (resp.ok) {
//         const data = await resp.json();
//         setCities(data);
//       }
//     } catch (err) {
//       setCities(['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad']);
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const validateForm = () => {
//     if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.city) {
//       setError('Please fill in all required fields');
//       return false;
//     }

//     if (formData.password.length < 6) {
//       setError('Password must be at least 6 characters long');
//       return false;
//     }

//     if (formData.password !== formData.confirmPassword) {
//       setError('Passwords do not match');
//       return false;
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(formData.email)) {
//       setError('Please enter a valid email address');
//       return false;
//     }

//     const phoneRegex = /^[0-9]{10}$/;
//     if (!phoneRegex.test(formData.phone)) {
//       setError('Please enter a valid 10-digit phone number');
//       return false;
//     }

//     return true;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setSuccess(false);
//     setLoading(true);

//     if (!validateForm()) {
//       setLoading(false);
//       return;
//     }

//     const { confirmPassword, ...registrationData } = {
//       ...formData,
//       role: 'Citizen'
//     };

//     const result = await register(registrationData);

//     if (result.success) {
//       setSuccess(true);
//       setTimeout(() => {
//         navigate('/citizen');
//       }, 2000);
//     } else {
//       setError(result.message || 'Registration failed');
//     }

//     setLoading(false);
//   };

//   if (success) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-white p-4">
//         <div className="max-w-md w-full text-center space-y-6 animate-scale-in">
//           <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-green-50 text-green-500 mb-6">
//             <CheckCircle className="h-12 w-12" />
//           </div>
//           <h2 className="text-4xl font-black text-slate-900">
//             Welcome Aboard!
//           </h2>
//           <p className="text-lg text-slate-500 max-w-sm mx-auto">
//             Your citizen account has been created successfully. You are now being redirected...
//           </p>
//           <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
//             <div className="h-full bg-green-500 animate-progress w-full"></div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex bg-white">
//       {/* Left Panel - Visual */}
//       <div className="hidden lg:flex w-1/2 bg-blue-600 relative overflow-hidden items-center justify-center p-12">
//         <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 z-0"></div>
//         <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -ml-20 -mt-20"></div>
//         <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-900/10 rounded-full blur-3xl -mr-20 -mb-20"></div>

//         <div className="relative z-10 text-white max-w-lg text-center">
//           <div className="inline-flex justify-center items-center w-20 h-20 bg-white/20 rounded-3xl backdrop-blur-md mb-8 shadow-xl">
//             <User size={40} className="text-white" />
//           </div>
//           <h1 className="text-5xl font-black mb-6 leading-tight">Your Voice<br />Matters.</h1>
//           <p className="text-blue-100 text-lg leading-relaxed mb-8">
//             Join a community of proactive citizens dedicated to making our city cleaner, safer, and better for everyone.
//           </p>
//           <div className="flex justify-center gap-4">
//             <div className="flex -space-x-4">
//               {[1, 2, 3, 4].map(i => (
//                 <div key={i} className="w-10 h-10 rounded-full border-2 border-blue-600 bg-slate-200"></div>
//               ))}
//             </div>
//             <div className="text-left">
//               <p className="font-bold">5,000+</p>
//               <p className="text-xs text-blue-200">Citizens Joined</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Right Panel - Form */}
//       <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white overflow-y-auto">
//         <div className="w-full max-w-md space-y-6">
//           <div className="text-center lg:text-left">
//             <Link to="/" className="inline-flex items-center gap-2 text-blue-600 font-black text-xl mb-8">
//               <Shield className="fill-blue-600 text-white" /> Quick Fix
//             </Link>
//             <h2 className="text-3xl font-bold text-slate-900">Create Citizen Account</h2>
//             <p className="mt-2 text-slate-500">
//               Get immediate access to report issues and track requests.
//             </p>
//           </div>

//           <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
//             {error && (
//               <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 animate-shake">
//                 <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
//                 <p className="text-sm text-red-700 font-medium">{error}</p>
//               </div>
//             )}

//             <div>
//               <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
//               <div className="relative group">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <User className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
//                 </div>
//                 <input
//                   name="name"
//                   type="text"
//                   required
//                   className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
//                   placeholder="John Doe"
//                   value={formData.name}
//                   onChange={handleChange}
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
//               <div className="relative group">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
//                 </div>
//                 <input
//                   name="email"
//                   type="email"
//                   required
//                   className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
//                   placeholder="name@example.com"
//                   value={formData.email}
//                   onChange={handleChange}
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-bold text-slate-700 mb-2">Phone Number</label>
//               <div className="relative group">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <Phone className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
//                 </div>
//                 <input
//                   name="phone"
//                   type="tel"
//                   required
//                   className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
//                   placeholder="10-digit mobile number"
//                   value={formData.phone}
//                   onChange={handleChange}
//                 />
//               </div>
//             </div>

           

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
//                 <div className="relative group">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
//                   </div>
//                   <input
//                     name="password"
//                     type={showPassword ? 'text' : 'password'}
//                     required
//                     className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
//                     placeholder="Create password"
//                     value={formData.password}
//                     onChange={handleChange}
//                   />
//                   <button
//                     type="button"
//                     className="absolute inset-y-0 right-0 pr-3 flex items-center"
//                     onClick={() => setShowPassword(!showPassword)}
//                   >
//                     {showPassword ? <EyeOff className="h-4 w-4 text-slate-400" /> : <Eye className="h-4 w-4 text-slate-400" />}
//                   </button>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-bold text-slate-700 mb-2">Confirm</label>
//                 <div className="relative group">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
//                   </div>
//                   <input
//                     name="confirmPassword"
//                     type={showConfirmPassword ? 'text' : 'password'}
//                     required
//                     className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
//                     placeholder="Repeat password"
//                     value={formData.confirmPassword}
//                     onChange={handleChange}
//                   />
//                   <button
//                     type="button"
//                     className="absolute inset-y-0 right-0 pr-3 flex items-center"
//                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   >
//                     {showConfirmPassword ? <EyeOff className="h-4 w-4 text-slate-400" /> : <Eye className="h-4 w-4 text-slate-400" />}
//                   </button>
//                 </div>
//               </div>
//             </div>

//             <div className="pt-2">
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5"
//               >
//                 {loading ? 'Creating account...' : <>Create Account <ArrowRight className="w-4 h-4" /></>}
//               </button>
//             </div>

//             <p className="text-center text-sm text-slate-500">
//               Already have an account?{' '}
//               <Link to="/login" className="font-bold text-blue-600 hover:text-blue-500">
//                 Sign in
//               </Link>
//             </p>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CitizenRegister;

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, CheckCircle, ArrowRight, Shield } from 'lucide-react';

const CitizenRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    city: ''   // optional now
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ✅ city removed from required validation
  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      setError('Please fill in all required fields');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Please enter a valid 10-digit phone number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    const { confirmPassword, ...registrationData } = {
      ...formData,
      role: 'Citizen'
    };

    const result = await register(registrationData);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/citizen');
      }, 2000);
    } else {
      setError(result.message || 'Registration failed');
    }

    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-4">
        <div className="max-w-md w-full text-center space-y-6 animate-scale-in">
          <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-green-50 text-green-500 mb-6">
            <CheckCircle className="h-12 w-12" />
          </div>
          <h2 className="text-4xl font-black text-slate-900">
            Welcome Aboard!
          </h2>
          <p className="text-lg text-slate-500 max-w-sm mx-auto">
            Your citizen account has been created successfully. You are now being redirected...
          </p>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className="h-full bg-green-500 animate-progress w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 bg-blue-600 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 z-0"></div>

        <div className="relative z-10 text-white max-w-lg text-center">
          <div className="inline-flex justify-center items-center w-20 h-20 bg-white/20 rounded-3xl backdrop-blur-md mb-8 shadow-xl">
            <User size={40} className="text-white" />
          </div>
          <h1 className="text-5xl font-black mb-6 leading-tight">
            Your Voice<br />Matters.
          </h1>
          <p className="text-blue-100 text-lg leading-relaxed mb-8">
            Join a community of proactive citizens dedicated to making our city cleaner, safer, and better for everyone.
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <Link to="/" className="inline-flex items-center gap-2 text-blue-600 font-black text-xl mb-8">
              <Shield className="fill-blue-600 text-white" /> Quick Fix
            </Link>
            <h2 className="text-3xl font-bold text-slate-900">
              Create Citizen Account
            </h2>
            <p className="mt-2 text-slate-500">
              Get immediate access to report issues and track requests.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="name"
                  type="text"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="email"
                  type="email"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Phone</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <Phone className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="phone"
                  type="tel"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button type="button" className="absolute inset-y-0 right-0 pr-3"
                    onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Confirm</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button type="button" className="absolute inset-y-0 right-0 pr-3"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-bold"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-blue-600">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CitizenRegister;