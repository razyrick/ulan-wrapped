import type { Language } from "./Phone";
export function Sources({ lang }: { lang: Language }) {
	return (
		<details className="sources">
			<summary>{lang === "en" ? "Map & data sources" : "Pinagmulan ng mapa at datos"}</summary>
			<p>
				{lang === "en" ? "Created by" : "Gawa ng"}{" "}
				<a href="https://jcharlie.dev" target="_blank" rel="noopener noreferrer">jcharlie.dev</a>
			</p>
			{lang === "en"
				? "Weather estimates from Open-Meteo (CC BY 4.0), Asia/Manila. A rainy day has at least 1 mm of rain. Boundaries adapted from James Faeldon’s Philippine maps, PSGC Q3 2026, NAMRIA and PSA via OCHA COD-AB (CC BY 3.0 IGO). Projected with D3 Geo."
				: "Mga tantiya ng panahon mula sa Open-Meteo (CC BY 4.0), Asia/Manila. Maulan ang araw kung umabot sa 1 mm ang ulan. Mga hangganan mula sa mga mapa ng Pilipinas ni James Faeldon, PSGC Q3 2026, NAMRIA at PSA sa pamamagitan ng OCHA COD-AB (CC BY 3.0 IGO). Ginamitan ng D3 Geo."}
			<p>
				{lang === "en"
					? "City and town estimates use Best Match. Provincial values average their cities and towns equally. Barangay estimates use modified ECMWF IFS data and Copernicus DEM elevation adjustments. Nearby barangays may share a rain grid. The models can disagree."
					: "Best Match ang gamit para sa mga lungsod at bayan. Pantay ang timbang ng bawat isa sa pagkuha ng average ng probinsya. Para sa mga barangay, iniangkop ang datos ng ECMWF IFS ayon sa taas ng lupa mula sa Copernicus DEM. Maaaring iisa ang tantiya ng ulan sa magkalapit na barangay. Maaaring magkaiba ang resulta ng mga modelo."}
			</p>
			<p>
				<a href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo</a> ·{" "}
				<a href="https://github.com/open-meteo/open-data">Open Data</a> ·{" "}
				<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·{" "}
				<a href="https://github.com/faeldon/philippines-json-maps">Philippines JSON Maps</a>
			</p>
			<p lang="en">
				MIT License Copyright (c) James Faeldon. Permission is hereby granted, free of charge, to
				any person obtaining a copy of this software and associated documentation files (the
				"Software"), to deal in the Software without restriction, including without limitation the
				rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
				the Software, and to permit persons to whom the Software is furnished to do so, subject to
				the following conditions: The above copyright notice and this permission notice shall be
				included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS
				IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
				WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
				EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
				LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
				CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
			</p>
		</details>
	);
}
