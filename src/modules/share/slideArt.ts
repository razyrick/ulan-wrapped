// Use only our illustration, never form fields, dates entered by visitors or controls.
export function slideArt(slide: HTMLElement | null) {
	if (!slide) return;
	const scene = slide.dataset.scene;
	if (scene === "flood") {
		const image = slide.querySelector<HTMLImageElement>(".flood-summary img");
		if (!image?.naturalWidth) return;
		const canvas = document.createElement("canvas");
		canvas.width = image.naturalWidth;
		canvas.height = image.naturalHeight;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.drawImage(image, 0, 0);
		return canvas.toDataURL();
	}
	if (scene === "signature") return;
	const art = slide.querySelector<SVGSVGElement>(
		":scope > svg.shape, :scope > .shape > svg.geo, :scope > .detail > svg, [data-commute-art] > svg",
	);
	if (!art) return;
	const copy = art.cloneNode(true) as SVGSVGElement;
	const style = getComputedStyle(art);
	for (const token of ["--gold", "--ink", "--sky", "--display"])
		copy.style.setProperty(token, style.getPropertyValue(token));
	copy.style.fontFamily = style.fontFamily;
	copy.setAttribute("width", String(art.viewBox.baseVal.width * 3));
	copy.setAttribute("height", String(art.viewBox.baseVal.height * 3));
	return (
		"data:image/svg+xml;charset=utf-8," +
		encodeURIComponent(new XMLSerializer().serializeToString(copy))
	);
}
