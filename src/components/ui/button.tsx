import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants=cva(
 "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border text-[11px] font-semibold tracking-[0.015em] transition-[color,background-color,border-color,transform,box-shadow] duration-[220ms] ease-[cubic-bezier(.25,.7,.25,1)] active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800 disabled:pointer-events-none disabled:opacity-50",
 {variants:{
  variant:{
   default:"border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800",
   outline:"border-[#d9d6d2] bg-white text-neutral-900 hover:border-[#bfb8b0] hover:bg-[#f9f8f7]",
   ghost:"border-transparent bg-transparent text-neutral-800 hover:bg-[#f7f5f3]"
  },
  size:{default:"h-10 px-5",sm:"h-8 px-3",lg:"h-12 px-6"}
 },defaultVariants:{variant:"default",size:"default"}}
);
export function Button({className,variant,size,asChild=false,...props}: React.ComponentProps<"button">&VariantProps<typeof buttonVariants>&{asChild?:boolean}){
 const Component=asChild?Slot:"button";
 return <Component className={cn(buttonVariants({variant,size,className}))} {...props}/>;
}
