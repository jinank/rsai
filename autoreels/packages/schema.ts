import { z } from "zod";
export const styles = ["Eclipse", "Afterglow", "Boreal"] as const;
export const voices = ["slt", "rms"] as const;
export const line = z
	.string()
	.trim()
	.min(1)
	.max(65)
	.regex(/^[a-zA-Z0-9 .,?!'-]+$/);
export const film = z.object({
	title: line,
	style: z.enum(styles),
	voice: z.enum(voices),
	scenes: z.array(line).length(3),
});
export type Film = z.infer<typeof film>;
export type Job = {
	id: string;
	status: string;
	manifest: string;
	progress: number;
};
export type Space = { id: string; name: string; balance: number; jobs: Job[] };
export function draft(title: string) {
	return [
		title,
		"At midnight, the sky opened like a door.",
		"And for once, I stepped through.",
	];
}
