"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { RxHamburgerMenu } from "react-icons/rx";
import { MdClose } from "react-icons/md";
import { FaCircleUser, FaHandshakeSimple } from "react-icons/fa6";
import { FaHome } from "react-icons/fa";
import { BsBank } from "react-icons/bs";
import { BiSolidContact } from "react-icons/bi";
import Button from "@/components/Button";
import { usePathname, useRouter } from "next/navigation";

type NavbarProps = {
  links?: { text: string; href: string }[];
  className?: string;
};

type LinkProps = {
  text: string;
  href: string;
  icon?: React.ReactNode;
}[];

type UserData = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
};

const Links: LinkProps = [
  {
    text: "Home",
    href: "/",
    icon: <FaHome className="text-lg" />,
  },
  {
    text: "Sponsor",
    href: "/sponsor",
    icon: <FaHandshakeSimple className="text-lg" />,
  },
  {
    text: "Lender",
    href: "/lender",
    icon: <BsBank className="text-lg" />,
  },
];

const Navbar = ({ className = "" }: NavbarProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const pathName = usePathname();

  const router = useRouter();
  // The homepage is navy throughout, so its navbar is navy too; other landing pages keep the white bar.
  const dark = pathName === "/";

  return (
    <>
      {/* nav for desktop  */}
      <nav
        className={`sticky top-0 z-40 backdrop-blur-xl border-b ${dark ? "bg-[#0A1628]/85 border-white/10 text-white" : "bg-white/80 border-slate-200/70"} ${className}`}
      >
        <div className="mx-auto flex w-full items-center justify-between px-4 py-3 lg:px-6">
          <div className="flex w-full items-center justify-between lg:w-auto">
            <Link className="shrink-0 cursor-pointer" href="/">
              <Image
                src={dark ? "/logo/White_BANCre_hd.png" : "/logo/BANCre.png"}
                alt={"logo"}
                width={85}
                height={40}
                className="h-auto w-auto lg:hidden"
              />
              <Image
                src={dark ? "/logo/White_BANCre_hd.png" : "/logo/BANCre.png"}
                alt={"logo"}
                width={100}
                height={45}
                className="hidden h-auto w-auto lg:block"
              />
            </Link>
            <RxHamburgerMenu
              onClick={() => setIsMenuOpen(true)}
              className={`text-xl lg:hidden ${dark ? "text-white" : ""}`}
            />
          </div>
          {/* maping Links for desktop */}
          <div className={`hidden lg:flex items-center gap-1 p-1 rounded-full ring-1 ${dark ? "bg-white/5 ring-white/10 text-slate-300" : "bg-slate-100/80 ring-slate-200/70 text-slate-600"}`}>
            {Links &&
              Links.map((link, idx) => (
                <Link
                  key={idx}
                  className={`px-4 py-1.5 rounded-full text-xs md:text-sm font-medium transition-colors ${link.href === pathName ? "bg-[#0D4DA5] text-white shadow-sm" : dark ? "hover:text-white hover:bg-white/10" : "hover:text-slate-900 hover:bg-white"}`}
                  href={link.href}
                >
                  {link.text}
                </Link>
              ))}
          </div>
          <div className="lg:flex gap-3 hidden items-center">
            {userData ? (
              <></>
            ) : (
              <Button
                onClick={() => router.push("/signin")}
                text="Sign in"
                size="medium"
                className={dark ? "hidden lg:flex bg-transparent text-white hover:bg-white/10 transition-all duration-300" : "button-none hidden lg:flex"}
              />
            )}
            <Button
              onClick={() => router.push("/register")}
              text="Get Started Free"
              size="medium"
              className="button-primary"
            />
          </div>
        </div>
      </nav>
      {/* navbar for mobile */}
      <nav
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity lg:hidden ${isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setIsMenuOpen(false)}
      >
        {/* Mobile Sidebar */}
        <div
          className={`fixed top-0 left-0 h-full w-4/5 max-w-sm z-50 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex flex-col h-full">
            {/* Mobile Menu Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              {/* Logo Section */}
              <div className="shrink-0">
                <Link className="cursor-pointer" href="/">
                  <Image
                    src={"/logo/BANCre.png"}
                    alt={"logo"}
                    width={100}
                    height={50}
                    className=" lg:flex"
                  />
                </Link>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 text-gray-500  rounded-md hover:bg-gray-100 "
                aria-label="Close menu"
              >
                <MdClose className="h-6 w-6" />
              </button>
            </div>
            {/* Mobile Navigation Links */}
            <nav className="grow p-4">
              <div className="flex flex-col space-y-2">
                {Links &&
                  Links.map((link, idx) => (
                    <div
                      className={`flex items-center gap-5 py-2 px-5 rounded-lg ${link.href === pathName ? "button-primary" : "text-slate-700 hover:bg-slate-100"}`}
                      key={idx}
                    >
                      {link.icon && <span>{link.icon}</span>}
                      <Link href={link.href}>{link.text}</Link>
                    </div>
                  ))}
              </div>
            </nav>
            {/* Mobile Footer */}
            <div className="p-4 border-t border-gray-200 flex justify-between items-center">
              {userData ? (
                <>
                  <Link href="#" className="rounded-full shadow-sm">
                    <FaCircleUser
                      title={userData?.first_name}
                      className="h-10 w-10"
                    />
                  </Link>
                  <Button text="Log out" className="button-primary w-full " />
                </>
              ) : (
                <>
                  <Button text="Log in" className="button-primary w-full mx-1" />{" "}
                  <Button text="Sign up" className="button-primary w-full mx-1" />
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
