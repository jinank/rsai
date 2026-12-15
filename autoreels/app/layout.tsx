import "@fontsource-variable/inter";
import "./style.css";
export const metadata = {
	title: "AutoReels AI · Rethinksoft",
	description: "Make a narrated vertical short from three scenes.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
