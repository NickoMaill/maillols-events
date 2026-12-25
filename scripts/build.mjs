import fs from "fs";
import path from "path";

const root = process.cwd();
const distPath = root + "/dist";
const version = Math.floor(Date.now() / 1000);
const isProduction = process.argv.includes("--production");
/**
 * @type {{ folder: string; files: { name: string; src: string, isFolder?: boolean }[] }[]}
 */
const build = [
	{
		folder: distPath + "/styles",
		files: [
			{ name: "web.min.css", src: root + "/styles" },
			{ name: "custom.bootstrap.min.css", src: root + "/styles" },
			{ name: "legal.css", src: root + "/styles" },
			{ name: "card.css", src: root + "/styles" },
			{ name: "animate.min.css", src: root + "/styles/libs" },
		],
	},
	{
		folder: distPath + "/js",
		files: [
			{ name: "index.js", src: root + "/js" },
			{ name: "bootstrap.min.js", src: root + "/js" },
		],
	},
	{
		folder: distPath + "/fonts",
		files: [
			{ name: "Baskerville", src: root + "/fonts", isFolder: true },
			{ name: "Antonio", src: root + "/fonts", isFolder: true },
		],
	},
	{
		folder: distPath + "/images",
		files: [{ name: "", src: root + "/images", isFolder: true }],
	},
	{
		folder: distPath + "/svgs",
		files: [{ name: "", src: root + "/svgs", isFolder: true }],
	},
	{
		folder: null,
		files: [
			{ name: "", src: root + "/public", isFolder: true },
			{ name: "Elena_Maillols.vcf", src: root },
		],
	},
];

if (!fs) {
	throw new Error("fs not exist in this context");
}

fs.rmSync(distPath, {
	recursive: true,
	force: true,
});

fs.mkdirSync(distPath, {
	recursive: true,
});

build.forEach((d) => {
	fs.mkdirSync(d.folder ?? distPath, { recursive: true });
	d.files.forEach((f) => {
		if (f.isFolder) {
			fs.cpSync(path.join(f.src, f.name), path.join(d.folder ?? distPath, f.name), { recursive: true });
		} else {
			fs.copyFileSync(path.join(f.src, f.name), path.join(d.folder ?? distPath, f.name));
		}
	});
});

for (const page of ["index.html", "mentions-legales.html", "politique-confidentialite.html", "elena.html"]) {
	const htmlFile = path.join(root, page);

	let content = fs.readFileSync(htmlFile, { encoding: "utf-8" });

	content = content.replaceAll("public/", "/").replace(/(href|src)="([^"]+\.(?:css|js))"/g, (_, attr, url) => {
		if (url.startsWith("http")) {
			return `${attr}="${url}"`;
		}

		return `${attr}="${url}?v=${version}"`;
	});

	if (!isProduction) {
	    content = content.replace(
	        "</head>",
	        `    <meta name="robots" content="noindex, nofollow">\n</head>`
	    );

	    fs.writeFileSync(
	        path.join(distPath, "robots.txt"),
	        `User-agent: *\nDisallow: /\n`
	    );
	} else {
	    // Au cas où public/ contiendrait un robots.txt
		    content = content.replace(
	        `<!-- <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"> -->`,
	        `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">`
	    );
	    fs.rmSync(path.join(distPath, "robots.txt"), {
	        force: true,
	    });
	}

	fs.writeFileSync(path.join(distPath, page), content);
}
