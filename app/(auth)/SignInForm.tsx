"use client";
import React, { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { MdSupportAgent } from "react-icons/md";
import { FcGoogle } from "react-icons/fc";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Button from "@/components/Button";
import { useAuth } from "@/providers/AuthProvider";


const formSchema = z.object({
  email: z
    .string()
    .min(2, { message: "Email should be at least 2 characters" })
    .max(50, { message: "Email should be at most 50 characters" })
    .email({ message: "Please enter a valid email address" }),

  password: z
    .string()
    .min(8, { message: "Password should be at least 8 characters" })
    .max(30, { message: "Password should be at most 30 characters" }),
  // .regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])/, {
  //   message:
  //     "Password must contain uppercase, lowercase, number, and special character",
  // }),

  remember_me: z.boolean(),
});

type SignInFormValues = z.infer<typeof formSchema>;

const SignInForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {loading, login } = useAuth();

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      remember_me: false,
    },
  });
 


  // handling sign in action
  const handleSign = async (data: SignInFormValues) => {
    console.log("form data", data);
    await login(data.email, data.password, data.remember_me);
    
  };



  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white">
      <div className="flex flex-col justify-center items-center px-5 py-10">
        <div className="w-full md:max-w-[593px]">
          {/* Logo */}
          <div className="mb-5">
            <Link href="/">
              <Image
                src={"/logo/BANCre.png"}
                alt={"logo"}
                width={150}
                height={50}
                className="h-auto w-[150px]"
              />
            </Link>
            <h2 className="text-2xl font-semibold my-2">Log in</h2>
            <p className="text-sm mt-1">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-blue-600">
                Create now
              </Link>
            </p>
          </div>
          {/* Form */}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSign)}
              className="space-y-5"
            >
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel className="absolute -top-2 left-3 z-10 bg-white px-1 text-sm text-blue-600">
                      E-mail
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="example@gmail.com"
                        className="w-full h-11 px-4 py-0 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-full"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel className="absolute -top-2 left-3 z-10 bg-white px-1 text-sm text-blue-600">
                      Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="password"
                          className="w-full h-11 px-4 py-0 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                          {...field}
                        />
                        {/* <span className="absolute top-3 bottom-3 right-14 w-px bg-gray-300" /> */}
                        {/* Eye Icon */}
                        <button
                          type="button"
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />

                    {/* Remember Me + Forgot Password */}
                    <div className="mt-3 w-full flex justify-between items-center">
                      <div className="flex items-center text-sm space-x-2">
                        <FormField
                          control={form.control}
                          name="remember_me"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  id="toggle"
                                />
                              </FormControl>
                              <Label htmlFor="toggle" className="text-blue-600">
                                Remember me
                              </Label>
                            </FormItem>
                          )}
                        />
                      </div>

                      <Link
                        href="/reset_pass_one"
                        className="text-blue-600 text-sm underline"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                  </FormItem>
                )}
              />

              {/* Login Button */}
              <Button
                type="submit"
                isDisabled={loading}
                text={loading ? "Signing In..." : "Sign In"}
                className="button-primary w-full h-11"
              />

              
            </form>
          </Form>
         
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="relative w-full h-full hidden md:block">
        <Image
          src="/images/Auth_Images/login.jpg"
          alt="buildings"
          fill
          className="object-cover"
        />

        <div className="absolute top-8 w-full text-center text-white px-6">
          <div className="flex items-center gap-1 justify-center">
            <MdSupportAgent />
            <h3 className="text-lg font-medium tracking-wide">Support</h3>
          </div>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-white px-6">
          <h2 className="text-3xl font-semibold">Introducing new features</h2>
          <p className="mt-4 text-sm opacity-90 max-w-md mx-auto">
            Upload documents, analyze instantly, and connect with lenders — all
            in one platform.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInForm;
