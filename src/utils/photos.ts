export interface Photo {
	file: string;
	width: number;
	largeWidth?: number;
	alt: string;
	position: string;
}

export const photos = {
	"newgrange": { file: "newgrange", width: 1000, largeWidth: 1600, alt: "The white quartz façade and grass-covered mound at Newgrange", position: "50% 54%" },
	"knowth": { file: "knowth", width: 1000, alt: "The great mound and path at Knowth seen from the southeast", position: "50% 52%" },
	"dowth": { file: "dowth", width: 640, alt: "The stone entrance to the south passage of Dowth", position: "50% 55%" },
	"slane-castle": { file: "slane-castle", width: 604, alt: "The stone façade of Slane Castle", position: "50% 42%" },
	"river-valley": { file: "river-valley", width: 1000, largeWidth: 1600, alt: "Sunlight over the fields and a bend in the River Boyne", position: "50% 59%" },
	"river": { file: "boyne", width: 330, alt: "The River Boyne viewed at Slane Bridge", position: "50% 50%" },
	"kerbstone": { file: "kerbstone", width: 1000, alt: "Megalithic carvings on a kerbstone at Knowth", position: "50% 50%" },
} satisfies Record<string, Photo>;

const archivePhotos: Record<string, keyof typeof photos> = {
	home: "newgrange",
	neolithic: "newgrange",
	"bronze-age": "dowth",
	"early-medieval": "knowth",
	"norman-medieval": "slane-castle",
	"early-modern": "river",
	"dowth-evening-horizon": "dowth",
	"knowth-kerbstone-patterns": "kerbstone",
	"newgrange-solstice-alignment": "newgrange",
	"river-corridor-between-sites": "river-valley",
	"slane-castle-defensive-lines": "slane-castle",
};

export function fallbackPhoto(slug: string): Photo | undefined {
	return photos[archivePhotos[slug] ?? slug as keyof typeof photos];
}
