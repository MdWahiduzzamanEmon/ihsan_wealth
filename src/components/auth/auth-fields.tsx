"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldProps = Omit<React.ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Something that sits inside the box at its end. */
  after?: React.ReactNode;
};

/** A labelled box with its picture inside. Email and passwords read left to right in every language. */
export function AuthField({ id, label, icon: Icon, after, className, ...input }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative" dir={input.dir ?? (input.type === "email" ? "ltr" : undefined)}>
        <Icon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
        <Input id={id} className={cn("h-11 ps-10", after && "pe-11", className)} {...input} />
        {after}
      </div>
    </div>
  );
}

export function PasswordField({ showLabel, hideLabel, ...props }: Omit<FieldProps, "icon" | "after" | "type"> & { showLabel: string; hideLabel: string }) {
  const [shown, setShown] = useState(false);
  return (
    <AuthField
      {...props}
      icon={Lock}
      type={shown ? "text" : "password"}
      dir="ltr"
      after={
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? hideLabel : showLabel}
          aria-pressed={shown}
          aria-controls={props.id}
          className="absolute end-0 top-0 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:text-emerald-800"
        >
          {shown ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        </button>
      }
    />
  );
}

export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className={cn("text-sm text-red-700", children && "rounded-lg bg-red-50 px-3 py-2")}>
      {children}
    </p>
  );
}
