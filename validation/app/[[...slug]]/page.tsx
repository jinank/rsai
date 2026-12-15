import { notFound } from "next/navigation";
import { paths } from "../catalog";
import Site from "../site";
import { offer } from "../offer";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug?: string[] }> };
export async function generateMetadata({ params }: Props) {
	const page = (await params).slug?.join("/") || "";
	return {
		title:
			(paths[page]?.[0] ||
				page.replaceAll("-", " ") ||
				"Faceless video channels") + " | AutoReels AI",
		description:
			paths[page]?.[1] ||
			"Explore prerecorded vertical shorts and join the AutoReels early access list by Rethinksoft.",
		robots: ["admin", "unsubscribe", "thank-you"].includes(page)
			? { index: false }
			: undefined,
	};
}
export default async function Page({ params }: Props) {
	const page = (await params).slug?.join("/") || "";
	if (
		!Object.hasOwn(paths, page) &&
		![
			"",
			"examples",
			"demo",
			"how-it-works",
			"pricing",
			"early-access",
			"thank-you",
			"faq",
			"contact",
			"privacy",
			"terms",
			"admin",
			"unsubscribe",
		].includes(page)
	)
		notFound();
	return (
		<Site
			page={page}
			offer={offer()}
			contact={process.env.CONTACT_EMAIL || ""}
		/>
	);
}
