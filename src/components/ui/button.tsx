import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants=cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-800 disabled:pointer-events-none disabled:opacity-50", {variants:{variant:{default:"bg-neutral-900 text-white hover:bg-neutral-700",outline:"border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100",ghost:"bg-transparent text-neutral-800 hover:bg-neutral-100"},size:{default:"h-10 px-5",sm:"h-8 px-3",lg:"h-12 px-6"}},defaultVariants:{variant:"default",size:"default"}});
export function Button({className,variant,size,asChild=false,...props}: React.ComponentProps<"button">&VariantProps<typeof buttonVariants>&{asChild?:boolean}) {const Component=asChild?Slot:"button";return <Component className={cn(buttonVariants({variant,size,className}))} {...props}/>;}
