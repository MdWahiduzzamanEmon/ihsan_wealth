"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { LogIn, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/** What a page that is for signed-in people shows to everyone else. */
export function SignInRequired({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action: string }) {
  return (
    <motion.div className="rounded-xl border border-emerald-200 bg-white p-8 text-center" initial={{ y: 20 }} animate={{ y: 0 }}>
      <Icon className="h-12 w-12 text-emerald-300 mx-auto mb-4" aria-hidden />
      <h2 className="text-lg font-semibold text-gray-800 mb-2">{title}</h2>
      <p className="text-sm text-gray-600 mx-auto mb-4 max-w-md">{text}</p>
      <Link href="/auth/login" className={buttonVariants({ className: "h-11 gap-2 bg-emerald-700 px-4 text-white hover:bg-emerald-800" })}>
        <LogIn className="h-4 w-4" aria-hidden />
        {action}
      </Link>
    </motion.div>
  );
}
