import sharp from "sharp";
export async function landscape(i: number, file: string) {
	let seed = i + 72;
	const rand = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	const [sky, light, sun] = [
		["#6845d8", "#ff96c6", "#fff4fe"],
		["#c44838", "#ffb652", "#fff5ae"],
		["#097794", "#74ffe2", "#eaffff"],
	][i];
	let body = "";
	for (let j = 0; j < 1250; j++)
		body += `<circle cx="${rand() * 900}" cy="${rand() * 850}" r="${rand() * 1.9}" opacity="${rand()}" fill="white"/>`;
	const x = [450, 560, 340][i],
		y = [600, 710, 520][i],
		r = [246, 200, 156][i];
	body += `<circle cx="${x}" cy="${y}" r="445" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${sun}"/>`;
	if (!i) body += '<circle cx="442" cy="595" r="239" fill="#150e32"/>';
	for (let k = 0; k < 6; k++) {
		let path = "M0 1600 ";
		let noise = 0;
		for (let a = 0; a <= 900; a += 3) {
			noise = noise * 0.96 + 18 * (rand() - 0.5);
			const h =
				913 +
				k * 62 -
				Math.abs(a - 450) * (0.42 + 0.22 * Math.sin(k)) +
				noise +
				Math.sin(a / 61 + k * 4) * 44;
			path += `L${a} ${h} `;
			if (k > 2 && rand() > 0.4)
				path += `l-5 -3 l5 -${rand() * 50} L${a + 5} ${h} `;
		}
		body += `<path d="${path} V1600Z" fill="#08091d" opacity="${0.23 + k * 0.14}"/>`;
	}
	body +=
		'<path fill="#050512" d="M0 1410L360 1190 478 1180 540 1230 900 1390V1600H0Z"/><g fill="#050512"><circle cx="450" cy="1094" r="10"/><path d="M439 1104L461 1104 474 1152 462 1148 465 1190H456L450 1153 443 1190H433L436 1148 425 1152Z"/></g>';
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1600"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#060628"/><stop offset=".36" stop-color="${sky}"/><stop offset=".59" stop-color="${light}"/></linearGradient><radialGradient id="halo"><stop stop-color="${sun}"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient></defs><rect width="900" height="1600" fill="url(#s)"/>${body}</svg>`;
	await sharp(Buffer.from(svg)).jpeg({ quality: 95 }).toFile(file);
}
