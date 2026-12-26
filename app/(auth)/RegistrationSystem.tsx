"use client";

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Check } from 'lucide-react';
import { MdSupportAgent } from "react-icons/md";
import Button from '@/components/Button';
import Link from 'next/link';
import Image from 'next/image';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from '@/providers/AuthProvider';
import { signup } from '@/types/auth';

// Same look as the sign-in page (SignInForm.tsx): floating blue labels on rounded-full inputs (44px here),
// blue-600 links, a full-height photo on the right with centered white text and "Support" on top.
const labelClass = "absolute -top-2 left-3 z-10 bg-white px-1 text-sm text-blue-600";
const inputClass = (hasError: boolean, extra = "") =>
  `w-full h-11 px-4 py-0 border rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent ${hasError ? "border-red-400" : "border-gray-300"} ${extra}`;
const errorClass = "text-destructive text-sm mt-2 pl-4";

const ACCOUNT_TYPES = [
  { value: 'Sponsor', label: 'Sponsor - Property Owner' },
  { value: 'Lender', label: 'Lender - Direct Financing' },
] as const;

export default function RegistrationSystem() {
  const [formData, setFormData] = useState<signup>({
    customer_type: 'Sponsor',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    agreedToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof signup, string>>>({});
  const [currentSlide, setCurrentSlide] = useState(0);
  const { loading, signup: performSignup } = useAuth();

  const slides = [
    {
      image: "/images/Auth_Images/sigup1.jpg",
      title: "Discover verified lending opportunities.",
      description: "Access AI-processed property data, evaluate deals faster, and provide offers confidently — all in one place."
    },
    {
      image: "/images/Auth_Images/sigup2.jpg",
      title: "Smarter decisions, faster closings.",
      description: "Review standardized loan packages, analyze instantly, and close deals with transparency and speed."
    },
    {
      image: "/images/Auth_Images/sigup3.jpg",
      title: "Discover verified lending opportunities.",
      description: "Access AI-processed property data, evaluate deals faster, and provide offers confidently — all in one place."
    },
    {
      // sigup4.jpg / sigup5.jpg don't exist in public/images/Auth_Images
      image: "/images/Auth_Images/provide_pass.jpg",
      title: "Manage your properties smarter",
      description: "Upload property documents, let AI analyze your data, and get instant loan offers from verified lenders."
    },
    {
      image: "/images/Auth_Images/pass_successfull.jpg",
      title: "Smarter decisions, faster closings.",
      description: "Review standardized loan packages, analyze instantly, and close deals with transparency and speed."
    },
  ];

  // Move to the next slide every 6 seconds; picking a slide restarts the timer
  useEffect(() => {
    const timer = setTimeout(() => setCurrentSlide((s) => (s + 1) % slides.length), 6000);
    return () => clearTimeout(timer);
  }, [currentSlide, slides.length]);

  // Password validation
  const passwordValidation = {
    minLength: formData?.password?.length ? formData.password.length >= 8 : false,
    hasNumber: /\d/.test(formData?.password || ''),
    hasSymbol: /[!@#$%^&*(),.?":{}|<>]/.test(formData?.password || ''),
  };

  const passwordStrength = Object.values(passwordValidation).filter(Boolean).length;
  const progressPercentage = (passwordStrength / 3) * 100;

  const requirements = [
    { met: passwordValidation.minLength, label: "8 characters minimum" },
    { met: passwordValidation.hasNumber, label: "a number" },
    { met: passwordValidation.hasSymbol, label: "a symbol" },
  ];

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof signup, string>> = {};

    if (!formData.first_name?.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name?.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.phone?.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!passwordValidation.minLength || !passwordValidation.hasNumber || !passwordValidation.hasSymbol) {
      newErrors.password = 'Password must meet all requirements';
    }
    if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }
    if (!formData.agreedToTerms) {
      newErrors.agreedToTerms = 'You must agree to terms and privacy policies';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Lenders are sent on to upload verification documents by the signup flow
      await performSignup(formData);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white">
      {/* LEFT SIDE - Form */}
      <div className="flex flex-col justify-center items-center px-5 py-10">
        <div className="w-full md:max-w-[593px]">
          {/* Logo + title (same as Log in) */}
          <div className="mb-7">
            <Link href="/">
              <Image src={"/logo/BANCre.png"} alt={"logo"} width={150} height={50} className="h-auto w-[150px]" />
            </Link>
            <h2 className="text-2xl font-semibold my-2">Registration</h2>
            <p className="text-sm text-gray-600">Let&apos;s get you all set up so you can access your account.</p>
            <p className="text-sm mt-1">
              Already have an account?{" "}
              <Link href={"/signin"} className="text-blue-600">
                Login
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Account Type: two options inside one rounded field. Top padding keeps the options below
                the floating label, so the label's white background doesn't cut into the selected option. */}
            <div className="relative">
              <span className={labelClass}>
                Account Type <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-full border border-gray-300 px-1 pt-[11px] pb-1" role="radiogroup" aria-label="Account Type">
                {ACCOUNT_TYPES.map(({ value, label }) => {
                  const selected = formData.customer_type === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setFormData({ ...formData, customer_type: value })}
                      className={`h-7 rounded-full px-3 text-sm font-medium transition-colors ${selected ? "bg-primary text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="relative">
                <label htmlFor="first_name" className={labelClass}>
                  First Name <span className="text-red-500">*</span>
                </label>
                <Input
                  id="first_name"
                  type="text"
                  autoComplete="given-name"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className={inputClass(!!errors.first_name)}
                  placeholder="Enter your first name"
                />
                {errors.first_name && <p className={errorClass}>{errors.first_name}</p>}
              </div>
              <div className="relative">
                <label htmlFor="last_name" className={labelClass}>
                  Last Name <span className="text-red-500">*</span>
                </label>
                <Input
                  id="last_name"
                  type="text"
                  autoComplete="family-name"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className={inputClass(!!errors.last_name)}
                  placeholder="Enter your last name"
                />
                {errors.last_name && <p className={errorClass}>{errors.last_name}</p>}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="relative">
                <label htmlFor="email" className={labelClass}>
                  E-mail <span className="text-red-500">*</span>
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={inputClass(!!errors.email)}
                  placeholder="example@gmail.com"
                />
                {errors.email && <p className={errorClass}>{errors.email}</p>}
              </div>
              <div className="relative">
                <label htmlFor="phone" className={labelClass}>
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={inputClass(!!errors.phone)}
                  placeholder="(555) 123-4567"
                />
                {errors.phone && <p className={errorClass}>{errors.phone}</p>}
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="relative">
                <label htmlFor="password" className={labelClass}>
                  Password <span className="text-red-500">*</span>
                </label>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={inputClass(!!errors.password, "pr-12")}
                  placeholder="password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className={errorClass}>{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <div className="relative">
                <label htmlFor="confirm_password" className={labelClass}>
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <Input
                  id="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                  className={inputClass(!!errors.confirm_password, "pr-12")}
                  placeholder="Enter your password again"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirm_password && <p className={errorClass}>{errors.confirm_password}</p>}
            </div>

            {/* Password Strength + Requirements */}
            <div className="px-1">
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {requirements.map(({ met, label }) => (
                  <li key={label} className={`flex items-center gap-2 text-sm ${met ? "text-blue-600" : "text-gray-500"}`}>
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full ${met ? "bg-blue-600 text-white" : "border border-gray-300"}`}>
                      {met && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Terms Checkbox (same checkbox as "Remember me") */}
            <div>
              <div className="flex items-center gap-2 text-sm">
                <Checkbox
                  id="terms"
                  checked={formData.agreedToTerms}
                  onCheckedChange={(checked) => setFormData({ ...formData, agreedToTerms: checked === true })}
                />
                <label htmlFor="terms" className="cursor-pointer text-gray-700">
                  I agree to all the <span className="text-blue-600 underline">Terms</span> and{" "}
                  <span className="text-blue-600 underline">Privacy Policies</span>
                </label>
              </div>
              {errors.agreedToTerms && <p className="text-destructive text-sm mt-2">{errors.agreedToTerms}</p>}
            </div>

            {/* Submit Button (same as Sign In) */}
            <Button
              type="submit"
              isDisabled={loading}
              text={loading ? "Processing..." : "Sign Up"}
              className="button-primary w-full h-11"
            />
          </form>
        </div>
      </div>

      {/* RIGHT SIDE - image slider, laid out like the sign-in image */}
      <div className="relative hidden md:block">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-700 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden={index !== currentSlide}
            >
              <Image
                src={slide.image}
                alt="buildings"
                fill
                sizes="50vw"
                priority={index === 0}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/25" />
            </div>
          ))}

          <div className="absolute top-8 w-full text-center text-white px-6 z-10">
            <div className="flex items-center gap-1 justify-center">
              <MdSupportAgent />
              <h3 className="text-lg font-medium tracking-wide">Support</h3>
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl text-center text-white px-6 z-10">
            <h2 className="text-3xl font-semibold">{slides[currentSlide].title}</h2>
            <p className="mt-4 text-sm opacity-90 max-w-md mx-auto">{slides[currentSlide].description}</p>
          </div>

          {/* Slide dots */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Show slide ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
