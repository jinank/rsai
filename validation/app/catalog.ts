export const plans = ["Starter", "Creator", "Pro"] as const;
export const niches = ["Storytelling", "Motivation", "Mindfulness"] as const;
export const titles = ["The last eclipse", "One more step", "A quiet minute"];
export const paths: Record<string, [string, string, number]> = {
	"ai-faceless-video-generator": [
		"A story without a camera.",
		"Pair a fictional hook with illustrated worlds and narration. Keep your face off screen.",
		0,
	],
	"ai-youtube-shorts-generator": [
		"A daily spark for Shorts.",
		"Open with one small challenge. Give your YouTube viewers a reason to come back tomorrow.",
		1,
	],
	"ai-instagram-reels-generator": [
		"A moment of calm for Reels.",
		"Build a recognizable Instagram series with soft colors and short breathing prompts.",
		2,
	],
	"ai-storytelling-video-generator": [
		"Build a world in seconds.",
		"Give a mystery a voice. Introduce the impossible, then leave a question for the next episode.",
		0,
	],
	"automated-content-channels": [
		"Plan a series once.",
		"Preview a repeating rhythm for a daily motivation channel, with time to review every episode.",
		1,
	],
	"ai-video-automation-for-creators": [
		"More room to create.",
		"Turn your weekly mindfulness notes into narrated breaks for a busy audience.",
		2,
	],
};
export const lines = [
	[
		["The sky went dark.", "Then a second sun rose."],
		["One step is enough.", "Tomorrow take one more."],
		["Let your shoulders drop.", "Listen to the quiet."],
	],
	[
		["El cielo se oscureció.", "Luego salió otro sol."],
		["Un paso es suficiente.", "Mañana da otro más."],
		["Relaja los hombros.", "Escucha el silencio."],
	],
];
export const fields = {
	niche: [...niches, "Education", "History", "Other"],
	platform: ["YouTube Shorts", "Instagram Reels", "TikTok", "Other"],
	experience: [
		"Getting started",
		"Publishing occasionally",
		"Publishing weekly",
		"Agency",
	],
	beta: ["Yes", "Maybe", "No"],
};
export const names = [
	"PageView",
	"ViewDemo",
	"VideoPreviewPlayed",
	"PricingViewed",
	"PlanSelected",
	"RegistrationStarted",
] as const;
