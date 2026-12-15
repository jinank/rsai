import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import type { ComponentProps } from "react";
const variants = cva("action", {
	variants: {
		tone: {
			main: "primary",
			soft: "secondary",
		},
	},
});
export function Button({
	asChild,
	tone = "main",
	className,
	...props
}: ComponentProps<"button"> & { asChild?: boolean; tone?: "main" | "soft" }) {
	const Comp = asChild ? Slot.Root : "button";
	return <Comp className={twMerge(variants({ tone }), className)} {...props} />;
}
